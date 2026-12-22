import { t, uiLang } from './config';
import type { ListEntry, Media } from './types';

/** Título en el idioma del navegador; si falta, el romaji */
export function mediaTitle(m: Media): string {
  const { romaji, english, spanish, native } = m.title;
  return (uiLang() === 'es' ? spanish : english) || romaji || english || native || `#${m.id}`;
}

/** Total de episodios (o capítulos, en manga) */
export const mediaTotal = (m: Media) => (m.type === 'MANGA' ? m.chapters : m.episodes);

export const isFinished = (e: ListEntry) => {
  const total = mediaTotal(e.media);
  return !!total && e.progress >= total;
};

/** «2 d», «5 h», «12 min»: lo justo para la ventana */
export function shortSpan(ms: number): string {
  const min = Math.max(1, Math.round(Math.abs(ms) / 60000));
  if (min < 60) return `${min} min`;
  const h = Math.round(min / 60);
  if (h < 48) return `${h} h`;
  return `${Math.round(h / 24)} d`;
}

export const fromNow = (iso: string) => {
  const ms = new Date(iso).getTime() - Date.now();
  return t(ms >= 0 ? 'inTime' : 'ago', shortSpan(ms));
};

/** Obra de AniList o MAL en la pestaña: lo que acepta /media/lookup */
export function detectExternal(url?: string): { site: 'anilist' | 'mal'; id: number; type: 'ANIME' | 'MANGA' } | null {
  if (!url) return null;
  const m = url.match(/^https:\/\/(?:www\.)?(anilist\.co|myanimelist\.net)\/(anime|manga)\/(\d+)/);
  if (!m?.[1] || !m[2] || !m[3]) return null;
  return { site: m[1] === 'anilist.co' ? 'anilist' : 'mal', id: Number(m[3]), type: m[2].toUpperCase() as 'ANIME' | 'MANGA' };
}
