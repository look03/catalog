<template>
  <div class="product-gallery">
    <div
      ref="viewport"
      class="product-gallery__viewport"
      :class="{ 'product-gallery__viewport--dragging': dragging }"
      @pointerdown="onPointerDown"
      @dragstart.prevent
    >
      <div
        class="product-gallery__track"
        :class="{ 'product-gallery__track--dragging': dragging }"
        :style="trackStyle"
      >
        <div
          v-for="(image, index) in images"
          :key="image"
          class="product-gallery__slide"
          :class="{ 'product-gallery__slide--active': index === current }"
        >
          <img :src="mediaUrl(image)" :alt="`${alt} ${index + 1}`" />
        </div>
      </div>
    </div>

    <div v-if="images.length > 1" class="product-gallery__dots">
      <button
        v-for="(image, index) in images"
        :key="image"
        type="button"
        class="product-gallery__dot"
        :class="{ 'product-gallery__dot--active': index === current }"
        :aria-label="$t('catalogGallery.photo', { index: index + 1 })"
        :aria-current="index === current ? 'true' : undefined"
        @click="goTo(index)"
      />
    </div>

    <div class="product-gallery__thumbs">
      <button
        v-for="(image, index) in images"
        :key="image"
        type="button"
        class="product-gallery__thumb"
        :class="{ 'product-gallery__thumb--active': index === current }"
        @click="goTo(index)"
      >
        <img :src="mediaUrl(image)" :alt="alt" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mediaUrl } from '~/modules/public/utils/format';
import { MOBILE_BREAKPOINT_PX, SWIPE_RESISTANCE, SWIPE_VIEWPORT_RATIO } from '~/utils/constants';

defineOptions({ name: 'PublicGallery' });

const DRAG_START = 6;
const SWIPE_THRESHOLD = 48;

const props = defineProps<{
  images: string[];
  alt: string;
}>();

const viewport = ref<HTMLElement | null>(null);
const current = ref(0);
const dragY = ref(0);
const dragging = ref(false);
const slideHeight = ref(0);
const isMobile = ref(import.meta.client ? window.innerWidth < MOBILE_BREAKPOINT_PX : false);

let pointerId: number | null = null;
let startX = 0;
let startY = 0;
let axis: 'x' | 'y' | null = null;

const trackStyle = computed(() => {
  if (!isMobile.value) {
    return undefined;
  }
  return {
    transform: `translate3d(0, ${-current.value * slideHeight.value + dragY.value}px, 0)`
  };
});

const updateMetrics = () => {
  isMobile.value = window.innerWidth < MOBILE_BREAKPOINT_PX;
  slideHeight.value = viewport.value?.clientHeight || 0;
};

const goTo = (index: number) => {
  current.value = Math.min(props.images.length - 1, Math.max(0, index));
  dragY.value = 0;
};

const onPointerDown = (event: PointerEvent) => {
  if (!isMobile.value || props.images.length < 2) {
    return;
  }
  if (event.pointerType === 'mouse' && event.button !== 0) {
    return;
  }
  pointerId = event.pointerId;
  startX = event.clientX;
  startY = event.clientY;
  axis = null;
  dragging.value = false;
  dragY.value = 0;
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
    axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x';
    if (axis === 'x') {
      return;
    }
  }

  if (axis !== 'y') {
    return;
  }

  event.preventDefault();
  dragging.value = true;

  const atStart = current.value === 0 && dy > 0;
  const atEnd = current.value === props.images.length - 1 && dy < 0;
  dragY.value = atStart || atEnd ? dy * SWIPE_RESISTANCE : dy;
};

const onPointerUp = (event: PointerEvent) => {
  if (pointerId !== event.pointerId) {
    return;
  }

  stopPointerTracking();

  if (dragging.value) {
    const threshold = Math.max(SWIPE_THRESHOLD, slideHeight.value * SWIPE_VIEWPORT_RATIO);
    if (dragY.value <= -threshold) {
      goTo(current.value + 1);
    } else if (dragY.value >= threshold) {
      goTo(current.value - 1);
    } else {
      dragY.value = 0;
    }
  }

  pointerId = null;
  axis = null;
  dragging.value = false;
};

watch(
  () => props.images,
  () => {
    current.value = 0;
    dragY.value = 0;
  }
);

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
  resizeObserver?.disconnect();
  stopPointerTracking();
});
</script>

<style scoped lang="scss">
.product-gallery {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.product-gallery__viewport {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 570px;
  background: $color-white;
}

.product-gallery__track {
  width: 100%;
}

.product-gallery__slide {
  display: none;
}

.product-gallery__slide--active {
  display: block;
}

.product-gallery__slide img {
  display: block;
  width: 100%;
  height: 570px;
  object-fit: contain;
}

.product-gallery__thumbs {
  display: flex;
  gap: 12px;
}

.product-gallery__thumb {
  width: 120px;
  height: 90px;
  padding: 0;
  border: 1px solid transparent;
  background: $color-white;
  cursor: pointer;
}

.product-gallery__thumb--active {
  border-color: $store-ink;
}

.product-gallery__thumb img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.product-gallery__dots {
  display: none;
}

@media (max-width: 959px) {
  .product-gallery__viewport {
    display: block;
    min-height: 268px;
    height: 268px;
    overflow: hidden;
    touch-action: pan-x;
    cursor: grab;
  }

  .product-gallery__viewport--dragging {
    cursor: grabbing;
  }

  .product-gallery__track {
    transition: transform 0.35s ease;
    will-change: transform;
  }

  .product-gallery__track--dragging {
    transition: none;
  }

  .product-gallery__slide {
    display: block;
  }

  .product-gallery__slide img {
    height: 268px;
    -webkit-user-drag: none;
    user-select: none;
  }

  .product-gallery__thumbs {
    display: none;
  }

  .product-gallery__dots {
    display: flex;
    gap: 8px;
  }

  .product-gallery__dot {
    width: 8px;
    height: 8px;
    padding: 0;
    border: 0;
    border-radius: 999px;
    background: $store-dot;
    cursor: pointer;
  }

  .product-gallery__dot--active {
    width: 18px;
    background: $store-ink;
  }
}

@media (prefers-reduced-motion: reduce) {
  .product-gallery__track {
    transition: none;
  }
}
</style>
