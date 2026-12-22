import { storage } from '#imports';
import { api, plusOne } from '@/utils/api';
import { tokens } from '@/utils/auth';
import { KW_WEB, POLL_MINUTES, t } from '@/utils/config';
import { mediaTitle } from '@/utils/media';
import { notificationText } from '@/utils/notifications';
import { desktopAlerts, pendingSearch, seenNotifications } from '@/utils/state';
import type { KwNotification } from '@/utils/types';

const SAKURA = '#d75c77';
// Avisos de escritorio abiertos: «kw:<uuid>» → datos para el clic. En
// sesión: el service worker se duerme y un Map en memoria se perdería.
const shown = storage.defineItem<Record<string, Pick<KwNotification, 'id' | 'url' | 'media_id'>>>('session:shown', { fallback: {} });
const takeShown = async (id: string) => {
  const all = await shown.getValue();
  const n = all[id];
  delete all[id];
  await shown.setValue(all);
  browser.notifications.clear(id);
  return n;
};

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(() => {
    browser.contextMenus.removeAll().then(() =>
      browser.contextMenus.create({ id: 'kw-search', title: t('searchMenu'), contexts: ['selection'] }),
    );
  });

  browser.alarms.create('poll', { periodInMinutes: POLL_MINUTES, delayInMinutes: 0.1 });
  browser.alarms.onAlarm.addListener((a) => a.name === 'poll' && poll());
  browser.action.setBadgeBackgroundColor({ color: SAKURA });

  // Al entrar o salir de la sesión, y cuando la ventana toca algo (marcar leídas)
  tokens.watch(() => poll());
  browser.runtime.onMessage.addListener((msg) => {
    if (msg === 'refresh') poll();
  });

  // ─── Notificaciones de escritorio ───
  browser.notifications.onClicked.addListener(async (id) => {
    const n = await takeShown(id);
    if (!n) return;
    if (n.url) browser.tabs.create({ url: n.url });
    await api.markRead(n.id).catch(() => {});
    poll();
  });

  // Botón «+1» de los avisos de episodio nuevo (Chrome; Firefox no tiene botones)
  browser.notifications.onButtonClicked?.addListener(async (id) => {
    const n = await takeShown(id);
    if (!n?.media_id) return;
    const entry = await api.entry(n.media_id).catch(() => null);
    if (entry) await plusOne(entry).catch(() => {});
    await api.markRead(n.id).catch(() => {});
    poll();
  });

  // ─── Omnibox: «kw frieren» ───
  let timer: ReturnType<typeof setTimeout> | undefined;
  const xml = (s: string) => (import.meta.env.FIREFOX ? s : s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`));
  browser.omnibox.setDefaultSuggestion({ description: t('omniboxDefault') });
  browser.omnibox.onInputChanged.addListener((text, suggest) => {
    clearTimeout(timer);
    if (text.trim().length < 2) return;
    timer = setTimeout(async () => {
      const results = await api.search(text.trim()).catch(() => []);
      suggest(results.map((m) => ({ content: m.url, description: xml(`${mediaTitle(m)} · ${m.format ?? m.type}`) })));
    }, 250);
  });
  browser.omnibox.onInputEntered.addListener(async (text, disposition) => {
    let url = text;
    if (!/^https?:\/\//.test(text)) url = (await api.search(text).catch(() => []))[0]?.url ?? KW_WEB;
    if (disposition === 'currentTab') browser.tabs.update({ url });
    else browser.tabs.create({ url, active: disposition === 'newForegroundTab' });
  });

  // ─── Menú contextual: la búsqueda se abre en la ventana ───
  browser.contextMenus.onClicked.addListener(async (info) => {
    if (info.menuItemId !== 'kw-search' || !info.selectionText) return;
    await pendingSearch.setValue(info.selectionText.trim().slice(0, 100));
    try {
      await browser.action.openPopup();
    } catch {
      const first = (await api.search(info.selectionText).catch(() => []))[0];
      browser.tabs.create({ url: first?.url ?? KW_WEB });
    }
  });
});

let polling = false;

async function poll() {
  if (polling) return;
  polling = true;
  try {
    if (!(await tokens.getValue())) {
      await browser.action.setBadgeText({ text: '' });
      await seenNotifications.setValue(null);
      return;
    }
    const count = await api.unreadCount();
    await browser.action.setBadgeText({ text: count ? (count > 99 ? '99+' : String(count)) : '' });
    if (count) await announce();
  } catch {
    // Sin red o sin sesión: se reintenta en la próxima vuelta
  } finally {
    polling = false;
  }
}

/** Avisa en el escritorio de las notificaciones sin leer que no se han avisado aún */
async function announce() {
  const unread = await api.notifications(true);
  const seen = await seenNotifications.getValue();
  const fresh = seen ? unread.filter((n) => !seen.includes(n.id)) : [];
  // Recién iniciada la sesión no se avisa de lo antiguo: solo se siembra
  await seenNotifications.setValue([...unread.map((n) => n.id), ...(seen ?? [])].slice(0, 200));

  if (!fresh.length || !(await desktopAlerts.getValue())) return;
  const open = await shown.getValue();
  for (const n of fresh.slice(0, 3).reverse()) {
    const id = `kw:${n.id}`;
    open[id] = { id: n.id, url: n.url, media_id: n.media_id };
    browser.notifications.create(id, {
      type: 'basic',
      iconUrl: browser.runtime.getURL('/icon/128.png'),
      title: 'KanpaiWiki',
      message: notificationText(n),
      ...(!import.meta.env.FIREFOX && n.kind === 'new_episode' && n.media_id
        ? { buttons: [{ title: `${t('plusOne')} · ${t('plusOneTitle')}` }] }
        : {}),
    });
  }
  await shown.setValue(open);
}
