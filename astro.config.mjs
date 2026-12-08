// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { INVEST_PUBLISHED } from './src/config.ts';
import { ROUTES } from './src/i18n/routes.ts';

/**
 * Dominio y subcarpeta del sitio. Por defecto, producción (https://vll.com.uy en la raíz).
 * La vista previa de GitHub Pages los cambia por variables de entorno (ver .github/workflows/deploy.yml).
 */
const SITE = process.env.SITE_URL || 'https://vll.com.uy';
const BASE = (process.env.BASE_PATH || '/').replace(/\/$/, '');
/** @param {string} url */
const pagePath = (url) => new URL(url).pathname.slice(BASE.length);
/** @type {Record<string, string>} */
const HREFLANG = { es: 'es', en: 'en', pt: 'pt-BR' };

/** Rutas que no van al sitemap mientras "Invertir en Uruguay" no esté publicada. */
const INVEST_PATHS = Object.values(ROUTES.invest);

/** Página interna del sistema de diseño: solo en desarrollo (npm run dev), nunca en el build. */
const devOnlyPages = {
  name: 'vll-dev-only-pages',
  hooks: {
    /** @param {{ command: string, injectRoute: (r: { pattern: string, entrypoint: string }) => void }} opts */
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command === 'dev') injectRoute({ pattern: '/componentes', entrypoint: './src/dev/componentes.astro' });
    },
  },
};

export default defineConfig({
  site: SITE,
  base: BASE || '/',
  trailingSlash: 'always',
  // Al pasar el mouse o tocar un link se adelanta la descarga de esa página
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  // 'class' permite estilizar componentes hijos pasándoles class="" desde el padre
  scopedStyleStrategy: 'class',
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en', 'pt'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    devOnlyPages,
    sitemap({
      filter: (page) => INVEST_PUBLISHED || !INVEST_PATHS.includes(pagePath(page)),
      // Alternates por idioma con los slugs traducidos (/sobre-vll/ ↔ /en/about-vll/ ↔ /pt/sobre-a-vll/)
      serialize(item) {
        const pathname = pagePath(item.url);
        const routes = Object.values(ROUTES).find((r) => Object.values(r).includes(pathname));
        if (routes) {
          item.links = [
            ...Object.entries(routes).map(([lang, p]) => ({ lang: HREFLANG[lang], url: SITE + BASE + p })),
            { lang: 'x-default', url: SITE + BASE + routes.es },
          ];
        }
        return item;
      },
    }),
  ],
});
