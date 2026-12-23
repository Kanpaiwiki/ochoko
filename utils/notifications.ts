import { t, uiLang } from './config';
import type { KwNotification } from './types';

// Frase del aviso en el idioma del navegador, con los textos de la web
// (useNotificationText). La API pública la manda en inglés (`message`) y da
// las piezas en `details`; si no se conoce el tipo, se usa `message`.

const MENTION_PLACES = ['forum_thread', 'forum_comment', 'activity', 'activity_comment'];
const TIERS = ['bronze', 'silver', 'gold', 'sakura'];
const MANUAL = ['announcement', 'maintenance', 'alert', 'info'];

/** «Oro», o null en las de un solo nivel (como badgeLevelLabel de la web) */
function tierLabel(level: number | null, max: number): string | null {
  if (!level || max <= 1) return null;
  const tier = TIERS[Math.min(TIERS.length - 1, TIERS.length - max + level - 1)] ?? 'gold';
  return t(`n_tier_${tier}`);
}

function premiereText(p: NonNullable<NonNullable<KwNotification['details']>['premiere']>): string {
  const month = p.month
    ? new Intl.DateTimeFormat(uiLang(), { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(p.year, p.month - 1, 1)))
    : null;
  if (month && p.day) return t('n_premiere_day', [p.day, month, p.year]);
  if (month) return t('n_premiere_month', [month, p.year]);
  if (p.season) return t('n_premiere_season', [t(`n_season_${p.season}`), p.year]);
  return t('n_premiere_year', p.year);
}

export function notificationText(n: KwNotification): string {
  const d = n.details;
  // Respuestas de antes de `details`: la frase en inglés tal cual
  if (!d) return n.message;

  const actor = n.actor?.name ?? n.actor?.username ?? '';
  const say = (key: string, ...rest: (string | number)[]) => t(`n_${key}`, [actor, ...rest]);
  const sayTitle = (key: string, ...rest: (string | number)[]) => (d.title ? t(`n_${key}`, [d.title, ...rest]) : n.message);

  switch (n.kind) {
    case 'suggestion_approved':
      return d.entity_title
        ? t(d.action === 'CREATE' ? 'n_suggestion_approved_create' : 'n_suggestion_approved_edit', d.entity_title)
        : t('n_suggestion_approved');
    case 'suggestion_rejected':
      return t('n_suggestion_rejected');
    case 'new_follower':
    case 'activity_liked':
    case 'activity_commented':
    case 'subscribed_activity_liked':
    case 'subscribed_activity_commented':
    case 'new_message':
      return say(n.kind);
    case 'review_voted':
      return say(d.vote === 'dislike' ? 'review_disliked' : 'review_liked');
    case 'recommendation_voted':
      return d.title
        ? say(d.vote === 'dislike' ? 'recommendation_disliked' : 'recommendation_liked', d.title)
        : n.message;
    case 'forum_comment_replied':
    case 'forum_thread_commented':
      return say(n.kind, d.thread_title ?? '');
    case 'user_mentioned':
      return say(`mention_${MENTION_PLACES.includes(d.context ?? '') ? d.context : 'default'}`, d.thread_title ?? '');
    case 'media_premiered':
    case 'related_media_added':
    case 'new_trailer':
      return sayTitle(n.kind);
    case 'new_episode':
      return d.episode ? sayTitle('new_episode', d.episode) : n.message;
    case 'premiere_announced':
      return d.premiere ? sayTitle('premiere_announced', premiereText(d.premiere)) : n.message;
    case 'badge_earned': {
      if (!d.badge) return n.message;
      const level = tierLabel(d.badge.level, d.badge.max_level);
      return level ? t('n_badge_earned_level', [d.badge.name, level]) : t('n_badge_earned', d.badge.name);
    }
    case 'wrapped_ready':
      return d.year ? t('n_wrapped_ready', d.year) : n.message;
    default:
      // Avisos manuales: su título tal cual se escribió. Tipos nuevos: inglés
      return MANUAL.includes(n.kind) && d.title ? d.title : n.message;
  }
}
