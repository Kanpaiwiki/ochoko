<template>
  <LoginView v-if="session === false" />
  <template v-else-if="session">
    <header class="head">
      <img src="/icon/48.png" alt="" width="22" height="22" />
      <input v-model="query" class="search" type="search" :placeholder="t('searchPlaceholder')" />
      <a v-if="me" :href="me.url" target="_blank" :title="me.username">
        <img class="avatar" :src="me.avatar?.medium" alt="" />
      </a>
    </header>

    <SearchPanel v-if="query.trim().length >= 2" :query="query.trim()" />
    <template v-else>
      <PageMedia />
      <nav class="tabs">
        <button :class="{ on: tab === 'watching' }" @click="tab = 'watching'">{{ t('tabWatching') }}</button>
        <button :class="{ on: tab === 'alerts' }" @click="tab = 'alerts'">
          {{ t('tabNotifications') }}<span v-if="unread" class="chip">{{ unread }}</span>
        </button>
      </nav>
      <WatchingTab v-if="tab === 'watching'" />
      <NotificationsTab v-else @read="refreshUnread" />
    </template>

    <footer class="foot small">
      <label><input v-model="alerts" type="checkbox" /> {{ t('desktopAlerts') }}</label>
      <button class="muted" @click="logout">{{ t('logout') }}</button>
    </footer>
  </template>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { api } from '@/utils/api';
import { logout, tokens } from '@/utils/auth';
import { t } from '@/utils/config';
import { desktopAlerts, pendingSearch } from '@/utils/state';
import type { Me } from '@/utils/types';
import LoginView from './components/LoginView.vue';
import NotificationsTab from './components/NotificationsTab.vue';
import PageMedia from './components/PageMedia.vue';
import SearchPanel from './components/SearchPanel.vue';
import WatchingTab from './components/WatchingTab.vue';

const session = ref<boolean | null>(null);
const me = ref<Me | null>(null);
const tab = ref<'watching' | 'alerts'>('watching');
const unread = ref(0);
const query = ref('');
const alerts = ref(true);

async function refreshUnread() {
  unread.value = await api.unreadCount().catch(() => 0);
  browser.runtime.sendMessage('refresh').catch(() => {});
}

async function start() {
  session.value = !!(await tokens.getValue());
  if (!session.value) return;
  api.me().then((m) => (me.value = m)).catch(() => {});
  refreshUnread();
}

onMounted(async () => {
  alerts.value = await desktopAlerts.getValue();
  const pending = await pendingSearch.getValue();
  if (pending) {
    query.value = pending;
    pendingSearch.setValue(null);
  }
  tokens.watch(start);
  start();
});

watch(alerts, (v) => desktopAlerts.setValue(v));
</script>

<style scoped>
.head { display: flex; align-items: center; gap: 8px; padding: 10px 14px; border-bottom: 1px solid var(--line); }
.search { flex: 1; min-width: 0; padding: 7px 12px; border-radius: 999px; border: 1px solid var(--line); background: var(--bg-2); outline: none; }
.search:focus { border-color: var(--sakura); }
.avatar { width: 30px; height: 30px; border-radius: 50%; object-fit: cover; background: var(--bg-2); }
.tabs { display: flex; border-bottom: 1px solid var(--line); }
.tabs button { flex: 1; padding: 10px; font-weight: 600; color: var(--muted); border-bottom: 2px solid transparent; display: inline-flex; gap: 6px; justify-content: center; align-items: center; }
.tabs button.on { color: var(--sakura); border-color: var(--sakura); }
.foot { display: flex; justify-content: space-between; align-items: center; padding: 8px 14px; border-top: 1px solid var(--line); }
.foot label { display: flex; gap: 6px; align-items: center; }
</style>
