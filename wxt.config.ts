import { defineConfig } from 'wxt';

const origin = (url: string) => `${new URL(url).origin}/*`;

export default defineConfig({
  modules: ['@wxt-dev/module-vue'],
  // MV3 también en Firefox (desde la 115 tiene todo lo que se usa aquí)
  manifestVersion: 3,
  // Zip de fuentes para AMO: sin las imágenes de las tiendas (los .env ya
  // quedan fuera por ser ocultos)
  zip: { excludeSources: ['store/**'] },
  manifest: ({ browser }) => {
    // Orígenes de la API pública y la web, del .env (dev: kanpaiwiki.localdev).
    // Se leen aquí dentro: WXT carga el .env después de importar este fichero.
    const api = process.env.WXT_KW_API || 'https://api.kanpaiwiki.com';
    const web = process.env.WXT_KW_WEB || 'https://kanpaiwiki.com';

    return {
      name: '__MSG_extName__',
      short_name: 'Ochoko',
      description: '__MSG_extDescription__',
      default_locale: 'es',
      homepage_url: web,
      // identity: login OAuth · alarms: consulta periódica · activeTab: leer la
      // dirección de la pestaña solo al abrir la ventana (sin scripts en webs)
      permissions: ['identity', 'storage', 'alarms', 'notifications', 'contextMenus', 'activeTab'],
      host_permissions: [origin(api), origin(web)],
      omnibox: { keyword: 'kw' },
      action: { default_title: 'Ochoko' },
      commands: {
        _execute_action: { suggested_key: { default: 'Alt+K' } },
      },
      ...(browser === 'firefox'
        ? {
            browser_specific_settings: {
              gecko: {
                id: 'ochoko@kanpaiwiki.com',
                // 140: primera con el consentimiento de datos integrado
                strict_min_version: '140.0',
                // Lo que sale del navegador (solo hacia KanpaiWiki): el inicio de
                // sesión, la dirección de la pestaña (fichas de AniList/MAL), lo
                // que se busca con «kw» y el texto seleccionado con clic derecho
                data_collection_permissions: {
                  required: ['authenticationInfo', 'browsingActivity', 'searchTerms', 'websiteContent'],
                },
              },
              // Android: la declaración de datos llega en la 142
              gecko_android: { strict_min_version: '142.0' },
            },
          }
        : process.env.WXT_KW_MANIFEST_KEY
          ? { key: process.env.WXT_KW_MANIFEST_KEY }
          : {}),
    };
  },
});
