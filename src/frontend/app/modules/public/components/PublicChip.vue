<template>
  <PublicLink
    :to="to"
    class="public-chip"
    :class="{ 'public-chip--active': active }"
    :aria-current="active ? 'page' : undefined"
  >
    <slot />
  </PublicLink>
</template>

<script setup lang="ts">
defineOptions({ name: 'PublicChip' });

withDefaults(
  defineProps<{
    to: string;
    active?: boolean;
  }>(),
  {
    active: false
  }
);
</script>

<style scoped lang="scss">
.public-chip {
  display: inline-flex;
  align-items: center;
  height: 32px;
  padding: 8px 14px;
  border: 1px solid $store-line;
  background: $color-white;
  color: $store-ink;
  font-size: 13px;
  font-weight: 700;
}

.public-chip--active {
  border-color: $store-ink;
  background: $store-ink;
  color: $color-white;
}
</style>
