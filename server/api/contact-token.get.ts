import { logRejection } from '../utils/securityLog'
import { createFormToken, deriveFormKey, tokenPolicy } from '../utils/formToken'

// Token del formulario de contacto. Sin secreto no hay token: en producción falla cerrado, en desarrollo no se exige.
export default defineEventHandler(event => {
  setHeader(event, 'Cache-Control', 'no-store')
  const secret = getServerSecret('intakeApiKey', event)
  if (tokenPolicy(secret, process.env.NODE_ENV === 'production') === 'closed') {
    logRejection('contact-token', 'config_missing')
    throw createError({ statusCode: 503, statusMessage: 'Servicio no disponible' })
  }
  return { token: secret ? createFormToken(deriveFormKey(secret)) : '' }
})
