<template>
  <section v-if="found !== undefined" class="page">
    <span class="small muted label">{{ t('onThisPage') }}</span>
    <div v-if="found === null" class="small muted pad">{{ t('notInKw') }}</div>
    <div v-else class="row">
      <MediaCover :media="found" />
      <div class="body">
        <a class="title" :href="found.url" target="_blank">{{ mediaTitle(found) }}</a>
        <div class="meta">
          <span v-if="entry">{{ t('inYourList', t(`status_${entry.status}`)) }}</span>
          <template v-else>
            <button class="btn sm" :disabled="busy" @click="add('WATCHING')">{{ t('addWatching') }}</button>
            <button class="btn ghost sm" :disabled="busy" @click="add('PLANNING')">{{ t('addPlanning') }}</button>
          </template>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { api } from '@/utils/api';
import { t } from '@/utils/config';
import { detectExternal, mediaTitle } from '@/utils/media';
import type { ListEntry, ListStatus, Media } from '@/utils/types';
import MediaCover from './MediaCover.vue';

// undefined = la pestaña no es una ficha conocida (no se pinta nada)
const found = ref<Media | null | undefined>(undefined);
const entry = ref<ListEntry | null>(null);
const busy = ref(false);

onMounted(async () => {
  // activeTab: la dirección solo se ve porque el usuario ha abierto la ventana
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  const ext = detectExternal(tab?.url);
  if (!ext) return;
  try {
    const media = await api.lookup(ext.site, ext.id, ext.type);
    if (media) entry.value = await api.entry(media.id).catch(() => null);
    found.value = media;
  } catch {
    // Sin red: se omite el bloque
  }
});

async function add(status: ListStatus) {
  if (!found.value) return;
  busy.value = true;
  try {
    entry.value = await api.add(found.value.id, status);
  } finally {
    busy.value = false;
  }
}
</script>

<style scoped>
.page { border-bottom: 1px solid var(--line); background: var(--bg-2); padding-top: 8px; }
.label { padding: 0 14px; text-transform: uppercase; letter-spacing: 0.04em; font-size: var(--fs-xs); }
.pad { padding: 4px 14px 10px; }
.page .btn.ghost { background: var(--bg); }
</style>
