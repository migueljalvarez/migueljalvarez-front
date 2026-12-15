export type RejectionCode =
  | 'rate_limited'
  | 'forbidden_origin'
  | 'form_expired'
  | 'token_invalid'
  | 'honeypot'
  | 'invalid_data'
  | 'email_invalid'
  | 'email_domain'
  | 'too_many_links'
  | 'bad_origin_track'
  | 'config_missing'

// Una línea por rechazo y solo el código: nunca IP, correo, nombre ni contenido.
export const rejectionLine = (route: string, code: RejectionCode) =>
  `[security] rejected route=${route} code=${code}`

export const logRejection = (route: string, code: RejectionCode) => {
  console.warn(rejectionLine(route, code))
}
