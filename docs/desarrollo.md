# Desarrollo de Ochoko

Extensión para Chrome y Firefox (Manifest V3), hecha con [WXT](https://wxt.dev) + Vue. Solo
habla con la **API pública** de KanpaiWiki (`/api/public/v1`) con OAuth2 + PKCE, como
cualquier app de terceros: [docs.kanpaiwiki.com](https://docs.kanpaiwiki.com).

Sin scripts en ninguna web: `activeTab` solo deja ver la dirección de la pestaña al abrir
la ventana.

## Ponerla en marcha

```bash
cp .env.example .env   # rellenar WXT_KW_CLIENT_ID (y la clave, ver abajo)
npm install
npm run dev            # abre Chrome con la extensión y recarga al guardar
npm run dev:firefox
npm run check          # tipos
```

`npm run build` y `zip` usan `.env.production` (producción); para compilar contra dev,
`npm run build:dev`.

Para cargarla a mano: `npm run build:dev` y, en `chrome://extensions` (modo desarrollador),
«Cargar descomprimida» → `.output/chrome-mv3-dev`. Firefox: `about:debugging` →
«Cargar complemento temporal» → `.output/firefox-mv3-dev/manifest.json`
(tras `npm run build:dev:firefox`).

### App OAuth

La extensión es una app **pública** (sin secreto) registrada en Ajustes → Apps. Su
dirección de vuelta depende del id de la extensión:

- Chrome: `https://<id>.chromiumapp.org/`. El id sale de `WXT_KW_MANIFEST_KEY` (clave
  pública en base64); sin ella, Chrome lo calcula de la carpeta y cambia en cada equipo.
- Firefox: `https://<sha1 de ochoko@kanpaiwiki.com>.extensions.allizom.org/`.

En dev la pantalla de inicio de sesión muestra la dirección exacta.

En producción la app es «Ochoko», de la cuenta `kanpaiwiki`. Tiene la dirección de
Firefox; la de Chrome se añade tras la primera subida a la Chrome Web Store, que es quien
fija el id (su clave pública, en «Paquete», sirve para tener el mismo id en local).

## Iconos

`npm run icons` (Python + Pillow) dibuja `public/icon/*.png`: la ochoko blanca con sake
rosa sobre fondo sakura.

## Publicar

```bash
npm run zip            # .output/ochoko-<versión>-chrome.zip
npm run zip:firefox    # incluye el zip de fuentes que pide AMO
```

Sin `.env`, el código ya usa los valores de producción (API, web y `client_id` de la app
pública, que no es secreto). Ambas tiendas piden una política de privacidad
(`https://kanpaiwiki.com/legal/privacy`). Las imágenes de las tiendas están en `store/`.

### Firefox (AMO): compilar desde el código fuente

Node 22 y npm 10, sin `.env`:

```bash
npm ci
npm run zip:firefox    # .output/firefox-mv3 = el contenido de ochoko-<versión>-firefox.zip
```

El aviso `UNSAFE_VAR_ASSIGNMENT` (innerHTML) de `web-ext lint` sale del motor de Vue, no
de este código, que no usa `v-html`.
