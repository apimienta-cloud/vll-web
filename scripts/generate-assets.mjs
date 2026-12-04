/**
 * Genera favicon (SVG, ICO, PNG), ícono de Apple, íconos del manifest y la
 * imagen para compartir en redes (Open Graph), a partir de los vectores
 * originales del logo (src/components/brand/paths.ts) y una foto del sitio.
 *
 * Uso:  npm run assets      (escribe en public/)
 * Requiere Node 22.18+ (lee paths.ts directamente) y sharp (viene con Astro).
 */
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import {
  ISO_VIEWBOX,
  ISO_PATHS,
  LOGO_VIEWBOX,
  LOGO_ISO_PATHS,
  LOGO_WORD_PATHS,
  ASTERISK_VIEWBOX,
  ASTERISK_PATH,
} from '../src/components/brand/paths.ts';

const out = (f) => fileURLToPath(new URL(`../public/${f}`, import.meta.url));
const photo = fileURLToPath(new URL('../src/assets/photos/palacio-salvo-palmeras.jpg', import.meta.url));

const BLUE = '#0F69E6';
const MINT = '#00E1B4';
const NAVY = '#000A24';
const WHITE = '#FFFFFF';

/* ---------- Favicon: isotipo blanco sobre azul VLL ---------- */
const [, , isoW, isoH] = ISO_VIEWBOX.split(' ').map(Number);
function iconSvg({ radius = 0, pad = 0.18 } = {}) {
  const S = 512;
  const w = S * (1 - pad * 2);
  const scale = w / isoW;
  const h = isoH * scale;
  const tx = (S - w) / 2;
  const ty = (S - h) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}">
<rect width="${S}" height="${S}" rx="${radius}" fill="${BLUE}"/>
<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale.toFixed(5)})" fill="${WHITE}">${ISO_PATHS.map((d) => `<path d="${d}"/>`).join('')}</g>
</svg>`;
}

const faviconSvg = iconSvg({ radius: 96, pad: 0.14 });
await writeFile(out('favicon.svg'), faviconSvg);

const png = (svg, size) => sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();

// ICO con PNG 16, 32 y 48 adentro
const icoSizes = [16, 32, 48];
const icoPngs = await Promise.all(icoSizes.map((s) => png(iconSvg({ radius: 96, pad: 0.1 }), s)));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(icoSizes.length, 4);
let offset = 6 + 16 * icoSizes.length;
const entries = icoPngs.map((buf, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(icoSizes[i], 0);
  e.writeUInt8(icoSizes[i], 1);
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(buf.length, 8);
  e.writeUInt32LE(offset, 12);
  offset += buf.length;
  return e;
});
await writeFile(out('favicon.ico'), Buffer.concat([header, ...entries, ...icoPngs]));

// Apple (iOS redondea las esquinas solo) y manifest
await writeFile(out('apple-touch-icon.png'), await png(iconSvg({ pad: 0.2 }), 180));
await writeFile(out('icon-192.png'), await png(iconSvg({ pad: 0.2 }), 192));
await writeFile(out('icon-512.png'), await png(iconSvg({ pad: 0.2 }), 512));

/* ---------- Imagen Open Graph 1200×630 ---------- */
const OW = 1200;
const OH = 630;
const photoW = 560;
const cut = 150; // corte diagonal (misma inclinación que el isotipo: ancho/alto ≈ 0.69)

const photoBuf = await sharp(photo)
  .resize(photoW + cut, OH, { fit: 'cover', position: 'centre' })
  .modulate({ brightness: 0.92 })
  .toBuffer();
const mask = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${photoW + cut}" height="${OH}"><path d="M${cut + 130} 0H${photoW + cut}V${OH}H0Z" fill="#fff"/></svg>`,
);
const photoCut = await sharp(photoBuf).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();

const [, , logoW] = LOGO_VIEWBOX.split(' ').map(Number);
const logoScale = 520 / logoW;
const [, , astW] = ASTERISK_VIEWBOX.split(' ').map(Number);

// Franja de triángulos (dos filas, 3 isotipos) como en el sitio
const T = { W: 119, H: 171.45, STEP: 119.84, GAP: 19.55 };
const tri = (i, y) => {
  const x = i * T.STEP;
  return i % 3 === 0 ? `M${x} ${y + T.H}L${x} ${y}L${x + T.W} ${y}Z` : `M${x} ${y}L${x} ${y + T.H}L${x + T.W} ${y + T.H}Z`;
};
const fr = Array.from({ length: 9 }, (_, i) => i);
const franjaW = T.STEP * 8 + T.W;
const franjaScale = 300 / franjaW;

const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${OW}" height="${OH}">
<g transform="translate(80 92) scale(${logoScale.toFixed(5)})" fill="${WHITE}">
${[...LOGO_ISO_PATHS, ...LOGO_WORD_PATHS].map((d) => `<path d="${d}"/>`).join('')}
</g>
<g transform="translate(80 ${OH - 92 - (T.H * 2 + T.GAP) * franjaScale}) scale(${franjaScale.toFixed(5)})">
<g fill="${BLUE}">${fr.map((i) => `<path d="${tri(i, 0)}"/>`).join('')}</g>
<g fill="${MINT}">${fr.map((i) => `<path d="${tri(i, T.H + T.GAP)}"/>`).join('')}</g>
</g>
<g transform="translate(420 ${OH - 92 - 96}) scale(${(96 / astW).toFixed(5)})" fill="${MINT}"><path d="${ASTERISK_PATH}"/></g>
</svg>`;

await sharp({ create: { width: OW, height: OH, channels: 3, background: NAVY } })
  .composite([
    { input: photoCut, left: OW - photoW - cut, top: 0 },
    { input: Buffer.from(overlay), left: 0, top: 0 },
  ])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(out('og-image.jpg'));

console.log('OK: favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png, og-image.jpg');
