<template>
  <div class="scroll">
    <div v-if="state === 'loading'" class="state">…</div>
    <div v-else-if="state === 'error'" class="state">
      {{ t('loadError') }} <button class="btn ghost sm" @click="load">{{ t('retry') }}</button>
    </div>
    <div v-else-if="!items.length" class="state">{{ t('emptyNotifications') }}</div>
    <template v-else>
      <div v-if="items.some((n) => !n.read)" class="all">
        <button class="small" style="color: var(--sakura)" @click="readAll">{{ t('markAllRead') }}</button>
      </div>
      <button v-for="n in items" :key="n.id" class="row item" :class="{ unread: !n.read }" @click="open(n)">
        <img v-if="n.image" class="pic" :src="n.image" alt="" loading="lazy" />
        <div class="body">
          <span>{{ notificationText(n) }}</span>
          <span class="small muted">{{ fromNow(n.created_at) }}</span>
        </div>
      </button>
    </template>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { api } from '@/utils/api';
import { KW_WEB, t } from '@/utils/config';
import { fromNow } from '@/utils/media';
import { notificationText } from '@/utils/notifications';
import type { KwNotification } from '@/utils/types';

const emit = defineEmits<{ read: [] }>();
const items = ref<KwNotification[]>([]);
const state = ref<'loading' | 'ok' | 'error'>('loading');

async function load() {
  state.value = 'loading';
  try {
    items.value = await api.notifications();
    state.value = 'ok';
  } catch {
    state.value = 'error';
  }
}

async function open(n: KwNotification) {
  browser.tabs.create({ url: n.url ?? `${KW_WEB}/notifications` });
  if (!n.read) {
    n.read = true;
    await api.markRead(n.id).catch(() => {});
    emit('read');
  }
}

async function readAll() {
  items.value.forEach((n) => (n.read = true));
  await api.markAllRead().catch(() => {});
  emit('read');
}

onMounted(load);
</script>

<style scoped>
.all { display: flex; justify-content: flex-end; padding: 6px 12px 0; }
.item { width: 100%; text-align: left; align-items: flex-start; }
.item:hover { background: var(--bg-2); }
.item.unread { box-shadow: inset 3px 0 var(--sakura); }
.pic { width: 32px; height: 32px; border-radius: 6px; object-fit: cover; flex: none; }
</style>
