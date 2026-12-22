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
