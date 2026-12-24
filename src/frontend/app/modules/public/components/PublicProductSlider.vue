<template>
  <section class="product-slider">
    <div class="product-slider__head">
      <h2 class="product-slider__title">{{ title }}</h2>
      <div class="product-slider__arrows">
        <button
          type="button"
          class="product-slider__arrow product-slider__arrow--prev"
          :disabled="page === 0"
          :aria-label="$t('catalogSlider.prev')"
          @click="prev"
        >
          <PublicSvgIcon name="chevron-left" :width="6" :height="8" />
        </button>
        <button
          type="button"
          class="product-slider__arrow product-slider__arrow--next"
          :disabled="page >= maxPage"
          :aria-label="$t('catalogSlider.next')"
          @click="next"
        >
          <PublicSvgIcon name="chevron-right" :width="6" :height="8" />
        </button>
      </div>
    </div>

    <div
      ref="viewport"
      class="product-slider__viewport"
      :class="{ 'product-slider__viewport--dragging': dragging }"
      @pointerdown="onPointerDown"
      @click.capture="onClickCapture"
      @dragstart.prevent
    >
      <div
        class="product-slider__track"
        :class="{ 'product-slider__track--dragging': dragging }"
        :style="trackStyle"
      >
        <PublicWgProductCard v-for="product in products" :key="product.id" :product="product" />
      </div>
    </div>

    <div v-if="maxPage > 0" class="product-slider__dots">
      <button
        v-for="index in maxPage + 1"
        :key="index"
        type="button"
        class="product-slider__dot"
        :class="{ 'product-slider__dot--active': page === index - 1 }"
        :aria-label="$t('catalogSlider.page', { index })"
        :aria-current="page === index - 1 ? 'true' : undefined"
        @click="goTo(index - 1)"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import type { CatalogProductCard } from '~/modules/public/types';
import {
  MOBILE_BREAKPOINT_PX,
  SLIDER_GAP_DESKTOP_PX,
  SLIDER_GAP_MOBILE_PX,
  SLIDER_PER_PAGE_DESKTOP,
  SLIDER_PER_PAGE_MOBILE,
  SWIPE_RESISTANCE,
  SWIPE_VIEWPORT_RATIO
} from '~/utils/constants';

defineOptions({ name: 'PublicProductSlider' });

const DRAG_START = 6;
const SWIPE_THRESHOLD = 48;

const props = defineProps<{
  title: string;
  products: CatalogProductCard[];
}>();

const viewport = ref<HTMLElement | null>(null);
const page = ref(0);
const perPage = ref(SLIDER_PER_PAGE_DESKTOP);
const viewportWidth = ref(0);
const dragX = ref(0);
const dragging = ref(false);
const suppressClick = ref(false);

let pointerId: number | null = null;
let startX = 0;
let startY = 0;
let axis: 'x' | 'y' | null = null;

const gap = computed(() =>
  perPage.value === SLIDER_PER_PAGE_MOBILE ? SLIDER_GAP_MOBILE_PX : SLIDER_GAP_DESKTOP_PX
);
const maxPage = computed(() => Math.max(0, Math.ceil(props.products.length / perPage.value) - 1));
const pageStep = computed(() => viewportWidth.value + gap.value);
const offset = computed(() => page.value * pageStep.value);

const trackStyle = computed(() => ({
  transform: `translate3d(${-offset.value + dragX.value}px, 0, 0)`
}));

const updateMetrics = () => {
  perPage.value =
    window.innerWidth < MOBILE_BREAKPOINT_PX ? SLIDER_PER_PAGE_MOBILE : SLIDER_PER_PAGE_DESKTOP;
  viewportWidth.value = viewport.value?.clientWidth || 0;
  if (page.value > maxPage.value) {
    page.value = maxPage.value;
  }
};

const goTo = (nextPage: number) => {
  page.value = Math.min(maxPage.value, Math.max(0, nextPage));
  dragX.value = 0;
};

const prev = () => {
  goTo(page.value - 1);
};

const next = () => {
  goTo(page.value + 1);
};

const onPointerDown = (event: PointerEvent) => {
  if (event.button !== 0 || maxPage.value === 0) {
    return;
  }
  pointerId = event.pointerId;
  startX = event.clientX;
  startY = event.clientY;
  axis = null;
  dragging.value = false;
  suppressClick.value = false;
  dragX.value = 0;
  window.addEventListener('pointermove', onPointerMove, { passive: false });
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
};

