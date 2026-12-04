/**
 * i18n: diccionarios por idioma + rutas con slugs traducidos.
 * Para editar textos: src/i18n/es.json (y en.json / pt.json).
 */
import es from './es.json';
import en from './en.json';
import pt from './pt.json';
import { WHATSAPP } from '../config';
import { ROUTES, type PageKey } from './routes';

export const LANGS = ['es', 'en', 'pt'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'es';

/** Código para <html lang> y hreflang */
export const HTML_LANG: Record<Lang, string> = { es: 'es', en: 'en', pt: 'pt-BR' };
/** Locale para formatear números */
export const NUMBER_LOCALE: Record<Lang, string> = { es: 'es-UY', en: 'en-US', pt: 'pt-BR' };
/** Open Graph locale */
export const OG_LOCALE: Record<Lang, string> = { es: 'es_UY', en: 'en_US', pt: 'pt_BR' };

export type Dict = typeof es;

// en.json y pt.json deben tener exactamente las mismas claves que es.json
// (si falta o sobra una, el chequeo de tipos falla).
const DICTS: Record<Lang, Dict> = { es, en, pt };

export function t(lang: Lang): Dict {
  const d = DICTS[lang];
  if (!d) throw new Error(`Falta el diccionario de idioma "${lang}" (src/i18n/${lang}.json)`);
  return d;
}

export { ROUTES, type PageKey };

/**
 * Antepone la URL base del sitio: vacía en vll.com.uy, "/vll-web" en la vista
 * previa de GitHub Pages (ver BASE_PATH en astro.config.mjs).
 */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export function withBase(p: string): string {
  return BASE + p;
}

export function path(page: PageKey, lang: Lang, hash = ''): string {
  return withBase(ROUTES[page][lang]) + (hash ? `#${hash}` : '');
}

/** Enlace de WhatsApp con el mensaje predefinido en el idioma de la página */
export function whatsappUrl(lang: Lang): string {
  return `https://wa.me/${WHATSAPP.number}?text=${encodeURIComponent(t(lang).whatsapp.message)}`;
}
