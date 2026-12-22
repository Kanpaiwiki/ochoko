import { storage } from '#imports';
import { KW_API, KW_CLIENT_ID, KW_WEB, SCOPES } from './config';

// OAuth2 code + PKCE con chrome.identity (app pública, sin secreto). La
// dirección de vuelta es https://<id>.chromiumapp.org/ en Chrome y
// https://<uuid>.extensions.allizom.org/ en Firefox: se registra en la app.

interface Tokens {
  access_token: string;
  refresh_token: string;
  /** ms epoch */
  expires_at: number;
}

export const tokens = storage.defineItem<Tokens | null>('local:tokens', { fallback: null });

export const redirectUri = () => browser.identity.getRedirectURL();

const b64url = (bytes: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const randomString = (n = 48) => b64url(crypto.getRandomValues(new Uint8Array(n)));

async function tokenRequest(body: Record<string, string>): Promise<Tokens> {
  const res = await fetch(`${KW_API}/oauth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({ client_id: KW_CLIENT_ID, ...body }),
  });
  if (!res.ok) throw new Error(`oauth ${res.status}`);
  const json = await res.json();
  const saved: Tokens = {
    access_token: json.access_token,
    refresh_token: json.refresh_token,
    expires_at: Date.now() + (json.expires_in ?? 3600) * 1000,
  };
  await tokens.setValue(saved);
  return saved;
}

export async function login(): Promise<void> {
  const verifier = randomString(64);
  const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  const state = randomString(16);

  const url = new URL(`${KW_WEB}/oauth/authorize`);
  url.search = new URLSearchParams({
    response_type: 'code',
    client_id: KW_CLIENT_ID,
    redirect_uri: redirectUri(),
    scope: SCOPES.join(' '),
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  }).toString();

  const back = await browser.identity.launchWebAuthFlow({ url: url.toString(), interactive: true });
  const params = new URL(back ?? '').searchParams;
  if (params.get('state') !== state || !params.get('code')) throw new Error(params.get('error') ?? 'denied');

  await tokenRequest({
    grant_type: 'authorization_code',
    code: params.get('code')!,
    redirect_uri: redirectUri(),
    code_verifier: verifier,
  });
}

let refreshing: Promise<Tokens | null> | null = null;

/** Token válido (lo renueva si caduca en menos de un minuto) o null sin sesión */
export async function accessToken(force = false): Promise<string | null> {
  const current = await tokens.getValue();
  if (!current) return null;
  if (!force && current.expires_at - Date.now() > 60_000) return current.access_token;

  refreshing ??= tokenRequest({ grant_type: 'refresh_token', refresh_token: current.refresh_token })
    .catch(async (e) => {
      // Refresh caducado o revocado: la sesión se cierra. Un fallo de red no.
      if (e instanceof Error && e.message.startsWith('oauth 4')) await tokens.setValue(null);
      return null;
    })
    .finally(() => (refreshing = null));
  return (await refreshing)?.access_token ?? null;
}

export async function logout(): Promise<void> {
  const current = await tokens.getValue();
  await tokens.setValue(null);
  if (!current) return;
  // RFC 7009: revocar el refresh revoca también sus access tokens
  fetch(`${KW_API}/oauth/revoke`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: KW_CLIENT_ID, token: current.refresh_token, token_type_hint: 'refresh_token' }),
  }).catch(() => {});
}
