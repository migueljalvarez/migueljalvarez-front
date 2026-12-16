// Política de tratamiento de datos personales (Ley 1581 de 2012 y Decreto 1377 de 2013, compilado en el Decreto 1074 de 2015).
// Versión vigente. Pendiente de validación por un abogado colombiano; no es asesoría legal.
import type { LegalSection } from '~/types/legal'
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '~/utils/siteSettings'
import {
  cityWithCountry,
  contactChannel,
  legalContactSentence,
  legalIdText,
  type LegalHolder
} from '~/utils/legalHolder'

export const PRIVACY_UPDATED_AT = '2026-12-02'

export type PrivacySection = LegalSection

/** Párrafo de "Responsable": usa los datos del titular que existan; sin ninguno, el texto de marca de siempre. */
const buildResponsibleParagraph = (holder: LegalHolder) => {
  const idText = legalIdText(holder)
  const who = holder.name
    ? `${holder.name}, persona natural${idText ? `, identificado con ${idText}` : ''}`
    : 'Miguel Álvarez, persona natural'
  const where = holder.city ? cityWithCountry(holder.city) : 'Medellín, Colombia'
  return `${who}, con domicilio en ${where}, es el responsable del tratamiento de los datos personales que recibe a través de este sitio web (migueljalvarez.com).`
}

