/*
 * The words the shared lead-magnet components print, per language. English is
 * what every magnet used before; a component given no `lang` renders it.
 * Adding a language = one entry here + that magnet's own content file.
 *
 * REVIEW (es): drafted by Claude, for a native speaker. The SMS consent text is
 * compliance wording: its Spanish version needs that review before launch.
 */

export type Lang = 'en' | 'es';

export const UI = {
  en: {
    dateLocale: 'en-US',
    michaelRole: 'Founder & Principal Advisor', // verbatim from app/meet-our-team/team-data.ts
    stats: ['Capital Accessed', 'Years Experience', 'States Served'],
    testimonialsBadge: 'Testimonials',
    testimonialsHeading: 'Trusted through every step',
    testimonialsIntro: 'Business owners and referral partners on what it’s actually like to work with KIBA.',
    privacy: 'Privacy Policy',
    terms: 'Terms',
    and: 'and',
    firstName: 'First name',
    email: 'Email',
    phone: 'Phone',
    optional: '(optional)',
    phoneHint: 'Want Michael to review your results personally? Add your number.',
    submit: 'Email me my full report',
    sending: 'Sending…',
    sms:
      'I agree to receive text messages from Kingdom Impact Business Advisors about my request. Message frequency may vary. Message and data rates may apply. Reply OUT to opt out, HELP for help. Consent is not a condition of any purchase or service. See our',
    noCreditPull: 'No credit pull. See our',
    /* null = keep the schema's / server's own (English) message. */
    errors: null as null | { firstName: string; email: string; phone: string; generic: string },
    noteFrom: 'A note from Michael',
    book: 'Book a call with Michael',
    pdfPreparing: 'Preparing your PDF…',
    pdfError: 'The PDF couldn’t be created. Please try again.',
    pdfPreparedFor: 'Prepared for',
    pdfTalk: 'Want to talk it through?',
    pdfBook: 'Book a call with Michael:'
  },
  es: {
    dateLocale: 'es-US',
    michaelRole: 'Fundador y Asesor Principal',
    stats: ['Capital obtenido', 'Años de experiencia', 'Estados atendidos'],
    testimonialsBadge: 'Testimonios',
    testimonialsHeading: 'Lo que dicen nuestros clientes',
    testimonialsIntro: 'Dueños de negocios y socios, en sus propias palabras (en inglés, tal como los compartieron).',
    privacy: 'Política de Privacidad',
    terms: 'Términos',
    and: 'y',
    firstName: 'Nombre',
    email: 'Correo electrónico',
    phone: 'Teléfono',
    optional: '(opcional)',
    phoneHint: '¿Quiere que Michael revise su caso personalmente? Déjenos su número.',
    submit: 'Recibir la guía',
    sending: 'Enviando…',
    sms:
      'Acepto recibir mensajes de texto de Kingdom Impact Business Advisors sobre mi solicitud. La frecuencia de los mensajes puede variar. Pueden aplicarse tarifas de mensajes y datos. Responda OUT para cancelar o HELP para obtener ayuda. El consentimiento no es una condición para ninguna compra o servicio. Consulte nuestros',
    noCreditPull: 'No revisamos su crédito. Consulte nuestra',
    errors: {
      firstName: 'Por favor escriba su nombre.',
      email: 'Por favor escriba un correo electrónico válido.',
      phone: 'Escriba un número de teléfono completo, o déjelo en blanco.',
      generic: 'Algo salió mal de nuestro lado. Por favor inténtelo de nuevo.'
    },
    noteFrom: 'Un mensaje de Michael',
    book: 'Agendar una llamada con Michael',
    pdfPreparing: 'Preparando su PDF…',
    pdfError: 'No se pudo crear el PDF. Por favor inténtelo de nuevo.',
    pdfPreparedFor: 'Preparado para',
    pdfTalk: '¿Quiere conversarlo?',
    pdfBook: 'Agende una llamada con Michael:'
  }
} satisfies Record<Lang, unknown>;