const stopPointerTracking = () => {
  window.removeEventListener('pointermove', onPointerMove);
  window.removeEventListener('pointerup', onPointerUp);
  window.removeEventListener('pointercancel', onPointerUp);
};

const onPointerMove = (event: PointerEvent) => {
  if (pointerId !== event.pointerId) {
    return;
  }

  const dx = event.clientX - startX;
  const dy = event.clientY - startY;

  if (!axis) {
    if (Math.abs(dx) < DRAG_START && Math.abs(dy) < DRAG_START) {
      return;
    }
    axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (axis === 'y') {
      return;
    }
  }

  if (axis !== 'x') {
    return;
  }

  event.preventDefault();
  dragging.value = true;

  const atStart = page.value === 0 && dx > 0;
  const atEnd = page.value === maxPage.value && dx < 0;
  dragX.value = atStart || atEnd ? dx * SWIPE_RESISTANCE : dx;
};

const onPointerUp = (event: PointerEvent) => {
  if (pointerId !== event.pointerId) {
    return;
  }

  stopPointerTracking();

  if (dragging.value) {
    suppressClick.value = true;
    const threshold = Math.max(SWIPE_THRESHOLD, viewportWidth.value * SWIPE_VIEWPORT_RATIO);
    if (dragX.value <= -threshold) {
      next();
    } else if (dragX.value >= threshold) {
      prev();
    } else {
      dragX.value = 0;
    }
  }

  pointerId = null;
  axis = null;
  dragging.value = false;
};

const onClickCapture = (event: MouseEvent) => {
  if (!suppressClick.value) {
    return;
  }
  event.preventDefault();
  event.stopPropagation();
  suppressClick.value = false;
};

let resizeObserver: ResizeObserver | null = null;

onMounted(() => {
  updateMetrics();
  window.addEventListener('resize', updateMetrics);
  if (viewport.value) {
    resizeObserver = new ResizeObserver(updateMetrics);
    resizeObserver.observe(viewport.value);
  }
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateMetrics);
  stopPointerTracking();
  resizeObserver?.disconnect();
});

watch(
  () => props.products,
  () => {
    page.value = 0;
    dragX.value = 0;
  }
);
</script>

<style scoped lang="scss">
.product-slider {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 56px var(--store-pad) 24px;
}

.product-slider__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.product-slider__title {
  margin: 0;
  font-size: 36px;
  font-weight: 400;
  line-height: 1.2;
}

.product-slider__arrows {
  display: flex;
  gap: 8px;
}

.product-slider__arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  cursor: pointer;
}

.product-slider__arrow--prev {
  background: $color-white;
  color: $store-ink;
}

.product-slider__arrow--next {
  background: $store-ink;
  color: $color-white;
}

.product-slider__arrow:disabled {
  opacity: 0.35;
  cursor: default;
}

.product-slider__viewport {
  overflow: hidden;
  touch-action: pan-y;
  cursor: grab;
}

.product-slider__viewport--dragging {
  cursor: grabbing;
}

.product-slider__track {
  display: flex;
  gap: 24px;
  transition: transform 0.4s ease;
  will-change: transform;
}

.product-slider__track--dragging {
  transition: none;
}

.product-slider__track :deep(.product-card) {
  flex: 0 0 calc((100% - 72px) / 4);
  min-width: 0;
}

.product-slider__track :deep(img) {
  -webkit-user-drag: none;
  user-select: none;
}

.product-slider__dots {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.product-slider__dot {
  width: 8px;
  height: 8px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: $store-dot;
  cursor: pointer;
}

.product-slider__dot--active {
  width: 18px;
  background: $store-ink;
}

@media (prefers-reduced-motion: reduce) {
  .product-slider__track {
    transition: none;
  }
}

@media (max-width: 959px) {
  .product-slider {
    gap: 16px;
    padding: 24px var(--store-pad);
  }

  .product-slider__title {
    font-size: 28px;
  }

  .product-slider__track {
    gap: 12px;
  }

  .product-slider__track :deep(.product-card) {
    flex-basis: calc((100% - 12px) / 2);
  }
}
</style>
