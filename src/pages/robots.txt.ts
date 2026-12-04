/**
 * robots.txt: en vll.com.uy permite todo y apunta al sitemap; en cualquier otro
 * dominio (vista previa) bloquea la indexación.
 */
import type { APIRoute } from 'astro';
import { isProductionSite } from '../config';

export const GET: APIRoute = ({ site }) => {
  const body = isProductionSite(site)
    ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/sitemap-index.xml`, site).href}\n`
    : '# Vista previa: no indexar\nUser-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
