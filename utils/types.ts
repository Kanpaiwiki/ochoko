export type ListStatus = 'WATCHING' | 'COMPLETED' | 'PLANNING' | 'DROPPED' | 'PAUSED' | 'REPEATING';

export interface Media {
  id: number;
  type: 'ANIME' | 'MANGA' | 'SERIE' | 'MOVIE';
  format: string | null;
  status: string | null;
  title: { romaji: string | null; english: string | null; native: string | null; spanish: string | null };
  episodes: number | null;
  chapters: number | null;
  cover: { medium?: string; large?: string } | null;
  color: string | null;
  url: string;
}

export interface ListEntry {
  media: Media;
  status: ListStatus;
  score: number | null;
  progress: number;
  updated_at: string;
}

export interface Airing {
  id: number;
  episode: number;
  airing_at: string;
  has_aired: boolean;
  media: Media;
}

export interface KwNotification {
  id: string;
  kind: string;
  message: string;
  url: string | null;
  image: string | null;
  actor: { id: number; username: string; name?: string; avatar: string | null } | null;
  /** Piezas de la frase (para montarla en el idioma del navegador) */
  details?: {
    title: string | null;
    episode: number | null;
    thread_title: string | null;
    entity_title: string | null;
    action: string | null;
    vote: string | null;
    context: string | null;
    premiere: { year: number; month: number | null; day: number | null; season: string | null } | null;
    badge: { name: string; level: number | null; max_level: number } | null;
    year: number | null;
  };
  media_id: number | null;
  read: boolean;
  created_at: string;
}

export interface Me {
  id: number;
  username: string;
  avatar: { medium?: string; large?: string } | null;
  url: string;
}

export interface Page<T> {
  data: T[];
  meta: { next_cursor: string | null; has_more: boolean };
}
