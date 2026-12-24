<template>
  <p class="public-meta">
    <slot />
  </p>
</template>

<script setup lang="ts">
defineOptions({ name: 'PublicMeta' });
</script>

<style scoped lang="scss">
.public-meta {
  margin: 0;
  color: $store-muted;
  font-size: 12px;
}
</style>
