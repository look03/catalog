<template>
  <nav class="breadcrumbs" :aria-label="$t('catalogNav.breadcrumbs')">
    <template v-for="(crumb, index) in items" :key="crumb.path + crumb.title">
      <span v-if="index" class="breadcrumbs__sep" aria-hidden="true">
        <PublicSvgIcon name="breadcrumb-separator" :width="3" :height="6" />
      </span>
      <PublicLink
        v-if="index < items.length - 1"
        :to="crumb.path"
        class="breadcrumbs__link"
      >
        {{ crumb.title }}
      </PublicLink>
      <span v-else class="breadcrumbs__current">{{ crumb.title }}</span>
    </template>
  </nav>
</template>

<script setup lang="ts">
import type { CatalogBreadcrumb } from '../types';

defineOptions({ name: 'PublicWgBreadcrumbs' });

defineProps<{
  items: CatalogBreadcrumb[];
}>();
</script>

<style scoped lang="scss">
.breadcrumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-height: 16px;
}

.breadcrumbs__link,
.breadcrumbs__current {
  font-size: 13px;
  line-height: 16px;
}

.breadcrumbs__link {
  color: $store-muted;
}

.breadcrumbs__current {
  color: $store-ink;
  font-weight: 700;
}

.breadcrumbs__sep {
  display: inline-flex;
  width: 3px;
  height: 6px;
  color: $store-muted;
}
</style>
