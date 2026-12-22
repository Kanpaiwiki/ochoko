<template>
  <img class="cover" :src="media.cover?.medium" alt="" loading="lazy" :style="{ background: media.color ?? undefined }" />
</template>

<script setup lang="ts">
import type { Media } from '@/utils/types';
defineProps<{ media: Media }>();
</script>
