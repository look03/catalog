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

.product-card__title {
  font-size: 16px;
  line-height: 1.2;
}

@media (max-width: 959px) {
  .product-card__photo {
    aspect-ratio: 173 / 216;
  }

  .product-card__title {
    font-size: 14px;
  }
}
</style>
