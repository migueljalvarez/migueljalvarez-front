// Sustituye `<` para que un texto con `</script>` no cierre la etiqueta del JSON-LD.
export const serializeJsonLd = (data: unknown): string =>
  JSON.stringify(data).replace(/</g, '\\u003c')
