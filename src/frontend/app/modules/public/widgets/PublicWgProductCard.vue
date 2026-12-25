<template>
  <PublicLink :to="product.path" class="product-card">
    <span class="product-card__photo">
      <img
        v-if="primary"
        class="product-card__img product-card__img--primary"
        :src="mediaUrl(primary)"
        :alt="product.title"
      />
      <img
        v-if="hover"
        class="product-card__img product-card__img--hover"
        :src="mediaUrl(hover)"
        :alt="product.title"
      />
    </span>
    <span class="product-card__meta">
      <span v-if="brandName || product.color" class="product-card__attrs">
        <span v-if="brandName" class="product-card__brand">{{ brandName }}</span>
        <span
          v-if="product.color"
          class="product-card__swatch"
          :style="productColorStyle"
          :aria-label="$t('catalogProduct.color')"
          role="img"
        />
      </span>
      <span class="product-card__title">{{ product.title }}</span>
      <PublicPrice :value="product.price" />
    </span>
  </PublicLink>
</template>

<script setup lang="ts">
import type { CatalogProductCard } from '../types';
import { mediaUrl } from '../utils/format';

defineOptions({ name: 'PublicWgProductCard' });

const props = defineProps<{
  product: CatalogProductCard;
}>();

const primary = computed(() => props.product.images?.[0] || '');
const hover = computed(() => props.product.images?.[1] || '');
const brandName = computed(() => props.product.brand?.name || '');
const HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;
const productColorStyle = computed(() => ({
  background: HEX_COLOR_PATTERN.test(props.product.color || '') ? props.product.color : undefined
}));
</script>

<style scoped lang="scss">
.product-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  background: $store-surface;
  color: $store-ink;
}

.product-card__photo {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 318 / 390;
  background: $color-white;
  overflow: hidden;
}

.product-card__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: $color-white;
}

.product-card__img--hover {
  opacity: 0;
}

@media (hover: hover) {
  .product-card:hover .product-card__img--hover {
    opacity: 1;
  }

  .product-card:hover .product-card__img--primary {
    opacity: 0;
  }
}

.product-card__meta {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 12px 14px;
}

.product-card__attrs {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 16px;
}

.product-card__brand {
  color: $store-muted;
  font-size: 13px;
  line-height: 1.2;
}

.product-card__swatch {
  flex: 0 0 auto;
  width: 16px;
  height: 16px;
  margin-left: auto;
  border-radius: 999px;
  border: 1px solid $store-line;
}

.product-card__title {
  font-size: 16px;
  line-height: 1.2;
}

@media (max-width: $breakpoint-lg) {
  .product-card__photo {
    aspect-ratio: 173 / 216;
  }

  .product-card__title {
    font-size: 14px;
  }

  .product-card__brand {
    font-size: 12px;
  }
}
</style>
