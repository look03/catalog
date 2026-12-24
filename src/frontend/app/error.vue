<template>
  <div class="storefront public-layout">
    <PublicWgStoreHeader />
    <main class="public-layout__main">
      <PublicWgStoreError :status="status" />
    </main>
    <PublicWgStoreFooter />
  </div>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app';
import { restoreSession } from '~/modules/auth/api';
import { StatusCodes } from 'http-status-codes';

const props = defineProps<{
  error: NuxtError;
}>();

const status = computed(() =>
  Number(props.error?.status || props.error?.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
);

await restoreSession();
</script>

<style scoped lang="scss">
.public-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: $store-bg;
}

.public-layout__main {
  display: flex;
  flex-direction: column;
  flex: 1;
  width: 100%;
}
</style>
