import { accessToken } from './auth';
import { KW_API, KW_CLIENT_ID } from './config';
import type { Airing, KwNotification, ListEntry, ListStatus, Me, Media, Page } from './types';

export class ApiError extends Error {
  constructor(public status: number, public code: string) {
    super(code);
  }
}

async function request<T>(path: string, init: RequestInit = {}, retried = false): Promise<T> {
  const token = await accessToken(retried);
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Accept-Language': browser.i18n.getUILanguage(),
    ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : KW_CLIENT_ID ? { 'X-Client-Id': KW_CLIENT_ID } : {}),
  };
  const res = await fetch(`${KW_API}/api/public/v1${path}`, { ...init, headers });

  // Token rechazado: se renueva una vez y se reintenta
  if (res.status === 401 && token && !retried) return request<T>(path, init, true);
  if (res.status === 204) return undefined as T;
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(res.status, body?.error?.code ?? 'http_error');
  }
  return res.json();
}

const send = (method: string, body?: unknown): RequestInit => ({ method, body: body === undefined ? undefined : JSON.stringify(body) });

export const api = {
  me: () => request<{ data: Me }>('/me').then((r) => r.data),

  /** En curso (viendo y repitiendo), lo último tocado primero */
  async inProgress(): Promise<ListEntry[]> {
    const pages = await Promise.all(
      (['WATCHING', 'REPEATING'] as const).map((s) => request<Page<ListEntry>>(`/me/list?status=${s}&limit=100`)),
    );
    return pages.flatMap((p) => p.data).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  },

  entry: (mediaId: number) =>
    request<{ data: ListEntry }>(`/me/list/${mediaId}`).then(
      (r) => r.data,
      (e) => (e instanceof ApiError && e.code === 'not_in_list' ? null : Promise.reject(e)),
    ),

  patch: (mediaId: number, changes: Partial<Pick<ListEntry, 'progress' | 'score' | 'status'>>) =>
    request<{ data: ListEntry }>(`/me/list/${mediaId}`, send('PATCH', changes)).then((r) => r.data),

  add: (mediaId: number, status: ListStatus) =>
    request<{ data: ListEntry }>(`/me/list/${mediaId}`, send('PUT', { status })).then((r) => r.data),

  /** Próximos episodios de la lista, dos semanas vista */
  schedule: () => {
    const from = new Date().toISOString();
    const to = new Date(Date.now() + 14 * 864e5).toISOString();
    const q = new URLSearchParams({ from, to, limit: '100' });
    return request<Page<Airing>>(`/me/schedule?${q}`).then((r) => r.data);
  },

  notifications: (unread?: boolean) =>
    request<Page<KwNotification>>(`/me/notifications?limit=30${unread ? '&unread=true' : ''}`).then((r) => r.data),
  unreadCount: () => request<{ data: { unread_count: number } }>('/me/notifications/unread-count').then((r) => r.data.unread_count),
  markRead: (id: string) => request<void>(`/me/notifications/${id}/read`, send('POST')),
  markAllRead: () => request<void>('/me/notifications/read-all', send('POST')),

  search: (q: string) => request<Page<Media>>(`/media?search=${encodeURIComponent(q)}&limit=6`).then((r) => r.data),

  lookup: (site: 'anilist' | 'mal', id: number, type: 'ANIME' | 'MANGA') =>
    request<{ data: { media: Media }[] }>(
      site === 'anilist' ? `/media/lookup?anilist_id=${id}` : `/media/lookup?mal_id=${id}&type=${type}`,
    ).then((r) => r.data[0]?.media ?? null),
};

/** +1, sin pasarse del total si se conoce */
export function plusOne(entry: ListEntry) {
  const total = entry.media.type === 'MANGA' ? entry.media.chapters : entry.media.episodes;
  const next = total ? Math.min(total, entry.progress + 1) : entry.progress + 1;
  return api.patch(entry.media.id, { progress: next });
}
