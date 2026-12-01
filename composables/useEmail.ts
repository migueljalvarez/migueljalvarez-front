/** Error del envío con un código estable (ver `HOME_COPY.contact.errors`) y, si aplica, una sugerencia. */
export class ContactError extends Error {
  code: string
  suggestion?: string

  constructor(code: string, suggestion?: string) {
    super(code)
    this.code = code
    this.suggestion = suggestion
  }
}

export function useEmail() {
  // Token firmado que se pide al cargar el formulario (no en el servidor): su hora de emisión es la de la visita.
  const token = ref('')

  const loadToken = async () => {
    try {
      token.value = (await $fetch<{ token: string }>('/api/contact-token')).token
    } catch {
      token.value = ''
    }
  }

  const sendEmail = async (
    fullName: string,
    email: string,
    subject: string,
    message: string,
    consent: boolean,
    website = ''
  ) => {
    try {
      await $fetch('/api/contact', {
        method: 'POST',
        body: {
          name: fullName,
          email,
          subject,
          message,
          consent,
          website,
          formToken: token.value
        }
      })

      return true
    } catch (error) {
      const data = (error as { data?: { data?: { code?: string; suggestion?: string } } }).data
        ?.data
      // Un token vencido se renueva para que el siguiente intento funcione sin recargar la página.
      if (data?.code === 'form_expired') await loadToken()
      throw new ContactError(data?.code ?? 'send_failed', data?.suggestion)
    }
  }

  return {
    sendEmail,
    loadToken
  }
}
