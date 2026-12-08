import type { GuideContent } from './types';

/*
 * Spanish (usted). A natural translation of ./en.ts drafted by Claude:
 * REVIEW by a native speaker before launch, and REVIEW for Michael like the
 * English. The VERIFY items are the same as the English (see ./index.ts).
 * Pages it links to (Deal Stress Test, acquisition loans) are English only,
 * and the links say so.
 */
export const es: GuideContent = {
  lang: 'es',
  path: '/es/guia-compra-negocio-residentes',
  meta: {
    title: 'Cómo comprar un negocio en EE. UU. siendo residente permanente — Kingdom Impact Business Advisors',
    description: 'Cómo funciona el financiamiento para comprar un negocio si usted tiene green card: qué revisan los prestamistas, los documentos que necesitará y los errores que conviene evitar.'
  },
  landing: {
    eyebrow: 'Guía gratuita para residentes permanentes',
    headline: '¿Quiere comprar un negocio en EE. UU. y tiene green card? Así funciona el financiamiento.',
    subhead: 'Qué revisan los prestamistas, los documentos que va a necesitar y los errores que conviene evitar, explicado con claridad.',
    bullets: [
      'Cómo se combinan el pago inicial, el préstamo y el financiamiento del vendedor',
      'Lo que los prestamistas suelen revisar, y una lista de documentos para empezar',
      'Los obstáculos más comunes para compradores con green card, y cómo evitarlos'
    ],
    start: 'Obtener la guía gratuita',
    heroAlt: 'Un asesor y un dueño de negocio revisando opciones juntos frente a una computadora portátil',
    toolHeading: 'Cómo comprar un negocio en EE. UU. siendo residente permanente',
    toolIntro: 'El primer capítulo está abierto. Reciba la guía completa, con un PDF para guardar, con solo su nombre y correo.',
    toolNote: 'No revisamos su crédito.'
  },
  sections: [
    {
      id: 'possible',
      title: 'Sí, es posible',
      blocks: [
        'Si usted tiene green card, comprar un negocio ya establecido en EE. UU. con financiamiento es una meta realista. KIBA gestiona préstamos a plazo para la compra de negocios dirigidos a residentes permanentes que no son ciudadanos estadounidenses.',
        'Lo que hace distinto su camino normalmente no es si puede obtener un préstamo, sino cómo le demuestra al prestamista lo que el expediente de alguien que siempre ha vivido aquí ya muestra por sí solo: un historial de crédito en EE. UU., de dónde viene su pago inicial y cómo su experiencia se relaciona con el negocio que quiere comprar.',
        'Esta guía explica cómo suele estructurarse el financiamiento, qué suelen revisar los prestamistas, qué documentos conviene empezar a reunir y los errores que con más frecuencia retrasan una compra. Cada prestamista tiene sus propias reglas, así que úsela como un mapa para la conversación, no como la última palabra.'
      ]
    },
    {
      id: 'financing',
      title: 'Cómo funciona el financiamiento para comprar un negocio',
      blocks: [
        {
          lead: 'La mayoría de las compras de negocios se pagan combinando tres partes:',
          list: [
            'Su pago inicial. El dinero que usted mismo aporta a la compra. Cada prestamista define cuánto necesita y qué fuentes de dinero acepta.',
            'El préstamo de adquisición. Normalmente la parte más grande, que se paga durante un plazo fijo con el flujo de caja del negocio. Muchas compras usan préstamos respaldados por la SBA; otras usan préstamos bancarios convencionales.',
            'Un pagaré del vendedor, en algunos casos. El vendedor acepta recibir parte del precio con el tiempo. Algunos prestamistas permiten que parte de ese pagaré cuente como pago inicial, bajo las condiciones que ellos fijan.'
          ]
        },
        'La pregunta principal del prestamista es si el flujo de caja del negocio alcanza para cubrir el nuevo pago del préstamo y un salario razonable para usted, con margen de sobra. Por eso los números del vendedor importan tanto como los suyos.'
      ]
    },
    {
      id: 'lenders',
      title: 'Lo que los prestamistas suelen revisar',
      blocks: [
        {
          lead: 'Los requisitos varían según el prestamista y cambian con el tiempo. Estas son las áreas que los prestamistas revisan con más frecuencia; pregunte desde el principio cómo se aplica cada una a su caso.',
          list: [
            'Documentos de residencia. Prueba de su estatus de residente permanente. Pregunte si el prestamista también toma en cuenta cuánto tiempo lleva con ella o su fecha de vencimiento.',
            'Historial de crédito. Su reporte y puntaje de crédito en EE. UU. Si su historial aquí es corto, pregunte cómo lo considera el prestamista y qué otras pruebas de pagos puntuales acepta.',
            'Experiencia en la industria o en administración. El prestamista quiere ver que usted puede manejar este negocio. La experiencia obtenida fuera de EE. UU. puede contar; prepárese para documentarla.',
            'Origen del pago inicial. De dónde viene su dinero, demostrado con estados de cuenta. El dinero transferido desde el extranjero normalmente necesita un historial claro de documentos.',
            'El negocio en sí. Sus declaraciones de impuestos, su flujo de caja y la razón por la que el dueño lo vende.'
          ]
        }
      ]
    },
    {
      id: 'documents',
      title: 'Documentos para empezar a reunir',
      blocks: [
        'Su prestamista le dará su lista exacta. Reunir estos documentos con anticipación le permite avanzar rápido cuando encuentre el negocio indicado.',
        {
          lead: 'Sobre usted:',
          list: [
            'Tarjeta de residente permanente (frente y reverso) y pasaporte',
            'Declaraciones de impuestos personales de los últimos años',
            'Un estado financiero personal (lo que tiene y lo que debe)',
            'Estados de cuenta bancarios y de inversión que muestren los fondos de su pago inicial',
            'Comprobantes de cualquier dinero transferido desde el extranjero: confirmaciones de transferencia y el origen de los fondos',
            'Un currículum que muestre su experiencia en administración o en la industria'
          ]
        },
        {
          lead: 'Sobre el negocio:',
          list: [
            'Las declaraciones de impuestos del negocio de los últimos años',
            'Un estado de pérdidas y ganancias y un balance general actualizados',
            'La carta de intención o el contrato de compraventa',
            'Una lista de las deudas del negocio'
          ]
        }
      ]
    },
    {
      id: 'pitfalls',
      title: 'Errores comunes',
      blocks: [
        {
          list: [
            'Un historial de crédito corto en EE. UU. Empiece a construirlo desde ahora con una cuenta que use poco y pague a tiempo, siempre. Unos meses de buen historial ayudan más de lo que se cree.',
            'Fondos para el pago inicial cuyo origen no puede demostrar. El dinero que llegó hace poco, sobre todo desde el extranjero, sin comprobantes puede detener un expediente o quedar fuera del pago inicial. Guarde cada comprobante de transferencia y evite mover dinero entre cuentas en los meses antes de solicitar.',
            'Confiar en los números del vendedor sin verificarlos. El precio debe estar respaldado por las declaraciones de impuestos del negocio, no por un precio de venta ni por una hoja de cálculo ajustada. Si las declaraciones no respaldan el flujo de caja, el prestamista tampoco lo hará.',
            'Firmar una carta de intención antes de poner a prueba la compra. Una vez acordados el precio y las condiciones, es mucho más difícil cambiarlos.',
            'Suponer que todos los prestamistas tratan igual a los residentes permanentes. No es así. Un no de un prestamista no es un no de todos.'
          ]
        }
      ]
    },
    {
      id: 'stress-test',
      title: 'Ponga a prueba la compra antes de la carta de intención',
      blocks: [
        'Antes de firmar una carta de intención, revise si el flujo de caja del negocio puede cubrir la nueva deuda con margen, y qué pasaría si las ventas bajan o la tasa resulta más alta de lo esperado. Toma unos minutos y usa los números del propio vendedor.'
      ],
      link: { label: 'Usar la prueba de estrés (en inglés)', href: '/deal-stress-test' }
    },
    {
      id: 'kiba',
      title: 'Cómo le ayuda KIBA',
      blocks: [
        'KIBA es una firma de asesoría, no un prestamista. Le ayudamos a preparar su expediente, a estructurar la solicitud y a encontrar prestamistas que financian compras de negocios para residentes permanentes, y le acompañamos hasta el cierre.',
        'Si ya está considerando un negocio, una breve llamada antes de la carta de intención puede ahorrarle semanas más adelante.'
      ]
    }
  ],
  gate: {
    preview: 'Vista previa: capítulo 1 de 7',
    locked: 'En la guía completa',
    heading: 'Reciba la guía completa',
    body: 'Los siete capítulos, la lista de documentos y un PDF para guardar. Gratis.',
    submit: 'Obtener la guía gratuita',
    phoneHint: '¿Ya está considerando un negocio? Déjenos su número y Michael puede orientarle.',
    lookingLegend: '¿Está considerando algún negocio para comprar?',
    looking: { specific: 'Sí, un negocio en particular', searching: 'Todavía buscando', learning: 'Solo me estoy informando' }
  },
  unlocked: {
    eyebrow: 'Su guía',
    pdfButton: 'Descargar la guía (PDF)',
    note: 'Comprar un negocio aquí teniendo green card es muy posible. Lo que suele retrasar a las personas es un historial de documentos o un expediente de crédito que no estaba listo cuando el prestamista lo pidió. Si está considerando un negocio, hablemos antes de que firme cualquier cosa.',
    bookLabel: 'Hablar de su compra con Michael',
    secondary: { label: 'Préstamos para comprar un negocio (en inglés)', href: '/capital-solutions/business-acquisition-loans' }
  },
  pdf: {
    magnetName: 'Guía para residentes permanentes',
    headline: 'Cómo comprar un negocio en EE. UU. siendo residente permanente',
    summary: 'Cómo funciona el financiamiento para comprar un negocio si usted tiene green card: qué revisan los prestamistas, los documentos que necesitará y los errores que conviene evitar.'
  },
  disclaimer:
    'Información general únicamente. No es asesoría legal, migratoria ni fiscal, ni una oferta, aprobación o compromiso de préstamo. Los requisitos de los prestamistas y de la SBA varían y cambian; confírmelos con su prestamista. Para preguntas sobre su estatus migratorio, consulte a un abogado de inmigración. KIBA no otorga préstamos ni toma decisiones de crédito.'
};
