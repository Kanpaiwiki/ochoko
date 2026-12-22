// Orígenes y app OAuth (del .env; ver .env.example)
export const KW_API = (import.meta.env.WXT_KW_API ?? 'https://api.kanpaiwiki.com').replace(/\/$/, '');
export const KW_WEB = (import.meta.env.WXT_KW_WEB ?? 'https://kanpaiwiki.com').replace(/\/$/, '');
export const KW_CLIENT_ID: string = import.meta.env.WXT_KW_CLIENT_ID ?? '';

export const SCOPES = ['profile:read', 'lists:read', 'lists:write', 'notifications:read', 'notifications:write'];

/** Cada cuánto el fondo mira notificaciones (minutos) */
export const POLL_MINUTES = 2;

export const t = (key: string, subs?: string | number | (string | number)[]) =>
  browser.i18n.getMessage(key as any, Array.isArray(subs) ? subs.map(String) : subs === undefined ? undefined : String(subs)) || key;

export const uiLang = () => (browser.i18n.getUILanguage().toLowerCase().startsWith('es') ? 'es' : 'en');
