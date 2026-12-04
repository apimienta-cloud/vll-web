/**
 * Redirecciones 301 desde las URLs del sitio viejo (WordPress) a las páginas nuevas.
 * Relevadas del sitemap de vll.com.uy (page/post/category-sitemap.xml), del menú
 * y de la versión en inglés.
 *
 * Esta lista es la única fuente: al correr `npm run build` (o `npm run redirects`)
 * se regeneran public/_redirects (Netlify) y vercel.json (Vercel).
 *
 * - `from` sin dominio. Terminar en "/*" redirige esa ruta y todo lo que cuelga de ella.
 * - Las rutas que ya existen igual en el sitio nuevo (/, /contacto/, /invertir-en-uruguay/)
 *   no necesitan regla.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const ES = '/';
const EN = '/en/';

export const REDIRECTS = [
  // ---------- Español: páginas ----------
  { from: '/sobre-nosotros/', to: '/sobre-vll/' },
  { from: '/home/', to: ES },
  { from: '/sas-a-medida/', to: ES },
  { from: '/sas-a-medida-2/', to: ES },

  // Servicios (ahora todos en la home)
  { from: '/incorporacion-de-empresas-en-uruguay/*', to: ES },
  { from: '/outsourcing-de-servicios-contables-y-tributarios/', to: ES },
  { from: '/servicios-legales-y-societarios/*', to: ES },
  { from: '/servicios-notariales/', to: ES },
  { from: '/residencias-y-servicio-de-realocacion/', to: ES },
  { from: '/servicios/*', to: ES },

  // Offshore (se elimina)
  { from: '/sociedades-off-shore/', to: ES },

  // Páginas de "gracias" de formularios viejos
  { from: '/gracias/', to: '/contacto/' },
  { from: '/formulario-gracias/', to: '/contacto/' },
  { from: '/gracias-alta-para-servicios-de-outsourcing-contable-y-fiscal/', to: '/contacto/' },

  // Blog (se elimina)
  { from: '/blog/*', to: ES },
  { from: '/blogs/*', to: ES },
  { from: '/category/sin-categoria-en/*', to: EN },
  { from: '/category/*', to: ES },
  { from: '/sociedades-comerciales-modernizacion-y-nuevas-realidades-algunos-aspectos-del-proyecto-de-ley/', to: ES },
  { from: '/proyecto-de-ley-sociedades-comerciales-por-que-control/', to: ES },
  { from: '/adios-al-papel-los-libros-de-comercio-digitales/', to: ES },
  { from: '/invertir-en-inmuebles-en-uruguay-es-negocio/', to: ES },
  { from: '/el-contrato-no-es-letra-muerta/', to: ES },
  { from: '/de-eso-no-se-hablapero-conviene-pensarlo-el-marco-general-para-la-planificacion-sucesoria/', to: ES },
  { from: '/se-mueve-se-mueve-se-juega-se-juega-nuevas-disposiciones-para-las-sociedades-anonimas-deportivas/', to: ES },
  { from: '/felices-fiestas/', to: ES },
  { from: '/cuando-son-necesarios-los-informes-de-auditoria-o-de-revision-limitada/', to: ES },
  { from: '/residencia-fiscal-en-uruguay-oportunidades-de-inversion-y-planificacion-fiscal/', to: ES },

  // ---------- Inglés (el sitio viejo no usaba prefijo /en/ en las internas) ----------
  { from: '/about-us/', to: '/en/about-vll/' },
  { from: '/invest-in-uruguay/', to: '/en/invest-in-uruguay/' },
  { from: '/contact-us/', to: '/en/contact/' },
  { from: '/thank-you/', to: '/en/contact/' },
  { from: '/thank-you-2/', to: '/en/contact/' },
  { from: '/company-registration-services-in-uruguay/*', to: EN },
  { from: '/outsourcing-of-accounting-and-tax-services/', to: EN },
  { from: '/legal-and-corporate-services/*', to: EN },
  { from: '/notary-services/', to: EN },
  { from: '/residences-and-relocation-service/', to: EN },
  { from: '/offshore-companies/', to: EN },
  { from: '/tax-residency-in-uruguay-investment-opportunities-and-tax-planning/', to: EN },
  { from: '/happy-holiday/', to: EN },
  { from: '/it-moves-it-moves-it-plays-it-plays-new-provisions-for-sports-public-limited-companies/', to: EN },
  { from: '/the-contract-is-not-a-dead-letter/', to: EN },
  { from: '/investing-in-real-estate-in-uruguay-is-business/', to: EN },
  { from: '/goodbye-to-paper-digital-trade-books/', to: EN },
  { from: '/commercial-companies-law-project-why-control/', to: EN },
  { from: '/commercial-companies-modernization-and-new-realities-some-aspects-of-the-bill/', to: EN },
  { from: '/thats-not-talked-about-but-its-worth-thinking-about-the-general-framework-for-succession-planning/', to: EN },
  { from: '/when-are-audit-or-limited-review-reports-necessary/', to: EN },

  // ---------- Sitemaps y feeds de WordPress ----------
  { from: '/sitemap.xml', to: '/sitemap-index.xml' },
  { from: '/sitemap_index.xml', to: '/sitemap-index.xml' },
  { from: '/page-sitemap.xml', to: '/sitemap-index.xml' },
  { from: '/post-sitemap.xml', to: '/sitemap-index.xml' },
  { from: '/category-sitemap.xml', to: '/sitemap-index.xml' },
  { from: '/feed/*', to: ES },
];

/* ---------- Generadores ---------- */

const root = (f) => fileURLToPath(new URL(`../${f}`, import.meta.url));
const isSplat = (from) => from.endsWith('/*');
const base = (from) => from.replace(/\/\*$/, '/');

function netlify() {
  const lines = ['# Generado por scripts/redirects.mjs. No editar a mano.', ''];
  for (const r of REDIRECTS) {
    if (isSplat(r.from)) lines.push(`${base(r.from)}  ${r.to}  301`);
    lines.push(`${r.from}  ${r.to}  301`);
  }
  return lines.join('\n') + '\n';
}

function vercelRules() {
  const rules = [];
  const add = (source, destination) => rules.push({ source, destination, statusCode: 301 });
  for (const r of REDIRECTS) {
    if (isSplat(r.from)) {
      const b = base(r.from).replace(/\/$/, '');
      add(b, r.to);
      add(`${b}/:path*`, r.to);
    } else if (r.from.endsWith('/')) {
      // Vercel distingue con y sin barra final: se cubren las dos
      add(r.from.replace(/\/$/, ''), r.to);
      add(r.from, r.to);
    } else {
      add(r.from, r.to);
    }
  }
  return rules;
}

const CACHE_HEADERS = [
  {
    source: '/_astro/(.*)',
    headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
  },
  {
    source: '/(.*)',
    headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
    ],
  },
];

await writeFile(root('public/_redirects'), netlify());

const vercelPath = root('vercel.json');
let vercel = {};
try {
  vercel = JSON.parse(await readFile(vercelPath, 'utf8'));
} catch {}
vercel = {
  $schema: 'https://openapi.vercel.sh/vercel.json',
  ...vercel,
  trailingSlash: true,
  headers: CACHE_HEADERS,
  redirects: vercelRules(),
};
await writeFile(vercelPath, JSON.stringify(vercel, null, 2) + '\n');

console.log(`Redirecciones: ${REDIRECTS.length} reglas → public/_redirects y vercel.json`);
