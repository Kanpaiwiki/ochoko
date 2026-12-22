// Orígenes y app OAuth. Por defecto, los de producción (así se compila igual
// sin .env, como hacen los revisores de AMO); el .env de dev los cambia.
export const KW_API = (import.meta.env.WXT_KW_API || 'https://api.kanpaiwiki.com').replace(/\/$/, '');
export const KW_WEB = (import.meta.env.WXT_KW_WEB || 'https://kanpaiwiki.com').replace(/\/$/, '');
/** App pública «Ochoko» (sin secreto): el client_id no es secreto */
export const KW_CLIENT_ID: string = import.meta.env.WXT_KW_CLIENT_ID || '01a29f06-0940-7595-8d32-1beae554780f';

export const SCOPES = ['profile:read', 'lists:read', 'lists:write', 'notifications:read', 'notifications:write'];

/** Cada cuánto el fondo mira notificaciones (minutos) */
export const POLL_MINUTES = 2;

export const t = (key: string, subs?: string | number | (string | number)[]) =>
  browser.i18n.getMessage(key as any, Array.isArray(subs) ? subs.map(String) : subs === undefined ? undefined : String(subs)) || key;

export const uiLang = () => (browser.i18n.getUILanguage().toLowerCase().startsWith('es') ? 'es' : 'en');
