/**
 * Configuración general del sitio. Editar acá en lugar de en los componentes.
 */
export const SITE = {
  name: 'VLL – Vignoli Laffitte & Lublinerman',
  shortName: 'VLL',
  url: 'https://vll.com.uy',
  foundingYear: 1953,
};

/**
 * Si el build no es para vll.com.uy (p. ej. la vista previa en GitHub Pages),
 * todas las páginas salen con noindex para no competir con el sitio real.
 */
export const isProductionSite = (site: URL | undefined) => site?.origin === new URL(SITE.url).origin;

/** Formulario en la página de Contacto. */
export const SHOW_CONTACT_FORM = true;

/**
 * Página "Invertir en Uruguay": se genera siempre, pero mientras sea false queda
 * con noindex, fuera del sitemap y sin links desde el menú.
 */
export const INVEST_PUBLISHED = false;

/**
 * Envío del formulario (solo aplica si SHOW_CONTACT_FORM = true).
 * - 'mailto': abre el correo de quien consulta con el mensaje ya escrito para CONTACT.email.
 *   No necesita servicios externos; el mail sale cuando la persona lo envía desde su correo.
 * - 'netlify': Netlify Forms (sin backend; los envíos llegan al panel de Netlify / por mail).
 * - 'endpoint': POST a una URL propia o de un servicio (Formspree, CRM, etc.) definida en `action`.
 */
export const CONTACT_FORM = {
  provider: 'mailto' as 'mailto' | 'netlify' | 'endpoint',
  action: '',
  name: 'contacto',
};

export const CONTACT = {
  phone: { display: '(+598) 2900 7576', tel: '+59829007576' },
  mobile: { display: '(+598) 091 698 747', tel: '+59891698747' },
  email: 'hola@vll.com.uy',
  address: {
    street: 'Plaza Independencia 808, Piso 11',
    city: 'Montevideo',
    country: 'UY',
    postalCode: '11100',
  },
};

export const WHATSAPP = {
  number: '59891698747',
  /** Páginas donde se oculta el botón flotante (claves de ROUTES en src/i18n). */
  hideOn: ['contact'] as string[],
  /** Color del botón flotante: 'brand' (menta VLL #00E1B4) o 'whatsapp' (verde oficial #25D366). */
  floatStyle: 'brand' as 'brand' | 'whatsapp',
};

/**
 * Horario de atención para el Schema.org (Google). PLACEHOLDER: confirmar con VLL.
 * Días en inglés, tal como los pide schema.org.
 */
export const OPENING_HOURS = [
  { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '18:00' },
];

export const SOCIAL = {
  linkedin: 'https://www.linkedin.com/company/11392502/',
};