export const getPrivacySections = (
  holder: LegalHolder,
  settings: SiteSettings = DEFAULT_SITE_SETTINGS
): PrivacySection[] => {
  const channel = contactChannel(holder)
  const contactDetails = legalContactSentence(holder)
  return [
    {
      id: 'responsable',
      title: 'Responsable del tratamiento',
      paragraphs: [
        buildResponsibleParagraph(holder),
        `Para consultas, reclamos o el ejercicio de tus derechos puedes ${channel.toWrite}.${contactDetails ? ` ${contactDetails}` : ''}`
      ]
    },
    {
      id: 'datos',
      title: 'Qué datos recojo',
      paragraphs: [
        'Los datos personales que recojo son los que tú me envías al usar el formulario de contacto. Aparte, cuento de forma anónima los clics en los botones de contacto, como explico en la sección siguiente:'
      ],
      items: [
        'Nombre y correo electrónico.',
        'El asunto que eliges y el mensaje que escribes.',
        'De forma técnica y transitoria, tu dirección IP, únicamente para limitar envíos repetidos y evitar abusos (no se usa para identificarte).'
      ]
    },
    {
      id: 'clics',
      title: 'Conteo anónimo de clics',
      paragraphs: [
        'Para saber qué canal de contacto prefieren las personas, cuento de forma anónima y agregada qué botones de contacto se pulsan en este sitio (por ejemplo, el de WhatsApp o «Ver cómo trabajo»). Cada clic se guarda solo con la página donde ocurre, si usas móvil o escritorio y, si llegas desde un enlace con campaña, el origen de ese enlace.',
        'No uso cookies para esto, no guardo tu dirección IP (solo se usa un instante, en memoria, para limitar abusos) ni ningún dato que te identifique, y no relaciono estos conteos con lo que escribes en el formulario. Los conteos se conservan 13 meses.'
      ]
    },
    {
      id: 'sensibles',
      title: 'Datos sensibles y menores de edad',
      paragraphs: [
        'No solicito datos sensibles ni datos de niños, niñas o adolescentes. Este sitio no está dirigido a menores de edad. Si crees que he recibido datos de este tipo por error, escríbeme y los eliminaré.'
      ]
    },
    {
      id: 'finalidades',
      title: 'Para qué uso tus datos',
      paragraphs: [
        'No vendo ni cedo tus datos a terceros y no los uso para enviarte publicidad masiva. Si más adelante quisiera usarlos para otra finalidad, te lo pediré de forma expresa.'
      ],
      items: [
        'Responder a tu consulta o solicitud.',
        'Valorar tu necesidad y, si aplica, enviarte una propuesta de servicios.',
        'Gestionar la relación comercial y el seguimiento de la conversación.',
        'Cumplir obligaciones legales y atender requerimientos de autoridades competentes.'
      ]
    },
    {
      id: 'autorizacion',
      title: 'Autorización',
      paragraphs: [
        'Al enviar el formulario de contacto me autorizas de manera previa, expresa e informada para tratar tus datos con las finalidades descritas. Puedes revocar esta autorización en cualquier momento escribiéndome al correo indicado.'
      ]
    },
    {
      id: 'clientes',
      title: 'Si trabajamos juntos',
      paragraphs: [
        'Si aceptas una propuesta, para firmar el acuerdo y cobrar el servicio necesito algunos datos más, que me entregas tú. Los uso solo para el acuerdo, el cobro y mis obligaciones contables y tributarias:'
      ],
      items: [
        'Tu nombre completo o razón social y tu documento de identidad o NIT.',
        'Una dirección y un teléfono de contacto.',
        'Los datos necesarios para cobrar: el correo de facturación y, si aplica, tus datos tributarios.'
      ]
    },
    {
      id: 'clientes-uso',
      title: 'Datos de tus clientes o de tu equipo',
      paragraphs: [
        'Si para el trabajo accedo a datos personales de tus clientes o de tu equipo, tú sigues siendo el responsable de esos datos y yo los trato solo según tus instrucciones y para prestar el servicio, como lo acordamos por escrito.',
        'Quien me comparte datos personales de terceros (sus clientes, su equipo u otras personas) declara que cuenta con la autorización de los titulares o con otra base legal para entregármelos y para que yo los trate para el servicio. Trato esos datos solo para el servicio acordado. Si para el trabajo uso una herramienta de IA con esa información, aplican las condiciones de la sección de IA. Te pido no compartirme datos sensibles de terceros, salvo que lo acordemos por escrito antes.'
      ]
    },
    {
      id: 'testimonios',
      title: 'Testimonios de clientes',
      paragraphs: [
        'Si trabajamos juntos, puedo pedirte un testimonio sobre cómo fue la experiencia. Para eso te envío un correo con un enlace único y personal, que solo sirve para enviarlo y deja de funcionar pasados unos días. Con esa solicitud trato los siguientes datos:'
      ],
      items: [
        'Tu nombre y tu correo electrónico, para enviarte la solicitud.',
        'El nombre del proyecto y, si lo incluyo, un mensaje mío para ti.',
        'Lo que escribas en el formulario: tu testimonio y, si quieres, tu nombre, cargo y empresa.',
        'Tu autorización expresa para publicarlo.'
      ]
    },
    {
      id: 'testimonios-publicacion',
      title: 'Publicación y retiro de un testimonio',
      paragraphs: [
        'Uso tu testimonio para valorar mi trabajo y, solo si lo autorizas de forma expresa al enviarlo, para publicarlo en este sitio con el nombre, el cargo y la empresa que hayas indicado. Nada se publica sin esa autorización, y antes de hacerlo lo reviso y lo apruebo yo.',
        `Puedes pedirme en cualquier momento que retire tu testimonio ${channel.writing}; lo quitaré del sitio. Conservo la solicitud y tu respuesta según los plazos de la sección «Cuánto tiempo conservo tus datos».`
      ]
    },
    {
      id: 'terceros',
      title: 'Proveedores que intervienen',
      paragraphs: [
        'Para prestar el servicio utilizo proveedores tecnológicos que tratan datos en mi nombre, solo para lo que les encargo: Netlify (alojamiento del sitio), Resend (correos del formulario y de las solicitudes de testimonio) y Cloudflare (almacenamiento de imágenes y protección del acceso a mi servidor). Los mensajes del formulario y la información del panel de gestión los guardo en un servidor propio, en Colombia.',
        'Estos proveedores operan fuera de Colombia, entre ellos en Estados Unidos. Cuando actúan como encargados que tratan datos en mi nombre, la entrega es una transmisión y la regulo con un contrato de transmisión de datos (Decreto 1377 de 2013, arts. 24 y 25; compilado en el Decreto 1074 de 2015). La transferencia a países sin nivel adecuado de protección solo la hago cuando la Ley 1581 de 2012, art. 26, lo permite, por ejemplo con tu autorización expresa e inequívoca o cuando es necesaria para ejecutar un contrato contigo.',
        'Si me escribes por WhatsApp, esa conversación se rige además por los términos y la política de privacidad de WhatsApp (Meta). Yo solo trato lo que me compartas por ese medio para las mismas finalidades descritas en esta política.'
      ]
    },
    {
      id: 'ia',
      title: 'Uso de herramientas de inteligencia artificial',
      paragraphs: [
        'Cuando el servicio lo requiere, uso una herramienta de inteligencia artificial de un proveedor externo con información de proyectos y de clientes, con el entrenamiento con tus datos desactivado. Lo informo aquí y en los Términos. Si prefieres que no se use con tu información, existe la modalidad reforzada, que excluye las herramientas de IA externas.',
        'Entregar datos a ese proveedor es una transmisión de datos (Decreto 1377 de 2013, arts. 24 y 25) y aplican las condiciones de la sección «Proveedores que intervienen».',
        'No envío datos sensibles (Ley 1581 de 2012, art. 5) a esa herramienta y te pido que no me los compartas, salvo que lo acordemos por escrito antes. Si existe ese acuerdo, se aplica la modalidad reforzada o la condición escrita en la propuesta.'
      ]
    },
    {
      id: 'conservacion',
      title: 'Cuánto tiempo conservo tus datos',
      paragraphs: [
        'Conservo tus datos solo el tiempo que los necesito. Cuando se cumple el plazo, los elimino o los dejo anonimizados:'
      ],
      items: [
        'Si me escribiste y no llegamos a trabajar juntos: 24 meses desde nuestro último contacto.',
        'Si te envié una propuesta que no se contrató: 24 meses desde que la envié.',
        'Si fuiste mi cliente: 10 años desde que termina el trabajo, para cumplir obligaciones contables y tributarias.',
        'Si recibiste una solicitud de testimonio: 12 meses, o mientras tu testimonio siga publicado, hasta que pidas retirarlo.',
        'El conteo anónimo de clics: 13 meses, como expliqué arriba.'
      ]
    },
    {
      id: 'vigencia',
      title: 'Vigencia de la base de datos',
      paragraphs: [
        'Las bases de datos que describe esta política estarán vigentes mientras desarrolle mi actividad como profesional independiente. Si dejo de hacerlo, eliminaré los datos, salvo los que deba conservar por una obligación legal. Si me pides suprimir tus datos antes de que se cumpla un plazo, lo hago, salvo que deba conservarlos por una obligación legal o por un contrato vigente.'
      ]
    },
    {
      id: 'derechos',
      title: 'Tus derechos',
      paragraphs: ['Como titular de los datos tienes derecho a:'],
      items: [
        'Conocer, actualizar y rectificar tus datos personales.',
        'Solicitar prueba de la autorización que me diste.',
        'Ser informado sobre el uso que he dado a tus datos.',
        'Revocar la autorización y solicitar la supresión de tus datos cuando no se respeten los principios y garantías legales.',
        'Acceder de forma gratuita a tus datos personales.',
        'Presentar quejas ante la Superintendencia de Industria y Comercio por infracciones a la normativa de protección de datos.'
      ]
    },
    {
      id: 'ejercer',
      title: 'Cómo ejercer tus derechos',
      paragraphs: [
        `Envía tu consulta o reclamo ${channel.sendTo} indicando tu nombre, el correo con el que me escribiste y lo que solicitas. En un reclamo indica además qué hechos lo motivan y adjunta los documentos que quieras hacer valer.`,
        `Responderé las consultas en un máximo de ${settings.queryDays} días hábiles y los reclamos en un máximo de ${settings.claimDays}. Si no puedo hacerlo en ese plazo, te lo avisaré antes de que venza, te diré el motivo y te daré una nueva fecha, que no pasará de ${settings.queryExtensionDays} días hábiles más si es una consulta, o de ${settings.claimExtensionDays} días hábiles más si es un reclamo. Si tu reclamo llega incompleto, te pediré lo que falta.`
      ]
    },
    {
      id: 'seguridad',
      title: 'Seguridad',
      paragraphs: [
        'Aplico medidas técnicas y organizativas razonables para proteger tus datos contra pérdida, acceso no autorizado o uso indebido. Ningún sistema es completamente infalible, pero trabajo para mantener estas medidas al día.'
      ]
    },
    {
      id: 'cambios',
      title: 'Cambios en esta política',
      paragraphs: [
        'Si actualizo esta política, publicaré la nueva versión en esta misma página con su fecha de actualización. Si el cambio es importante, además te lo avisaré por el correo con el que me escribiste.'
      ]
    }
  ]
}
