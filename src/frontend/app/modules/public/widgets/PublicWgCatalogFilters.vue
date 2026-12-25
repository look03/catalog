<template>
  <aside class="catalog-filters" :class="{ 'catalog-filters--sheet': hideTitle }">
    <h2 v-if="!hideTitle" class="catalog-filters__title">{{ $t('catalogListing.filters') }}</h2>

    <p class="catalog-filters__label">{{ $t('catalogListing.price') }}</p>
    <div class="catalog-filters__price">
      <PublicField
        :model-value="priceFrom"
        :label="$t('catalogListing.from')"
        type="number"
        inputmode="numeric"
        :min="bounds.min"
        :max="bounds.max"
        @update:model-value="onPriceFrom"
      />
      <PublicField
        :model-value="priceTo"
        :label="$t('catalogListing.to')"
        type="number"
        inputmode="numeric"
        :min="bounds.min"
        :max="bounds.max"
        @update:model-value="onPriceTo"
      />
    </div>

    <p class="catalog-filters__label">{{ $t('catalogListing.brand') }}</p>
    <p v-if="!brands.length" class="catalog-filters__empty">{{ $t('catalogListing.noBrands') }}</p>
    <PublicCheckbox
      v-for="brand in brands"
      :key="brand.code"
      :model-value="isChecked(brand.code)"
      :count="brand.count"
      @update:model-value="setBrand(brand.code, $event)"
    >
      {{ brand.name }}
    </PublicCheckbox>

    <div class="catalog-filters__actions">
      <PublicButton
        class="catalog-filters__apply"
        :aria-label="$t('catalogListing.applyCount', { count: resultCount })"
        @click="apply"
      >
        <span>{{ $t('catalogListing.apply') }}</span>
        <span class="catalog-filters__apply-count">{{ resultCount }}</span>
      </PublicButton>
      <PublicButton variant="text" @click="reset">
        {{ $t('catalogListing.reset') }}
      </PublicButton>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { useDebounceFn } from '@vueuse/core';
import type { CatalogFacet, CatalogFacetValue, CatalogFiltersState } from '../types';
import { CATALOG_FILTER_FACET_DEBOUNCE_MS } from '~/utils/constants';

defineOptions({ name: 'PublicWgCatalogFilters' });

const props = defineProps<{
  facets: CatalogFacet[] | null;
  modelValue: CatalogFiltersState;
  resultCount: number;
  hideTitle?: boolean;
}>();

const emit = defineEmits<{
  apply: [value: CatalogFiltersState];
  change: [value: CatalogFiltersState];
}>();

const priceFrom = ref(props.modelValue.priceFrom != null ? String(props.modelValue.priceFrom) : '');
const priceTo = ref(props.modelValue.priceTo != null ? String(props.modelValue.priceTo) : '');
const selected = ref<string[]>([...props.modelValue.brands]);
const priceTouched = ref(
  props.modelValue.priceFrom != null || props.modelValue.priceTo != null
);

const priceFacet = computed(() => props.facets?.find((facet) => facet.key === 'price'));
const bounds = computed(() => {
  const values = (priceFacet.value?.values as number[]) || [];
  return {
    min: Number(values[0] ?? 0),
    max: Number(values[1] ?? 0)
  };
});

const brands = computed(() => {
  const facet = props.facets?.find((item) => item.key === 'brands');
  return ((facet?.values as CatalogFacetValue[]) || []).map((item) => ({
    name: item.name || item.code || '',
    code: item.searchCode || item.code || '',
    count: item.count
  }));
});

const facetFilters = (): CatalogFiltersState => {
  return {
    priceFrom: priceTouched.value && priceFrom.value ? Number(priceFrom.value) : undefined,
    priceTo: priceTouched.value && priceTo.value ? Number(priceTo.value) : undefined,
    brands: [...selected.value]
  };
};

const draftFilters = (): CatalogFiltersState => {
  return {
    priceFrom: priceFrom.value ? Number(priceFrom.value) : undefined,
    priceTo: priceTo.value ? Number(priceTo.value) : undefined,
    brands: [...selected.value]
  };
};

const emitFacetChange = () => {
  emit('change', facetFilters());
};

const emitPriceChange = useDebounceFn(emitFacetChange, CATALOG_FILTER_FACET_DEBOUNCE_MS);

const onPriceFrom = (value: string) => {
  priceFrom.value = value;
  priceTouched.value = true;
  emitPriceChange();
};

const onPriceTo = (value: string) => {
  priceTo.value = value;
  priceTouched.value = true;
  emitPriceChange();
};

const syncPriceBounds = (value: { min: number; max: number }, previous?: { min: number; max: number }) => {
  if (!priceTouched.value && value.min) {
    if (!priceFrom.value || priceFrom.value === String(previous?.min || '')) {
      priceFrom.value = String(value.min);
    }
  }
  if (!priceTouched.value && value.max) {
    if (!priceTo.value || priceTo.value === String(previous?.max || '')) {
      priceTo.value = String(value.max);
    }
  }
};

watch(
  () => props.modelValue,
  (value) => {
    priceTouched.value = value.priceFrom != null || value.priceTo != null;
    priceFrom.value = value.priceFrom != null ? String(value.priceFrom) : String(bounds.value.min || '');
    priceTo.value = value.priceTo != null ? String(value.priceTo) : String(bounds.value.max || '');
    selected.value = [...value.brands];
  },
  { deep: true }
);

watch(
  bounds,
  (value, previous) => {
    syncPriceBounds(value, previous);
  },
  { immediate: true }
);

watch(
  selected,
  () => {
    emitFacetChange();
  },
  { deep: true }
);

const isChecked = (code: string) => {
  return selected.value.includes(code);
};

const setBrand = (code: string, checked: boolean) => {
  selected.value = checked
    ? [...selected.value.filter((item) => item !== code), code]
    : selected.value.filter((item) => item !== code);
};

const apply = () => {
  emit('apply', priceTouched.value ? draftFilters() : { brands: [...selected.value] });
};

const reset = () => {
  priceTouched.value = false;
  priceFrom.value = bounds.value.min ? String(bounds.value.min) : '';
  priceTo.value = bounds.value.max ? String(bounds.value.max) : '';
  selected.value = [];
  emit('apply', { brands: [] });
};
</script>

<style scoped lang="scss">
.catalog-filters {
  display: flex;
  flex-direction: column;
  gap: 18px;
  width: 280px;
  padding: 20px;
  background: $color-white;
}

.catalog-filters__title {
  margin: 0;
  font-size: 24px;
  font-weight: 400;
}

.catalog-filters__label {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
}

.catalog-filters__price {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.catalog-filters__empty {
  margin: 0;
  color: $store-muted;
  font-size: 14px;
}

.catalog-filters__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.catalog-filters__apply {
  gap: 6px;
  white-space: nowrap;
}

.catalog-filters__apply-count {
  width: 4ch;
  font-variant-numeric: tabular-nums;
  text-align: left;
}

.catalog-filters--sheet {
  width: 100%;
  padding: 0;
  background: transparent;
}

@media (max-width: $breakpoint-lg) {
  .catalog-filters {
    width: 100%;
  }
}
</style>
