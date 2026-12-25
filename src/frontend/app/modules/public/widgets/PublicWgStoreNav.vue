<template>
  <nav class="store-nav" :aria-label="$t('catalogNav.catalog')">
    <div
      v-for="root in tree"
      :key="root.id"
      class="store-nav__item"
      @mouseenter="emit('hover', root)"
    >
      <PublicLink
        :to="root.path"
        class="store-nav__link"
        :class="{ 'store-nav__link--active': hoveredId === root.id }"
      >
        {{ root.title }}
      </PublicLink>
    </div>
  </nav>
</template>

<script setup lang="ts">
import type { CatalogNavSectionTree } from '../types';

defineOptions({ name: 'PublicWgStoreNav' });

defineProps<{
  tree: CatalogNavSectionTree[];
  hoveredId: number | null;
}>();

const emit = defineEmits<{
  hover: [root: CatalogNavSectionTree];
}>();
</script>

<style scoped lang="scss">
.store-nav {
  display: flex;
  align-items: center;
  gap: 28px;
}

.store-nav__link {
  color: $store-ink;
  font-size: 15px;
}

.store-nav__link:hover,
.store-nav__link--active {
  color: $store-accent;
  font-weight: 700;
}

@media (max-width: $breakpoint-lg) {
  .store-nav {
    display: none;
  }
}
</style>
