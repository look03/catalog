<template>
  <div class="storefront public-layout">
    <PublicWgStoreHeader />
    <main class="public-layout__main">
      <slot />
    </main>
    <PublicWgStoreFooter />
  </div>
</template>

<script setup lang="ts">
import { restoreSession } from '~/modules/auth/api';

defineOptions({ name: 'PublicLayout' });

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
