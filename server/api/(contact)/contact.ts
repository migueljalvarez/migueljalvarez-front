import { resolveMx, resolve4, resolve6 } from 'node:dns/promises'
import { Resend } from 'resend'
import { PRIVACY_UPDATED_AT } from '~/data/privacy'
import { processContact } from '../../utils/contactFlow'
import { consentRecord, contactSchema, SUBJECT_LABELS } from '../../utils/contactSchema'
import { checkEmailPolicy, countLinks, emailDomain, MAX_LINKS } from '../../utils/contactValidation'
import { checkMailDomain } from '../../utils/emailDomain'
import { deriveFormKey, tokenPolicy, verifyFormToken } from '../../utils/formToken'
import { saveLead } from '../../utils/leadIntake'
import { createPublicApiClient } from '../../utils/publicApiClient'
import { createRateLimiter } from '../../utils/rateLimit'
import { isAllowedOrigin } from '../../utils/sameOrigin'
import { logRejection, type RejectionCode } from '../../utils/securityLog'
import { siteOrigins } from '../../utils/siteOrigins'

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

// Límite en memoria por IP. En despliegues serverless cada instancia lleva su propio contador;
// es una defensa básica, no sustituye un rate limit del proveedor (TODO: revisar en S2+).
const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const attempts = new Map<string, number[]>()

const isRateLimited = (key: string) => {
  const now = Date.now()
  const recent = (attempts.get(key) ?? []).filter(time => now - time < RATE_LIMIT_WINDOW_MS)

  if (recent.length >= RATE_LIMIT_MAX) {
    attempts.set(key, recent)
    return true
  }

  recent.push(now)
  attempts.set(key, recent)

  // Evita que el mapa crezca sin límite.
  if (attempts.size > 1000) {
    for (const [ip, times] of attempts) {
      if (times.every(time => now - time >= RATE_LIMIT_WINDOW_MS)) attempts.delete(ip)
    }
  }

  return false
}

// Además del límite por IP: tres mensajes por correo y hora, y un tope global para absorber ráfagas.
const emailLimiter = createRateLimiter({ max: 3, windowMs: 60 * 60 * 1000 })
const globalLimiter = createRateLimiter({ max: 40, windowMs: RATE_LIMIT_WINDOW_MS, maxKeys: 1 })
const MAX_BODY_BYTES = 20_000

/** Error con un código estable que el formulario traduce a un mensaje claro (nunca el detalle interno). */
const refuse = (
  statusCode: number,
  code: string,
  statusMessage: string,
  extra = {},
  logCode?: RejectionCode
) => {
  logRejection('contact', logCode ?? (code as RejectionCode))
  return createError({ statusCode, statusMessage, data: { code, ...extra } })
}

