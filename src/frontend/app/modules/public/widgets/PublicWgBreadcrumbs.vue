<template>
  <nav class="breadcrumbs" :aria-label="$t('catalogNav.breadcrumbs')">
    <div ref="viewport" class="breadcrumbs__viewport">
      <div ref="track" class="breadcrumbs__track">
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
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { useMediaQuery, useResizeObserver } from '@vueuse/core';
import type { CatalogBreadcrumb } from '../types';
import { MOBILE_MEDIA_QUERY } from '~/utils/constants';

defineOptions({ name: 'PublicWgBreadcrumbs' });

const props = defineProps<{
  items: CatalogBreadcrumb[];
}>();

const viewport = ref<HTMLElement | null>(null);
const track = ref<HTMLElement | null>(null);
const isMobile = useMediaQuery(MOBILE_MEDIA_QUERY);

const revealCurrentCrumb = () => {
  if (!isMobile.value) {
    return;
  }
  const current = track.value?.querySelector('.breadcrumbs__current');
  if (current instanceof HTMLElement) {
    current.scrollIntoView({
      inline: 'nearest',
      block: 'nearest'
    });
  }
};

useResizeObserver(viewport, revealCurrentCrumb);
useResizeObserver(track, revealCurrentCrumb);

watch(
  () => [props.items, isMobile.value] as const,
  async () => {
    await nextTick();
    revealCurrentCrumb();
  }
);

onMounted(() => {
  revealCurrentCrumb();
});
</script>

<style scoped lang="scss">
.breadcrumbs {
  min-height: 16px;
}

.breadcrumbs__viewport {
  width: 100%;
  min-width: 0;
}

.breadcrumbs__track {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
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

@media (max-width: $breakpoint-lg) {
  .breadcrumbs__viewport {
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    scroll-snap-type: x proximity;
  }

  .breadcrumbs__viewport::-webkit-scrollbar {
    display: none;
  }

  .breadcrumbs__track {
    flex-wrap: nowrap;
    width: max-content;
  }

  .breadcrumbs__link,
  .breadcrumbs__current,
  .breadcrumbs__sep {
    flex: 0 0 auto;
    white-space: nowrap;
  }

  .breadcrumbs__link,
  .breadcrumbs__current {
    scroll-snap-align: start;
  }
}
</style>
