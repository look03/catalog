<template>
  <aside class="catalog-filters" :class="{ 'catalog-filters--sheet': hideTitle }">
    <h2 v-if="!hideTitle" class="catalog-filters__title">{{ $t('catalogListing.filters') }}</h2>

    <p class="catalog-filters__label">{{ $t('catalogListing.price') }}</p>
    <div class="catalog-filters__price">
      <PublicField
        v-model="priceFrom"
        :label="$t('catalogListing.from')"
        type="number"
        inputmode="numeric"
        :min="bounds.min"
        :max="bounds.max"
      />
      <PublicField
        v-model="priceTo"
        :label="$t('catalogListing.to')"
        type="number"
        inputmode="numeric"
        :min="bounds.min"
        :max="bounds.max"
      />
    </div>

    <p class="catalog-filters__label">{{ $t('catalogListing.brand') }}</p>
    <p v-if="!brands.length" class="catalog-filters__empty">{{ $t('catalogListing.noBrands') }}</p>
    <PublicCheckbox
      v-for="brand in brands"
      :key="brand.code"
      :model-value="isChecked(brand.code)"
      @update:model-value="setBrand(brand.code, $event)"
    >
      {{ brand.name }} {{ brand.count }}
    </PublicCheckbox>

    <div class="catalog-filters__actions">
      <PublicButton class="catalog-filters__apply" @click="apply">
        {{ $t('catalogListing.apply') }}
      </PublicButton>
      <PublicButton variant="text" @click="reset">
        {{ $t('catalogListing.reset') }}
      </PublicButton>
    </div>
  </aside>
</template>

<script setup lang="ts">
import type { CatalogFacet, CatalogFacetValue, CatalogFiltersState } from '../types';

defineOptions({ name: 'PublicWgCatalogFilters' });

const props = defineProps<{
  facets: CatalogFacet[] | null;
  modelValue: CatalogFiltersState;
  hideTitle?: boolean;
}>();

const emit = defineEmits<{
  apply: [value: CatalogFiltersState];
}>();

const priceFrom = ref(props.modelValue.priceFrom != null ? String(props.modelValue.priceFrom) : '');
const priceTo = ref(props.modelValue.priceTo != null ? String(props.modelValue.priceTo) : '');
const selected = ref<string[]>([...props.modelValue.brands]);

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

watch(
  () => props.modelValue,
  (value) => {
    priceFrom.value = value.priceFrom != null ? String(value.priceFrom) : String(bounds.value.min || '');
    priceTo.value = value.priceTo != null ? String(value.priceTo) : String(bounds.value.max || '');
    selected.value = [...value.brands];
  },
  { deep: true }
);

watch(
  bounds,
  (value) => {
    if (props.modelValue.priceFrom == null && value.min) {
      priceFrom.value = String(value.min);
    }
    if (props.modelValue.priceTo == null && value.max) {
      priceTo.value = String(value.max);
    }
  },
  { immediate: true }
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
  emit('apply', {
    priceFrom: priceFrom.value ? Number(priceFrom.value) : undefined,
    priceTo: priceTo.value ? Number(priceTo.value) : undefined,
    brands: [...selected.value]
  });
};

const reset = () => {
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

.catalog-filters--sheet {
  width: 100%;
  padding: 0;
  background: transparent;
}

@media (max-width: 959px) {
  .catalog-filters {
    width: 100%;
  }
}
</style>
