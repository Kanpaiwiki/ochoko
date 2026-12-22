<template>
  <div class="row">
    <a :href="entry.media.url" target="_blank"><MediaCover :media="entry.media" /></a>
    <div class="body">
      <a class="title" :href="entry.media.url" target="_blank" :title="title">{{ title }}</a>
      <div class="meta">
        <span>{{ entry.progress }}{{ total ? ` / ${total}` : '' }}</span>
        <span v-if="behind > 0" class="chip">{{ t('behind', behind) }}</span>
        <span v-if="next">{{ t('nextEpisode', [next.episode, fromNow(next.airing_at)]) }}</span>
      </div>
      <div v-if="asking" class="score">
        <span class="small">{{ t('completed') }}</span>
        <div class="score-line">
          <input v-model.number="score" type="range" min="1" max="100" />
          <strong>{{ score }}</strong>
          <button class="btn sm" :disabled="busy" @click="saveScore">{{ t('save') }}</button>
          <button class="small muted" @click="asking = false">{{ t('skip') }}</button>
        </div>
      </div>
    </div>
    <button v-if="!finished" class="btn sm" :title="t('plusOneTitle')" :disabled="busy" @click="add">{{ t('plusOne') }}</button>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { api, plusOne } from '@/utils/api';
import { t } from '@/utils/config';
import { fromNow, isFinished, mediaTitle, mediaTotal } from '@/utils/media';
import type { Airing, ListEntry } from '@/utils/types';
import MediaCover from './MediaCover.vue';

const props = defineProps<{ entry: ListEntry; next?: Airing }>();
const emit = defineEmits<{ change: [ListEntry] }>();

const busy = ref(false);
const asking = ref(false);
const score = ref(70);

const title = computed(() => mediaTitle(props.entry.media));
const total = computed(() => mediaTotal(props.entry.media));
const finished = computed(() => isFinished(props.entry));
// Emitidos según el calendario (el próximo es N → hay N−1 fuera) menos lo visto
const behind = computed(() => (props.next ? props.next.episode - 1 - props.entry.progress : 0));

async function add() {
  busy.value = true;
  try {
    const updated = await plusOne(props.entry);
    emit('change', updated);
    // Al llegar al total la API la completa sola: se pide la nota
    if (isFinished(updated) && updated.score === null) asking.value = true;
  } finally {
    busy.value = false;
  }
}

async function saveScore() {
  busy.value = true;
  try {
    emit('change', await api.patch(props.entry.media.id, { score: score.value }));
    asking.value = false;
  } finally {
    busy.value = false;
  }
}
</script>

<style scoped>
.score { display: flex; flex-direction: column; gap: 2px; margin-top: 4px; }
.score-line { display: flex; gap: 6px; align-items: center; }
.score-line input { flex: 1; min-width: 0; accent-color: var(--sakura); }
</style>
