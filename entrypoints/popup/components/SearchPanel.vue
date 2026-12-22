<template>
  <div class="scroll">
    <div v-if="loading && !results.length" class="state">…</div>
    <div v-else-if="!results.length" class="state">—</div>
    <div v-for="m in results" :key="m.id" class="row">
      <a :href="m.url" target="_blank"><MediaCover :media="m" /></a>
      <div class="body">
        <a class="title" :href="m.url" target="_blank">{{ mediaTitle(m) }}</a>
        <div class="meta">
          <span>{{ m.format ?? m.type }}</span>
          <span v-if="added.has(m.id)" class="chip">{{ t(`status_${added.get(m.id)}`) }}</span>
        </div>
      </div>
      <button v-if="!added.has(m.id)" class="btn ghost sm" :title="t('addPlanning')" @click="plan(m.id)">+</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { api } from '@/utils/api';
import { t } from '@/utils/config';
import { mediaTitle } from '@/utils/media';
import type { Media } from '@/utils/types';
import MediaCover from './MediaCover.vue';

const props = defineProps<{ query: string }>();
const results = ref<Media[]>([]);
const loading = ref(false);
const added = ref(new Map<number, string>());
let timer: ReturnType<typeof setTimeout> | undefined;
let seq = 0;

watch(
  () => props.query,
  (q) => {
    clearTimeout(timer);
    loading.value = true;
    timer = setTimeout(async () => {
      const mine = ++seq;
      const found = await api.search(q).catch(() => []);
      // Solo la última búsqueda pinta resultados
      if (mine !== seq) return;
      results.value = found;
      loading.value = false;
    }, 250);
  },
  { immediate: true },
);

async function plan(id: number) {
  // PUT reemplaza la entrada: si ya estaba en la lista, se deja como está
  const entry = (await api.entry(id).catch(() => null)) ?? (await api.add(id, 'PLANNING'));
  added.value = new Map(added.value).set(id, entry.status);
}
</script>
