<template>
  <div class="listing-page">
    <div class="listing-page__body">
      <PublicWgBreadcrumbs :items="crumbs" />
      <h1 class="listing-page__title">{{ title }}</h1>

      <div v-if="childSections.length" class="listing-page__chips">
        <PublicChip :to="currentPath" active>
          {{ $t('catalogListing.allGoods') }}
        </PublicChip>
        <PublicChip
          v-for="child in childSections"
          :key="child.id"
          :to="child.path"
        >
          {{ child.title }}
        </PublicChip>
      </div>

      <div class="listing-page__toolbar">
        <p class="listing-page__count">{{ pluralGoods(total) }}</p>
        <div class="listing-page__tools">
          <PublicButton
            class="listing-page__filters-btn"
            variant="surface"
            :aria-expanded="filtersOpen"
            aria-controls="catalog-filters-sheet"
            @click="openFilters"
          >
            {{ $t('catalogListing.filters') }}
          </PublicButton>
          <PublicDropdown
            :model-value="sortKey"
            :options="sortOptions"
            @update:model-value="emit('update:sortKey', $event)"
          />
        </div>
      </div>

      <div class="listing-page__main">
        <PublicWgCatalogFilters
          v-if="!isMobile"
          :facets="facets"
          :model-value="filters"
          @apply="onApply"
        />

        <div class="listing-page__results">
          <div v-if="!products.length && !loading" class="catalog-state">
            <h2>{{ $t('catalogListing.emptyTitle') }}</h2>
            <p>{{ $t('catalogListing.emptyText') }}</p>
            <PublicButton @click="emit('reset')">
              {{ $t('catalogListing.reset') }}
            </PublicButton>
          </div>
          <div v-else class="listing-page__grid">
            <PublicWgProductCard v-for="item in products" :key="item.id" :product="item" />
          </div>
          <div ref="sentinel" class="listing-page__autoload">
            <p>{{ $t('catalogListing.shown', { shown: products.length, total }) }}</p>
            <p v-if="loadingMore">{{ $t('catalogListing.loadingMore') }}</p>
            <p v-else-if="products.length && products.length >= total">
              {{ $t('catalogListing.allLoaded') }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <PublicSheet
      :open="isMobile && filtersOpen"
      :title="$t('catalogListing.filters')"
      :close-label="$t('catalogListing.closeFilters')"
      panel-id="catalog-filters-sheet"
      @close="closeFilters"
    >
      <PublicWgCatalogFilters
        hide-title
        :facets="facets"
        :model-value="filters"
        @apply="onApply"
      />
    </PublicSheet>
  </div>
</template>

<script setup lang="ts">
import type {
  CatalogBreadcrumb,
  CatalogFacet,
  CatalogFiltersState,
  CatalogNavSectionTree,
  CatalogProductCard,
  CatalogSortKey,
  CatalogSortOption
} from '../types';
import { pluralGoods } from '../utils/format';
import { CATALOG_AUTOLOAD_ROOT_MARGIN, MOBILE_BREAKPOINT_PX } from '~/utils/constants';

defineOptions({ name: 'PublicWgCatalogListing' });

const props = defineProps<{
  crumbs: CatalogBreadcrumb[];
  title: string;
  currentPath: string;
  childSections: CatalogNavSectionTree[];
  total: number;
  products: CatalogProductCard[];
  loading: boolean;
  loadingMore: boolean;
  facets: CatalogFacet[] | null;
  filters: CatalogFiltersState;
  sortKey: CatalogSortKey;
  sortOptions: CatalogSortOption[];
}>();

const emit = defineEmits<{
  'update:sortKey': [value: CatalogSortKey];
  apply: [value: CatalogFiltersState];
  reset: [];
  loadMore: [];
}>();

const sentinel = ref<HTMLElement | null>(null);
const isMobile = ref(import.meta.client ? window.innerWidth < MOBILE_BREAKPOINT_PX : false);
const filtersOpen = ref(false);

const updateViewport = () => {
  isMobile.value = window.innerWidth < MOBILE_BREAKPOINT_PX;
  if (!isMobile.value) {
    closeFilters();
  }
};

const openFilters = () => {
  filtersOpen.value = true;
};

const closeFilters = () => {
  filtersOpen.value = false;
};

const onApply = (value: CatalogFiltersState) => {
  closeFilters();
  emit('apply', value);
};

watch(
  () => props.currentPath,
  () => {
    closeFilters();
  }
);

onMounted(() => {
  updateViewport();
  window.addEventListener('resize', updateViewport);
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        emit('loadMore');
      }
    },
    { rootMargin: CATALOG_AUTOLOAD_ROOT_MARGIN }
  );
  watch(
    sentinel,
    (el, _, onCleanup) => {
      if (el) {
        observer.observe(el);
      }
      onCleanup(() => observer.disconnect());
    },
    { immediate: true }
  );
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateViewport);
});
</script>

<style scoped lang="scss">
.listing-page__body {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 28px var(--store-pad) 48px;
}

.listing-page__title {
  margin: 0;
  font-size: 44px;
  font-weight: 400;
  line-height: 1.15;
}

.listing-page__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.listing-page__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 40px;
}

.listing-page__count {
  margin: 0;
  color: $store-muted;
  font-size: 14px;
}

.listing-page__tools {
  display: flex;
  align-items: center;
  gap: 8px;
}

.listing-page__filters-btn {
  display: none;
}

.listing-page__main {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}

.listing-page__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 40px 24px;
}

.listing-page__autoload,
.catalog-state {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 28px 0 0;
  color: $store-muted;
}

.catalog-state h2,
.catalog-state p,
.listing-page__autoload p {
  margin: 0;
}

@media (max-width: 959px) {
  .listing-page__body {
    gap: 14px;
    padding: 16px;
  }

  .listing-page__title {
    font-size: 32px;
  }

  .listing-page__main {
    grid-template-columns: 1fr;
  }

  .listing-page__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px 12px;
  }

  .listing-page__filters-btn {
    display: inline-flex;
  }
}
</style>
