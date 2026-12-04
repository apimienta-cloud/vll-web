/**
 * Slugs traducidos por página. Archivo aparte (sin dependencias) para poder
 * usarlo también desde astro.config.mjs (sitemap).
 */
export type PageKey = 'home' | 'about' | 'contact' | 'invest';

export const ROUTES: Record<PageKey, Record<'es' | 'en' | 'pt', string>> = {
  home: { es: '/', en: '/en/', pt: '/pt/' },
  about: { es: '/sobre-vll/', en: '/en/about-vll/', pt: '/pt/sobre-a-vll/' },
  contact: { es: '/contacto/', en: '/en/contact/', pt: '/pt/contato/' },
  invest: { es: '/invertir-en-uruguay/', en: '/en/invest-in-uruguay/', pt: '/pt/investir-no-uruguai/' },
};
