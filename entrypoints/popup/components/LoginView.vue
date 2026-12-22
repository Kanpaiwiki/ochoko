<template>
  <div class="state login">
    <img src="/icon/128.png" alt="" width="64" height="64" />
    <strong>Ochoko</strong>
    <p>{{ t('loginHint') }}</p>
    <button class="btn" :disabled="busy" @click="go">{{ t('login') }}</button>
    <p v-if="failed" class="small" style="color: var(--sakura)">{{ t('loginFailed') }}</p>
    <!-- En dev: la dirección que hay que registrar en la app OAuth -->
    <code v-if="dev" class="small">{{ redirect }}</code>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { login, redirectUri } from '@/utils/auth';
import { t } from '@/utils/config';

const busy = ref(false);
const failed = ref(false);
const dev = import.meta.env.DEV;
const redirect = redirectUri();

async function go() {
  busy.value = true;
  failed.value = false;
  try {
    await login();
  } catch {
    failed.value = true;
  } finally {
    busy.value = false;
  }
}
</script>

<style scoped>
.login { padding: 32px 24px; color: var(--fg); }
.login p { margin: 0; color: var(--muted); }
code { word-break: break-all; color: var(--muted); }
</style>
