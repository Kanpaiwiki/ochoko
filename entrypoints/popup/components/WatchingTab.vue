<template>
  <div class="scroll">
    <div v-if="state === 'loading'" class="state">…</div>
    <div v-else-if="state === 'error'" class="state">
      {{ t('loadError') }} <button class="btn ghost sm" @click="load">{{ t('retry') }}</button>
    </div>
    <div v-else-if="!entries.length" class="state">{{ t('emptyWatching') }}</div>
    <template v-else>
      <EntryRow v-for="e in entries" :key="e.media.id" :entry="e" :next="next.get(e.media.id)" @change="replace" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { api } from '@/utils/api';
import { t } from '@/utils/config';
import type { Airing, ListEntry } from '@/utils/types';
import EntryRow from './EntryRow.vue';

const entries = ref<ListEntry[]>([]);
const next = ref(new Map<number, Airing>());
const state = ref<'loading' | 'ok' | 'error'>('loading');

async function load() {
  state.value = 'loading';
  try {
    const [list, schedule] = await Promise.all([api.inProgress(), api.schedule().catch(() => [])]);
    const map = new Map<number, Airing>();
    // El primer episodio por emitir de cada obra
    for (const a of schedule) {
      const prev = map.get(a.media.id);
      if (!a.has_aired && (!prev || a.airing_at < prev.airing_at)) map.set(a.media.id, a);
    }
    entries.value = list;
    next.value = map;
    state.value = 'ok';
  } catch {
    state.value = 'error';
  }
}

const replace = (e: ListEntry) => {
  const i = entries.value.findIndex((x) => x.media.id === e.media.id);
  if (i >= 0) entries.value[i] = e;
};

onMounted(load);
</script>
