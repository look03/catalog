<template>
  <div
    v-if="root.children.length"
    class="store-mega"
    @mouseleave="emit('close')"
  >
    <div v-for="child in root.children" :key="child.id" class="store-mega__col">
      <PublicLink :to="child.path" class="store-mega__parent" @click="emit('close')">
        {{ child.title }}
      </PublicLink>
      <PublicLink
        v-for="grand in child.children"
        :key="grand.id"
        :to="grand.path"
        class="store-mega__child"
        @click="emit('close')"
      >
        {{ grand.title }}
      </PublicLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CatalogNavSectionTree } from '../types';

defineOptions({ name: 'PublicWgStoreMega' });

defineProps<{
  root: CatalogNavSectionTree;
}>();

const emit = defineEmits<{
  close: [];
}>();
</script>

<style scoped lang="scss">
.store-mega {
  position: absolute;
  top: 80px;
  left: 0;
  right: 0;
  z-index: 41;
  display: flex;
  gap: 64px;
  padding: 28px var(--store-pad);
  background: $color-white;
  border-bottom: 1px solid $store-line;
  box-shadow: 0 16px 32px $store-shadow;
}

.store-mega__col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.store-mega__parent {
  font-size: 14px;
  font-weight: 700;
}

.store-mega__child {
  color: $store-muted;
  font-size: 14px;
}

@media (max-width: $breakpoint-lg) {
  .store-mega {
    display: none;
  }
}
</style>
