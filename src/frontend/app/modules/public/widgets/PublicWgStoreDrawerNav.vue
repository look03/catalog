<template>
  <nav class="store-drawer-nav" :aria-label="$t('catalogNav.catalog')">
    <template v-for="root in tree" :key="root.id">
      <PublicLink :to="root.path" class="store-drawer-nav__root" @click="emit('close')">
        {{ root.title }}
      </PublicLink>
      <template v-for="child in root.children" :key="child.id">
        <PublicLink :to="child.path" class="store-drawer-nav__child" @click="emit('close')">
          {{ child.title }}
        </PublicLink>
        <PublicLink
          v-for="grand in child.children"
          :key="grand.id"
          :to="grand.path"
          class="store-drawer-nav__grand"
          @click="emit('close')"
        >
          {{ grand.title }}
        </PublicLink>
      </template>
    </template>
  </nav>
</template>

<script setup lang="ts">
import type { CatalogNavSectionTree } from '../types';

defineOptions({ name: 'PublicWgStoreDrawerNav' });

defineProps<{
  tree: CatalogNavSectionTree[];
}>();

const emit = defineEmits<{
  close: [];
}>();
</script>

<style scoped lang="scss">
.store-drawer-nav {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.store-drawer-nav__root {
  font-size: 18px;
}

.store-drawer-nav__child,
.store-drawer-nav__grand {
  font-size: 14px;
}

.store-drawer-nav__child {
  padding-left: 12px;
  font-weight: 700;
}

.store-drawer-nav__grand {
  padding-left: 24px;
  color: $store-muted;
}
</style>
