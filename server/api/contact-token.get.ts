import { createFormToken, deriveFormKey } from '../utils/formToken'

// Token del formulario de contacto: se pide al cargar la sección y se envía con el mensaje. Sin secreto
// configurado (desarrollo) no hay token y el servidor no lo exige.
export default defineEventHandler(event => {
  setHeader(event, 'Cache-Control', 'no-store')
  const secret = getServerSecret('intakeApiKey', event)
  return { token: secret ? createFormToken(deriveFormKey(secret)) : '' }
})