export default defineEventHandler(async event => {
  const ip = getClientIp(event)

  if (isRateLimited(ip)) {
    throw refuse(429, 'rate_limited', 'Demasiados intentos. Inténtalo de nuevo más tarde.')
  }

  // Solo desde nuestro propio sitio y solo JSON de tamaño razonable.
  if (
    !isAllowedOrigin(
      getRequestHeader(event, 'origin'),
      getRequestHeader(event, 'referer'),
      siteOrigins(event)
    )
  ) {
    throw refuse(403, 'forbidden_origin', 'Origen no permitido')
  }
  if (!String(getRequestHeader(event, 'content-type') ?? '').includes('application/json')) {
    throw refuse(415, 'invalid_data', 'Tipo de contenido no permitido')
  }
  const raw = (await readRawBody(event, 'utf8')) ?? ''
  if (Buffer.byteLength(raw) > MAX_BODY_BYTES) {
    throw refuse(413, 'invalid_data', 'Cuerpo demasiado grande')
  }
  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    throw refuse(400, 'invalid_data', 'Datos inválidos')
  }

  const parsed = contactSchema.safeParse(body)
  if (!parsed.success) {
    throw refuse(400, 'invalid_data', 'Datos inválidos')
  }

  const { name, email, subject, message, website, formToken } = parsed.data

  // Bot detectado: respondemos igual que en un envío correcto para no dar pistas.
  if (website) {
    logRejection('contact', 'honeypot')
    return { success: true }
  }

  // Token firmado: sin él, vencido o demasiado reciente hay que volver a pulsar Enviar. Si fuera «demasiado
  // rápido» y respondiéramos éxito, un mensaje real se perdería mientras el formulario dice «enviado».
  const tokenSecret = getServerSecret('intakeApiKey', event)
  const policy = tokenPolicy(tokenSecret, process.env.NODE_ENV === 'production')
  if (policy === 'closed') {
    throw refuse(503, 'unavailable', 'Servicio no disponible', {}, 'config_missing')
  }
  if (tokenSecret) {
    const check = verifyFormToken(deriveFormKey(tokenSecret), formToken)
    if (check !== 'ok') {
      const logCode = check === 'invalid' || check === 'missing' ? 'token_invalid' : 'form_expired'
      throw refuse(400, 'form_expired', 'Formulario vencido', {}, logCode)
    }
  }

  // Tope global solo con solicitudes que ya pasaron origen, formato y token: el tráfico basura no lo agota.
  if (globalLimiter.isLimited('all')) {
    throw refuse(429, 'rate_limited', 'Demasiados intentos. Inténtalo de nuevo más tarde.')
  }

  // Correo: formato estricto, sin desechables ni errores de escritura, y un dominio que reciba correo.
  const issue = checkEmailPolicy(email)
  if (issue) {
    throw refuse(
      400,
      issue.code,
      'Correo no válido',
      issue.suggestion ? { suggestion: issue.suggestion } : {}
    )
  }
  if (
    (await checkMailDomain(emailDomain(email), { resolveMx, resolve4, resolve6 })) === 'no-mail'
  ) {
    throw refuse(400, 'email_domain', 'El dominio del correo no recibe mensajes')
  }
  if (countLinks(message) > MAX_LINKS) {
    throw refuse(400, 'too_many_links', 'Demasiados enlaces')
  }
  if (emailLimiter.isLimited(email)) {
    throw refuse(429, 'rate_limited', 'Demasiados intentos. Inténtalo de nuevo más tarde.')
  }

  const sendEmail = async () => {
    const resendApiKey = getServerSecret('resendApiKey', event)
    const mailFrom = getServerSecret('mailFrom', event)
    const mailTo = getServerSecret('mailTo', event)

    if (!resendApiKey || !mailFrom || !mailTo) {
      throw new Error('faltan RESEND_API_KEY, MAIL_FROM o MAIL_TO en la configuración')
    }

    const subjectLabel = SUBJECT_LABELS[subject]
    const safeName = escapeHtml(name)
    const safeEmail = escapeHtml(email)
    const safeMessage = escapeHtml(message).replace(/\r?\n/g, '<br>')

    const consent = consentRecord(PRIVACY_UPDATED_AT, new Date())

    const resend = new Resend(resendApiKey)
    const { error } = await resend.emails.send({
      from: mailFrom,
      to: [mailTo],
      replyTo: email,
      subject: `Contacto web: ${subjectLabel}`,
      html: `
        <div style="font-family: sans-serif; line-height: 1.5">
          <h2>Nuevo mensaje de contacto</h2>
          <p><strong>Nombre:</strong> ${safeName}</p>
          <p><strong>Email:</strong> ${safeEmail}</p>
          <p><strong>Asunto:</strong> ${subjectLabel}</p>
          <p><strong>Mensaje:</strong></p>
          <blockquote style="background: #f5f5f5; padding: 1em; border-left: 3px solid #ccc;">
            ${safeMessage}
          </blockquote>
          <p style="font-size: 0.85em; color: #555">${consent}</p>
        </div>
      `,
      text: `Nombre: ${name}\nEmail: ${email}\nAsunto: ${subjectLabel}\n\n${message}\n\n${consent}`
    })

    if (error) {
      throw new Error(error.message)
    }
  }

  // El lead se guarda en la API con el consentimiento y la versión de la política vigente en el servidor
  // (la versión no la decide el navegador). Nunca lanza: devuelve el resultado.
  const storeLead = () => {
    const id = getServerSecret('apiAccessClientId', event)
    const secret = getServerSecret('apiAccessClientSecret', event)
    const client = createPublicApiClient({
      baseUrl: getServerSecret('apiBaseUrl', event),
      timeoutMs: 3000,
      headers: id && secret ? { 'CF-Access-Client-Id': id, 'CF-Access-Client-Secret': secret } : {}
    })
    return saveLead(
      client,
      { name, email, subject, message, consent: true, consentPolicyVersion: PRIVACY_UPDATED_AT },
      { intakeKey: getServerSecret('intakeApiKey', event) }
    )
  }

  try {
    const result = await processContact({ sendEmail, saveLead: storeLead })

    // Registro sin datos personales: solo el estado de cada canal.
    if (!result.emailSent) {
      console.error(
        `[contact] correo NO enviado; el mensaje quedó guardado en la API (${result.lead})`
      )
    } else if (result.lead !== 'saved' && result.lead !== 'duplicate') {
      console.warn(`[contact] correo enviado; el lead no se guardó en la API (${result.lead})`)
    }

    return { success: true }
  } catch (error) {
    console.error('[contact] no se pudo capturar el mensaje:', (error as Error).message)
    throw createError({
      statusCode: 500,
      statusMessage: 'No se pudo enviar el correo'
    })
  }
})
