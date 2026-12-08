# VLL – Vignoli Laffitte & Lublinerman · Sitio web

Sitio estático en [Astro](https://astro.build), en español (principal), inglés y portugués de Brasil.
CSS propio con tokens de diseño, sin frameworks de UI ni JavaScript de terceros.

| Página              | Español                 | Inglés                     | Portugués                   |
| ------------------- | ----------------------- | -------------------------- | --------------------------- |
| Inicio              | `/`                     | `/en/`                     | `/pt/`                      |
| Sobre VLL           | `/sobre-vll/`           | `/en/about-vll/`           | `/pt/sobre-a-vll/`          |
| Contacto            | `/contacto/`            | `/en/contact/`             | `/pt/contato/`              |
| Invertir en Uruguay | `/invertir-en-uruguay/` | `/en/invest-in-uruguay/`   | `/pt/investir-no-uruguai/`  |

"Invertir en Uruguay" está armada pero **sin publicar**: tiene `noindex`, no está en el menú ni en el sitemap (ver más abajo).

---

## Cómo correrlo

Requisitos: **Node 22.12 o superior**.

```bash
npm install
npm run dev        # http://localhost:4321 (se recarga solo al guardar)
npm run build      # genera el sitio en dist/ (y las redirecciones)
npm run preview    # sirve dist/ para revisar el build final
```

Con `npm run dev` también existe **`/componentes/`**, una página interna con el sistema de diseño
(colores, tipografía, botones, cards, formulario, botón de WhatsApp). No se publica nunca.

Otros comandos:

| Comando             | Qué hace                                                                       |
| ------------------- | ------------------------------------------------------------------------------ |
| `npm run redirects` | Regenera `public/_redirects` y `vercel.json` desde `scripts/redirects.mjs`.    |
| `npm run assets`    | Regenera favicon, íconos e imagen para redes (`public/`) desde el logo.        |
| `npx astro check`   | Chequeo de tipos. Avisa, por ejemplo, si a una traducción le falta un texto.   |

---

## Editar textos y traducciones

Todos los textos están en **`src/i18n/`**:

- `es.json` – español
- `en.json` – inglés
- `pt.json` – portugués (Brasil)

Reglas:

1. **Editar solo los valores, nunca las claves** (lo que está antes de los dos puntos).
2. Los tres archivos tienen que tener **las mismas claves**. Si falta o sobra una, `npx astro check` y el build fallan, así nunca queda un texto sin traducir.
3. `_notas`, al principio de cada archivo, lista los textos que todavía hay que **validar con VLL** (no se muestra en el sitio).
4. No se traducen nombres propios ni siglas: VLL, BCU, IRAE, COMAP, SA, SAS, SRL, Plaza Independencia, Palacio Salvo.

También en los JSON: títulos y descripciones para Google (`meta`), textos alternativos de las fotos (`imageAlt`) y el mensaje predefinido de WhatsApp (`whatsapp.message`).

La sección **"Tipos de sociedades"** de la home es un borrador: en el HTML lleva el comentario `<!-- TEXTO A VALIDAR POR VLL -->`.

---

## Configuración general (`src/config.ts`)

| Variable            | Para qué                                                                              |
| ------------------- | ------------------------------------------------------------------------------------- |
| `CONTACT`           | Teléfonos, mail y dirección (se usan en todo el sitio y en los datos para Google).    |
| `WHATSAPP`          | Número, páginas donde se oculta el botón flotante y su color (`brand` o `whatsapp`).  |
| `SOCIAL`            | LinkedIn. Para sumar Facebook o Instagram, agregar la URL acá y en el footer.         |
| `OPENING_HOURS`     | Horario para Google. **Es un placeholder (lun–vie 9 a 18): confirmar con VLL.**       |
| `SHOW_CONTACT_FORM` | Muestra u oculta el formulario en Contacto (ver abajo).                               |
| `INVEST_PUBLISHED`  | Publica la página "Invertir en Uruguay" (ver abajo).                                  |

### Formulario de contacto

Se muestra en Contacto (`SHOW_CONTACT_FORM` en `src/config.ts`). Cómo se envía se elige en `CONTACT_FORM`:

- **`provider: 'mailto'`** (el actual): al enviar se abre el correo de la persona con la consulta ya escrita para `CONTACT.email`. Funciona en cualquier hosting y sin servicios externos, pero el mail sale recién cuando la persona lo envía desde su correo.
- **`provider: 'netlify'`** (envío directo, solo si el sitio está en Netlify): Netlify detecta el formulario en el build. Los envíos aparecen en *Netlify → Forms* y se pueden reenviar por mail desde *Forms → Form notifications*. Hay un formulario por idioma: `contacto-es`, `contacto-en`, `contacto-pt`. Incluye un campo trampa contra spam.
- **`provider: 'endpoint'`** (envío directo, en cualquier hosting): poner en `action` la URL que recibe el POST, por ejemplo de Formspree, un CRM o la integración que se defina.

Opcional: ajustar la pregunta frecuente "¿Cómo me pongo en contacto?" para mencionar el formulario.

Los textos del formulario están en `contactPage.form` de cada JSON.

### Publicar "Invertir en Uruguay"

1. En `src/config.ts`, poner `INVEST_PUBLISHED = true`. Eso le saca el `noindex` y la agrega al sitemap con sus tres idiomas.
2. Si se quiere en el menú, agregar el link en `src/components/layout/Header.astro` y `Footer.astro`, usando `path('invest', lang)` y el texto `d.nav.invest`.

Los textos salen de las láminas 1–6 del PDF de estética. El mapa de Uruguay se extrajo como vector del PDF
(`src/components/invest/uruguay-map.ts`).

---

## Fotos y marca

- Fotos: `src/assets/photos/`. Astro genera versiones AVIF/WebP en varios tamaños al hacer el build.
  Para sumar fotos nuevas desde el material original, usar `scripts/prepare-photos.py`, que las achica a 2560 px.
  La carpeta `materiales/` con los originales no se sube al repositorio.
- Logo, isotipo, asterisco e íconos: vectores originales del PDF, en `src/components/brand/paths.ts`.
- Colores, tipografía y espacios: `src/styles/tokens.css`.

---

## SEO

- `<title>`, descripción y Open Graph propios en cada idioma.
- `hreflang` (es, en, pt-BR y x-default → español) en cada página y en el sitemap.
- No hay redirección automática por idioma.
- Datos estructurados (JSON-LD):
  - `ProfessionalService` / `AccountingService`, con fundación en 1953, dirección, teléfono, horario y redes, en todas las páginas.
  - `FAQPage` en la home.
  - `BreadcrumbList` en las páginas internas.
- Generados en el build: `sitemap-index.xml`, `robots.txt`, canonical, favicon con el isotipo e imagen para compartir (`og-image.jpg`).
- Lighthouse en móvil, sobre el build de producción (Performance / Accesibilidad / Buenas prácticas / SEO): todas las páginas públicas dan 95–99 / 100 / 100 / 100.

### Redirecciones 301 del sitio viejo

Las URLs del WordPress anterior redirigen a la página nueva más parecida, para no perder posicionamiento:

- servicios → home
- offshore → home
- blog y posts → home
- versión en inglés → `/en/…`
- páginas de "gracias" → Contacto
- sitemaps de Yoast → `/sitemap-index.xml`

La lista está en **`scripts/redirects.mjs`**. Al hacer `npm run build` se generan `public/_redirects` (Netlify) y `vercel.json` (Vercel).
Para agregar una redirección, sumarla a esa lista. No editar los archivos generados.

`/invertir-en-uruguay/` existía en el sitio viejo y existe en el nuevo, así que no tiene redirección.
Mientras la página esté sin publicar (`noindex`), Google la va a ir sacando del índice.
Si se decide no publicarla nunca, conviene agregar la regla `{ from: '/invertir-en-uruguay/', to: '/' }`.

---

## Deploy

### Netlify (recomendado si se usa el formulario con Netlify Forms)

1. *Add new site → Import an existing project* y elegir el repositorio.
2. La configuración se toma de `netlify.toml`: build `npm run build`, carpeta `dist`, Node 22.
3. Las redirecciones (`_redirects`) y las cabeceras de caché y seguridad se aplican solas.
4. *Domain management*: agregar `vll.com.uy` y `www.vll.com.uy`, y apuntar el DNS según indique Netlify.

### Vercel

1. *Add New → Project* e importar el repositorio. Vercel detecta Astro solo: build `npm run build`, salida `dist`.
2. `vercel.json` ya trae las redirecciones, `trailingSlash` y las cabeceras.
3. En Vercel el formulario puede usar `provider: 'mailto'` o `'endpoint'`, porque Netlify Forms solo funciona en Netlify.
4. *Settings → Domains*: agregar el dominio y configurar el DNS.

### Vista previa en GitHub Pages

Para mostrarle avances al cliente sin tocar el dominio: **https://apimienta-cloud.github.io/vll-web/**

- Se publica sola con cada push a `main`, mediante `.github/workflows/deploy.yml`. También se puede lanzar a mano desde *Actions → Deploy a GitHub Pages → Run workflow*.
- El workflow le pasa al build el dominio y la subcarpeta (`SITE_URL` y `BASE_PATH`). Todos los links se arman con `withBase()` y `path()` de `src/i18n`, así que funcionan en `/vll-web/` y en la raíz de vll.com.uy sin cambiar nada.
- Fuera de vll.com.uy, **todas las páginas salen con `noindex`** y el `robots.txt` bloquea la indexación, para que Google no indexe la vista previa en lugar del sitio real.
- Pages no aplica `_redirects` ni las cabeceras de caché: eso solo funciona en Netlify o Vercel.
- Para probar ese build en tu máquina (en PowerShell):
  `$env:SITE_URL='https://apimienta-cloud.github.io'; $env:BASE_PATH='/vll-web'; npm run build; npx astro preview`

### Después de publicar

- [ ] En Google Search Console: enviar `https://vll.com.uy/sitemap-index.xml` y revisar la cobertura y las redirecciones.
- [ ] Probar algunas URLs viejas, por ejemplo `/sobre-nosotros/`, `/contact-us/` o `/sociedades-off-shore/`.
- [ ] Validar los datos estructurados en https://search.google.com/test/rich-results.

---

## Pendientes con el cliente

- Validar los textos de apoyo listados en `_notas` (`es.json`) y la sección "Tipos de sociedades".
- Lectura final de las traducciones por un hablante nativo de inglés y de portugués.
- Confirmar el horario de atención (`OPENING_HOURS`).
- Fotos del equipo para "Sobre VLL" (hoy se usan fotos de Montevideo).
- URLs de Facebook e Instagram, si se van a mostrar.
- Formulario: con qué servicio se envía directo (hoy abre el correo de quien consulta).
- Si se publica "Invertir en Uruguay".
- Hosting, y quién tiene acceso al DNS de vll.com.uy.

## Estructura

```
src/
  config.ts              Configuración general (contacto, WhatsApp, formulario, etc.)
  i18n/                  Textos (es/en/pt.json), rutas por idioma (routes.ts) y helpers
  pages/                 Una ruta por página e idioma (solo llaman al componente de página)
  components/
    pages/               HomePage, AboutPage, ContactPage, InvestPage
    home/ about/ contact/ invest/   Secciones de cada página
    ui/                  Botones, cards recortadas, fotos con corte, contadores, cabeceras
    brand/               Logo, isotipo, franja de triángulos, asterisco, íconos
    layout/              Header, footer, selector de idioma, botón de WhatsApp
    seo/                 Datos estructurados (Schema.org)
  layouts/BaseLayout.astro   <head>, SEO, hreflang, Open Graph
  styles/                tokens.css (diseño) y global.css
  dev/componentes.astro  Sistema de diseño (solo en desarrollo)
public/                  favicon, robots.txt, og-image.jpg, _redirects
scripts/                 redirects.mjs, generate-assets.mjs, prepare-photos.py
```
