// Términos y condiciones de uso del sitio y de los servicios (Colombia).
// Versión vigente. Pendiente de validación por un abogado colombiano; no es asesoría legal.
import type { LegalSection } from '~/types/legal'
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '~/utils/siteSettings'
import {
  cityWithCountry,
  contactChannel,
  legalContactSentence,
  legalHolderSentence,
  legalIdentityContact,
  type LegalHolder
} from '~/utils/legalHolder'

export const TERMS_UPDATED_AT = '2026-12-17'

export type TermsSection = LegalSection

export const getTermsSections = (
  holder: LegalHolder,
  settings: SiteSettings = DEFAULT_SITE_SETTINGS
): TermsSection[] => {
  const channel = contactChannel(holder)
  const holderSentence = legalHolderSentence(holder)
  const contactDetails = legalContactSentence(holder)
  const identityContact = legalIdentityContact(holder)
  const where = holder.city ? cityWithCountry(holder.city) : 'Colombia'

  return [
    {
      id: 'titular',
      title: 'Quién opera este sitio',
      paragraphs: [
        ...(holderSentence || identityContact
          ? [[holderSentence, identityContact].filter(Boolean).join(' ')]
          : []),
        `Estos términos regulan el uso de este sitio web (migueljalvarez.com) y la relación inicial con quien me contacta. Soy una persona natural que presta servicios de desarrollo de software de forma independiente, con base en ${where} y trabajo remoto.`,
        'Al navegar por el sitio o enviarme un mensaje aceptas estos términos. Si no estás de acuerdo con alguno, te pido que no uses el sitio.'
      ]
    },
    {
      id: 'objeto',
      title: 'Para qué sirve el sitio',
      paragraphs: [
        `Este sitio presenta quién soy, cómo trabajo y los servicios que ofrezco, y te permite escribirme para contarme tu proyecto. ${
          settings.sellsOnline
            ? 'Además, puede ofrecer ventas o pagos en línea, sujetos a las condiciones que se publican en cada caso.'
            : 'Hoy el sitio no vende productos ni cobra pagos en línea: es una vía de contacto y de información.'
        }`,
        'La información publicada es orientativa. Los precios publicados son de referencia: el valor final consta en la propuesta. Nada de lo publicado es una promesa de resultados.'
      ]
    },
    {
      id: 'servicios',
      title: 'Cómo se contratan los servicios',
      paragraphs: [
        'Los servicios no se contratan por el solo hecho de usar el sitio o escribirme. Después de conversar sobre tu necesidad, te enviaré una propuesta y, si la aceptas, firmaremos un acuerdo individual por escrito.',
        'Ese acuerdo define el alcance, los entregables, los tiempos, el valor y la forma de pago, la propiedad del trabajo y la confidencialidad. Si algo de una propuesta o contrato contradice estos términos, prevalece lo pactado por escrito para ese servicio.'
      ],
      items: [
        ...(settings.freeFirstConsultation
          ? [
              'La primera consulta es sin costo, dura hasta 30 minutos, es solo una conversación (no incluye análisis, documentos ni entregables durante la sesión) y no genera ninguna obligación para ninguna de las partes.'
            ]
          : []),
        'Si después de esa primera conversación necesitas un análisis más a fondo, una estrategia o una propuesta, ese trabajo es consultoría y se paga, aunque decidas no avanzar con el proyecto o hacerlo con otra persona. Empiezo cuando aceptes por escrito el valor, el alcance y la fecha de entrega.',
        'Solo cobro lo que está en la consulta o en la propuesta que aceptaste por escrito. La consulta de pago se paga completa antes de la sesión; los paquetes, 50 % al empezar y 50 % al entregar. Entrego el resultado de la consulta en el plazo acordado una vez recibido el pago, y el de un paquete cuando se cumplen las condiciones de pago pactadas en la propuesta.',
        `Procuro responder en menos de ${settings.responseHours} horas hábiles, sin que esto sea una garantía.`
      ]
    },
    {
      id: 'consulta',
      title: 'Consulta de pago y abono',
      paragraphs: [
        'Después de la primera conversación gratuita puedes reservar una consulta de pago: de 30 minutos (COP 40.000), que es solo conversación y no incluye resultado escrito, o de 1 hora (COP 81.000), que incluye un resultado escrito de hasta 2 páginas. Antes de pagar te confirmo por escrito el plazo de entrega de ese resultado. Puedes tomar una segunda sesión al mismo precio.',
        'Pagas la consulta completa antes de la sesión. Lo pagado se abona una sola vez al primer servicio o proyecto que contrates dentro de los 15 días calendario siguientes a la entrega de su resultado. En la consulta de 30 minutos, que no tiene entrega, el plazo cuenta desde la sesión. El abono no es reembolsable (salvo cancelación o retracto, según la cláusula correspondiente) ni transferible, y no se convierte en dinero ni en saldo a favor.',
        'Lo pagado por "Definir tu proyecto" y por el Diagnóstico técnico se descuenta del proyecto de desarrollo (incluida la mejora o reconstrucción) que contrates dentro de los 30 días calendario siguientes a la entrega de ese servicio, por su valor de lista, no por lo que hayas pagado en neto. Pasado ese plazo, el abono vence y no se convierte en dinero ni en saldo a favor. Cada pago se abona una sola vez y en el orden en que se hizo; ningún abono supera el precio del servicio al que se aplica. La propuesta del proyecto muestra el valor de lista, los abonos aplicados y el saldo a pagar.',
        'Al reservar y pagar una consulta me pides expresamente que la sesión se realice en la fecha acordada, y con ello la prestación del servicio empieza con tu acuerdo. Antes de pagar confirmas esa solicitud por escrito (por el formulario o por mensaje). Si me avisas del retracto antes de que la sesión se realice, te devuelvo lo pagado en máximo 15 días calendario. Una vez realizada la sesión, ya no aplica el retracto.'
      ]
    },
    {
      id: 'paquetes',
      title: 'Paquetes y horas',
      paragraphs: [
        'El catálogo es: primera consulta, consulta de pago, Diagnóstico técnico y Definir tu proyecto (niveles Esencial y Completo), y los proyectos de desarrollo que se cotizan aparte. Cada nivel incluye un máximo de horas. Si hacen falta más, te aviso antes de superarlas y se cobran a COP 80.700 por hora solo con tu aprobación escrita. Los plazos van en días hábiles desde que me das acceso y se detienen mientras espero tu respuesta. El precio y la estimación valen 30 días.'
      ]
    },
    {
      id: 'cancelacion',
      title: 'Cancelación, reembolso y retracto',
      paragraphs: [
        'Si cancelas con 24 horas o más de anticipación, reprogramamos o te reembolso. Si avisas con menos de 24 horas pero antes de la sesión, tienes una reprogramación. Si no te presentas y no avisas, se pierde la sesión. Si yo cancelo, te reembolso o reprogramamos. Si eres consumidor, es decir, persona natural o jurídica que adquiere el servicio como destinatario final para una necesidad propia, privada, familiar o doméstica, o empresarial cuando no esté ligada intrínsecamente a su actividad económica (Ley 1480 de 2011, art. 5 num. 3), tienes derecho de retracto en los términos del artículo 47 de esa ley.',
        'Si contrataste a distancia (por el sitio o por mensajes), puedes retractarte dentro de los 5 días hábiles siguientes a la celebración del contrato, avisándome por el canal de contacto. Si te retractas, te devuelvo lo pagado en máximo 15 días calendario (Ley 2439 de 2024). No hay retracto cuando la prestación del servicio ya empezó con tu acuerdo. Si un servicio pagado no se ejecuta, en todo o en parte, por causa mía, te reintegro lo correspondiente (Ley 1480, art. 43 num. 5).'
      ]
    },
    {
      id: 'comunicaciones',
      title: 'Comunicaciones y aceptación',
      paragraphs: [
        'Las comunicaciones, ofertas, propuestas y aceptaciones entre nosotros pueden hacerse por mensaje de datos (correo, formulario o mensajería) y tienen la validez que les da la Ley 527 de 1999. Cada propuesta indica la versión y la fecha de estos términos que aplica.'
      ]
    },
    {
      id: 'ventana',
      title: 'Ventana de ajustes y control de cambios',
      paragraphs: [
        'Después de la entrega final de un proyecto de desarrollo, tienes 10 días hábiles, contados desde que te aviso por escrito de la entrega, para probar el trabajo y pedirme correcciones y ajustes sin costo, siempre dentro de lo pactado en la propuesta aceptada. Una solicitud enviada dentro de la ventana se atiende aunque su resolución termine después.'
      ],
      items: [
        'Ajuste (sin costo): algo que no funciona como se pactó, un error, un texto o botón mal puesto, o un detalle visual dentro de lo ya aprobado. Cambio (se cotiza): una pantalla, función o integración nueva, una regla de negocio distinta, rehacer algo ya aprobado, un cambio de alcance, o un problema causado por cambios tuyos o de terceros después de la entrega. Si dudamos de qué es, decide lo que diga la propuesta aceptada.',
        'Todo cambio se cotiza antes y empiezo solo con tu aprobación por escrito.',
        'La ventana no es una garantía comercial ni de resultados de negocio, y no extiende mi trabajo más allá de lo pactado. Tampoco limita los derechos que la ley te reconozca. No aplica a las consultas.',
        'En los paquetes rige lo que diga cada servicio: una ronda de aclaraciones sobre el informe, o las rondas de ajuste de "Definir tu proyecto".'
      ]
    },
    {
      id: 'confidencialidad',
      title: 'Confidencialidad y uso de IA',
      paragraphs: [
        'Trato como confidencial por defecto lo que compartas conmigo; si necesitas un acuerdo de confidencialidad firmado, lo suscribo a solicitud antes de ver tu información.',
        'Modalidad reforzada: acuerdo firmado antes de ver nada, sin herramientas de IA externas, entorno controlado, sin copias fuera del entorno acordado y borrado de tu material al terminar, con confirmación escrita, salvo lo que la ley exija conservar, y de las copias de respaldo en su rotación ordinaria, máximo 30 días.',
        'Uso una herramienta de IA como apoyo en mi trabajo y reviso todo lo que produce antes de entregarlo. Cuando el servicio lo requiere, puedo usarla con código o información tuya; en ese caso mantengo apagado su ajuste de entrenamiento y no envío como retroalimentación código ni información de clientes. La modalidad reforzada excluye las herramientas de IA externas. Esta cláusula describe solo mi práctica de trabajo; el tratamiento que haga el proveedor de la herramienta se rige por sus propios términos.'
      ]
    },
    {
      id: 'limites',
      title: 'Límites de lo prometido',
      paragraphs: [
        'Mi trabajo se hace con diligencia profesional y cumple lo pactado en la propuesta aceptada. No garantizo resultados de negocio, porque dependen también de factores fuera de mi control. El precio y el plazo definitivos constan en la propuesta. El soporte posterior es el que diga cada servicio: la ventana de ajustes de 10 días hábiles en proyectos, o una ronda de aclaraciones en los informes. Nada de esto limita la responsabilidad por dolo, culpa grave ni por la diligencia debida, ni lo que la ley no permite excluir.'
      ]
    },
    {
      id: 'propiedad',
      title: 'Propiedad intelectual',
      paragraphs: [
        'Los textos, el diseño, el logo, las imágenes y el código propio de este sitio son míos o se usan con autorización, y están protegidos por las normas de propiedad intelectual. Puedes consultarlos y compartir el enlace, pero no copiarlos ni reutilizarlos con fines comerciales sin mi permiso previo y por escrito.',
        'Las marcas y los proyectos de terceros que aparecen en el portafolio pertenecen a sus dueños y se muestran como referencia de trabajo realizado, con su conocimiento.',
        'La propiedad del trabajo que desarrolle para ti queda por escrito en el acuerdo de cada proyecto. Por regla general, al completar el pago, los derechos patrimoniales del código desarrollado para ti pasan a ser tuyos. Mis librerías y herramientas previas, y el software de código abierto, conservan su licencia original.'
      ]
    },
    {
      id: 'uso',
      title: 'Uso aceptable',
      paragraphs: ['Al usar el sitio te comprometes a no:'],
      items: [
        'Enviar mensajes falsos, ofensivos, engañosos o con contenido ilegal.',
        'Intentar acceder sin permiso a zonas privadas, sistemas o datos del sitio.',
        'Sobrecargar el sitio, automatizar envíos del formulario o interferir con su funcionamiento.',
        'Suplantar a otra persona o usar datos de terceros sin su autorización.'
      ]
    },
    {
      id: 'responsabilidad',
      title: 'Limitación de responsabilidad',
      paragraphs: [
        'Me esfuerzo por mantener el sitio disponible y la información al día, pero se ofrece tal como está: puede tener interrupciones, errores o contenido desactualizado, y no garantizo que esté libre de fallos.',
        'En la medida que la ley lo permita, no respondo por daños indirectos derivados del uso del sitio o de la confianza en su información. Esto no limita la responsabilidad que la ley no permita excluir, ni lo que se pacte en un acuerdo de servicios.'
      ]
    },
    {
      id: 'terceros',
      title: 'Enlaces y servicios de terceros',
      paragraphs: [
        'El sitio puede enlazar a páginas o redes sociales de terceros (por ejemplo, WhatsApp, mis perfiles profesionales o proyectos del portafolio). No controlo su contenido ni sus políticas, y su uso se rige por los términos de cada uno.'
      ]
    },
    {
      id: 'datos',
      title: 'Protección de datos personales',
      paragraphs: [
        'Trato los datos que me envías conforme a la Ley 1581 de 2012 y sus normas complementarias. En la política de tratamiento de datos explico qué recojo, para qué lo uso y cómo puedes ejercer tus derechos.'
      ],
      link: { label: 'Leer la política de privacidad', to: '/privacidad' }
    },
    {
      id: 'productos',
      title: 'Si más adelante ofrezco productos',
      paragraphs: [
        settings.sellsOnline
          ? 'Las condiciones de cada venta (precio, forma de pago, entrega y derecho de retracto cuando aplique, conforme al Estatuto del Consumidor) se publican junto a la oferta correspondiente.'
          : 'Hoy no vendo productos ni servicios directamente en el sitio. Si algún día lo hago, publicaré aquí las condiciones de esa venta (precio, forma de pago, entrega y derecho de retracto cuando aplique, conforme al Estatuto del Consumidor) antes de ofrecerla.'
      ]
    },
    {
      id: 'ley',
      title: 'Ley aplicable y jurisdicción',
      paragraphs: [
        'Estos términos se rigen por las leyes de la República de Colombia. Las diferencias que surjan se buscarán resolver primero de forma directa y de buena fe; si no es posible, serán competentes los jueces de Colombia.'
      ]
    },
    {
      id: 'cambios',
      title: 'Cambios en estos términos',
      paragraphs: [
        'Puedo actualizar estos términos cuando cambien el sitio, mis servicios o la normativa. Publicaré la nueva versión en esta misma página con su fecha de actualización. Los cambios rigen solo para contrataciones posteriores; lo ya contratado se rige por la versión citada en tu propuesta.'
      ]
    },
    {
      id: 'contacto',
      title: 'Contacto',
      paragraphs: [
        `Para cualquier duda sobre estos términos puedes ${channel.toWrite}.`,
        ...(contactDetails ? [contactDetails] : [])
      ]
    }
  ]
}
