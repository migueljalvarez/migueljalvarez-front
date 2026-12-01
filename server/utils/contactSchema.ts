import { z } from 'zod'
import {
  isPlausibleName,
  normalizeEmail,
  sanitizeBlock,
  sanitizeLine
} from './contactValidation.ts'

export const SUBJECT_LABELS = {
  desarrollo: 'Quiero construir algo',
  oferta: 'Oferta',
  consulta: 'Necesito decidir antes de invertir',
  soporte: 'Quiero mejorar algo que ya tengo',
  otro: 'Otro'
} as const

/**
 * Cuerpo del formulario de contacto. `consent` debe ser exactamente `true` (autorización previa, expresa
 * e informada, Ley 1581). `website` es el honeypot: oculto para personas; con texto, es un bot.
 */
export const contactSchema = z.object({
  // Cada texto se limpia (Unicode, invisibles, saltos) ANTES de validar su largo; los topes previos solo evitan
  // trabajar con textos enormes.
  name: z
    .string()
    .max(400)
    .transform(sanitizeLine)
    .pipe(z.string().min(1).max(100).refine(isPlausibleName)),
  email: z.string().max(400).transform(normalizeEmail).pipe(z.string().max(254).pipe(z.email())),
  subject: z.enum(Object.keys(SUBJECT_LABELS) as [keyof typeof SUBJECT_LABELS]),
  message: z.string().max(20000).transform(sanitizeBlock).pipe(z.string().min(10).max(5000)),
  consent: z.literal(true),
  website: z.string().max(200).optional(),
  /** Token firmado que entrega `GET /api/contact-token` al cargar la página. */
  formToken: z.string().max(200).optional()
})

export type ContactInput = z.infer<typeof contactSchema>

/**
 * Constancia de la autorización para el correo del contacto: si la API falla y el lead no se guarda, el correo
 * es la única prueba. La versión de la política y la fecha las pone el servidor, no el navegador.
 */
export const consentRecord = (policyVersion: string, sentAt: Date) =>
  `Autorizó el tratamiento de sus datos (Ley 1581). Política vigente: ${policyVersion}. Enviado: ${sentAt.toISOString()}.`
