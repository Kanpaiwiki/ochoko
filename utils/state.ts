import { storage } from '#imports';

/** Avisos de escritorio activados (se sincroniza entre navegadores) */
export const desktopAlerts = storage.defineItem<boolean>('sync:desktopAlerts', { fallback: true });

/** Ids de notificación ya avisados; null = aún no sembrado tras iniciar sesión */
export const seenNotifications = storage.defineItem<string[] | null>('local:seenNotifications', { fallback: null });

/** Búsqueda pendiente que deja el menú contextual para la ventana */
export const pendingSearch = storage.defineItem<string | null>('session:pendingSearch', { fallback: null });
