<template>
  <div class="product-page">
    <div class="product-page__body">
      <PublicWgBreadcrumbs :items="crumbs" />

      <div class="product-page__top">
        <PublicGallery :images="product.images || []" :alt="product.title" />

        <div class="product-page__info">
          <p v-if="brandName" class="product-page__brand">{{ brandName }}</p>
          <h1>{{ product.title }}</h1>
          <PublicPrice :value="product.price" variant="page" />
          <span
            v-if="product.color"
            class="product-page__swatch"
            :style="productColorStyle"
            :aria-label="$t('catalogProduct.color')"
            role="img"
          />
          <p v-if="product.preview_text" class="product-page__lead">{{ product.preview_text }}</p>
          <PublicLink
            v-if="product.parent_section_format"
            :to="product.parent_section_format.path"
            class="product-page__section"
          >
            {{ $t('catalogProduct.section', { name: product.parent_section_format.name }) }}
          </PublicLink>
          <PublicMeta v-if="product.created_at">
            {{ $t('catalogProduct.created', { date: product.created_at }) }}
          </PublicMeta>
          <PublicMeta v-if="product.updated_at">
            {{ $t('catalogProduct.updated', { date: product.updated_at }) }}
          </PublicMeta>
        </div>
      </div>

      <PublicProductSlider
        v-if="related.length"
        :title="$t('catalogProduct.related')"
        :products="related"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CatalogBreadcrumb, CatalogProduct, CatalogProductCard } from '../types';

defineOptions({ name: 'PublicWgCatalogProduct' });

const props = defineProps<{
  product: CatalogProduct;
  crumbs: CatalogBreadcrumb[];
  related: CatalogProductCard[];
}>();

const brandName = computed(() => props.product.brand?.name || '');
const HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;
const productColorStyle = computed(() => ({
  background: HEX_COLOR_PATTERN.test(props.product.color || '') ? props.product.color : undefined
}));
</script>

<style scoped lang="scss">
.product-page__body {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 28px var(--store-pad) 48px;
}

.product-page__brand {
  margin: 0;
  color: $store-muted;
  font-size: 16px;
  line-height: 1.2;
}

.product-page__info h1 {
  margin: 0;
  font-size: 44px;
  font-weight: 400;
  line-height: 1.15;
}

.product-page__top {
  display: grid;
  grid-template-columns: minmax(0, 760px) minmax(280px, 1fr);
  gap: 40px;
}

.product-page__info {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.product-page__swatch {
  width: 16px;
  height: 16px;
  border-radius: 999px;
  border: 1px solid $store-line;
}

.product-page__lead {
  margin: 0;
  color: $store-muted;
  font-size: 16px;
}

.product-page__section {
  color: $store-accent;
  font-size: 14px;
  font-weight: 700;
}

.product-page :deep(.product-slider) {
  padding-left: 0;
  padding-right: 0;
}

@media (max-width: $breakpoint-lg) {
  .product-page__body {
    gap: 14px;
    padding: 16px;
  }

  .product-page__brand {
    font-size: 14px;
  }

  .product-page__info h1 {
    font-size: 32px;
  }

  .product-page__top {
    grid-template-columns: 1fr;
  }
}
</style>
