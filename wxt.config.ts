import { defineConfig } from 'wxt';

const origin = (url: string) => `${new URL(url).origin}/*`;

export default defineConfig({
  modules: ['@wxt-dev/module-vue'],
  // MV3 también en Firefox (desde la 115 tiene todo lo que se usa aquí)
  manifestVersion: 3,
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
        ? { browser_specific_settings: { gecko: { id: 'ochoko@kanpaiwiki.com', strict_min_version: '115.0' } } }
        : process.env.WXT_KW_MANIFEST_KEY
          ? { key: process.env.WXT_KW_MANIFEST_KEY }
          : {}),
    };
  },
});
