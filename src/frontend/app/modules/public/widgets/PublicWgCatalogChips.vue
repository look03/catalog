<template>
  <div
    class="catalog-chips"
    :class="{
      'catalog-chips--slider': sliderEnabled,
      'catalog-chips--fade-start': canPrev,
      'catalog-chips--fade-end': canNext
    }"
  >
    <div
      ref="viewport"
      class="catalog-chips__viewport"
      @scroll="updateScrollState"
    >
      <div ref="track" class="catalog-chips__track">
        <span ref="activeChip" class="catalog-chips__item">
          <PublicChip :to="currentPath" active>
            {{ $t('catalogListing.allGoods') }}
          </PublicChip>
        </span>
        <span
          v-for="child in childSections"
          :key="child.id"
          class="catalog-chips__item"
        >
          <PublicChip :to="child.path">
            {{ child.title }}
          </PublicChip>
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useMediaQuery, useResizeObserver } from '@vueuse/core';
import type { CatalogNavSectionTree } from '../types';
import { MOBILE_MEDIA_QUERY } from '~/utils/constants';

defineOptions({ name: 'PublicWgCatalogChips' });

const props = defineProps<{
  currentPath: string;
  childSections: CatalogNavSectionTree[];
}>();

const viewport = ref<HTMLElement | null>(null);
const track = ref<HTMLElement | null>(null);
const activeChip = ref<HTMLElement | null>(null);
const isMobile = useMediaQuery(MOBILE_MEDIA_QUERY);
const overflowing = ref(false);
const canPrev = ref(false);
const canNext = ref(false);

const sliderEnabled = computed(() => isMobile.value && overflowing.value);

const updateScrollState = () => {
  const viewportEl = viewport.value;
  if (!viewportEl) {
    overflowing.value = false;
    canPrev.value = false;
    canNext.value = false;
    return;
  }

  const maxScroll = Math.max(0, viewportEl.scrollWidth - viewportEl.clientWidth);
  overflowing.value = maxScroll > 1;
  canPrev.value = viewportEl.scrollLeft > 1;
  canNext.value = viewportEl.scrollLeft < maxScroll - 1;
};

const revealActiveChip = () => {
  if (!isMobile.value) {
    return;
  }
  activeChip.value?.scrollIntoView({
    inline: 'nearest',
    block: 'nearest'
  });
};

useResizeObserver(viewport, updateScrollState);
useResizeObserver(track, updateScrollState);

watch(
  () => [props.currentPath, props.childSections, isMobile.value] as const,
  async () => {
    await nextTick();
    updateScrollState();
    revealActiveChip();
  }
);

onMounted(() => {
  updateScrollState();
  revealActiveChip();
});
</script>

<style scoped lang="scss">
.catalog-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.catalog-chips__viewport {
  width: 100%;
  min-width: 0;
}

.catalog-chips__track {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.catalog-chips__item {
  display: inline-flex;
}

@media (max-width: $breakpoint-lg) {
  .catalog-chips {
    flex-wrap: nowrap;
  }

  .catalog-chips__viewport {
    flex: 1 1 auto;
    width: auto;
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    scroll-snap-type: x proximity;
  }

  .catalog-chips__viewport::-webkit-scrollbar {
    display: none;
  }

  .catalog-chips__track {
    flex-wrap: nowrap;
    width: max-content;
  }

  .catalog-chips__item {
    flex: 0 0 auto;
    scroll-snap-align: start;
  }

  .catalog-chips--fade-start .catalog-chips__viewport {
    mask-image: linear-gradient(to right, transparent, #000 24px, #000 100%);
  }

  .catalog-chips--fade-end .catalog-chips__viewport {
    mask-image: linear-gradient(to right, #000 0, #000 calc(100% - 24px), transparent);
  }

  .catalog-chips--fade-start.catalog-chips--fade-end .catalog-chips__viewport {
    mask-image: linear-gradient(
      to right,
      transparent,
      #000 24px,
      #000 calc(100% - 24px),
      transparent
    );
  }
}
</style>
