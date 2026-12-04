// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { INVEST_PUBLISHED } from './src/config.ts';
import { ROUTES } from './src/i18n/routes.ts';

const SITE = 'https://vll.com.uy';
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
  trailingSlash: 'always',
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
      filter: (page) => INVEST_PUBLISHED || !INVEST_PATHS.includes(new URL(page).pathname),
      // Alternates por idioma con los slugs traducidos (/sobre-vll/ ↔ /en/about-vll/ ↔ /pt/sobre-a-vll/)
      serialize(item) {
        const pathname = new URL(item.url).pathname;
        const routes = Object.values(ROUTES).find((r) => Object.values(r).includes(pathname));
        if (routes) {
          item.links = [
            ...Object.entries(routes).map(([lang, p]) => ({ lang: HREFLANG[lang], url: SITE + p })),
            { lang: 'x-default', url: SITE + routes.es },
          ];
        }
        return item;
      },
    }),
  ],
});
