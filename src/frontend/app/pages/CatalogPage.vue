<template>
  <div v-if="pageError" class="catalog-state">
    <p>{{ $t('catalogListing.loadError') }}</p>
    <PublicButton @click="reload">{{ $t('catalogListing.retry') }}</PublicButton>
  </div>

  <PublicWgCatalogProduct
    v-else-if="product"
    :product="product"
    :crumbs="productCrumbs"
    :related="related"
  />

  <PublicWgCatalogListing
    v-else
    v-model:sort-key="sortKey"
    :crumbs="listingCrumbs"
    :title="listingTitle"
    :current-path="currentPath"
    :child-sections="childSections"
    :total="total"
    :products="products"
    :loading="loading"
    :loading-more="loadingMore"
    :facets="filterFacets"
    :filters="filters"
    :sort-options="sortOptions"
    @apply="applyFilters"
    @reset="resetFilters"
    @load-more="loadMore"
  />
</template>

<script setup lang="ts">
import type {
  CatalogFacet,
  CatalogFiltersState,
  CatalogNavSectionTree,
  CatalogProduct,
  CatalogProductCard,
  CatalogSortKey
} from '~/modules/public/types';
import {
  CATALOG_PAGE_SIZE,
  collectBreadcrumbs,
  findSectionByPath,
  normalizeCatalogPath
} from '~/modules/public/utils/format';
import {
  CATALOG_FIRST_PAGE,
  CATALOG_META_LIMIT,
  CATALOG_SLIDER_LIMIT
} from '~/utils/constants';

const route = useRoute();
const router = useRouter();
const { loadTree, getCatalogPage, getCatalogSection } = usePublicModule();

const tree = await loadTree();
const currentPath = computed(() => normalizeCatalogPath(route.path));

const loading = ref(true);
const loadingMore = ref(false);
const pageError = ref(false);
const pageType = ref<'section' | 'element' | null>(null);
const products = ref<CatalogProductCard[]>([]);
const product = ref<CatalogProduct | null>(null);
const related = ref<CatalogProductCard[]>([]);
const facets = ref<CatalogFacet[] | null>(null);
const brandFacet = ref<CatalogFacet | null>(null);
const brandFacetPath = ref('');
const total = ref(0);
const page = ref(1);

const parseSort = (sort: unknown, order: unknown): CatalogSortKey => {
  if (sort === 'price' && order === 'asc') {
    return 'price-asc';
  }
  if (sort === 'price' && order === 'desc') {
    return 'price-desc';
  }
  return 'newest';
};

const parseFilters = (query: Record<string, unknown>): CatalogFiltersState => {
  const brandsRaw = query.brands;
  const brands = Array.isArray(brandsRaw)
    ? brandsRaw.map(String)
    : typeof brandsRaw === 'string' && brandsRaw
      ? brandsRaw.split(',')
      : [];
  return {
    priceFrom: query.priceFrom ? Number(query.priceFrom) : undefined,
    priceTo: query.priceTo ? Number(query.priceTo) : undefined,
    brands
  };
};

const sortKey = ref<CatalogSortKey>(parseSort(route.query.sort, route.query.order));
const filters = ref<CatalogFiltersState>(parseFilters(route.query));
const { t } = useI18n();
const sortOptions = computed(() => [
  { value: 'newest' as const, label: t('catalogListing.sortNewest') },
  { value: 'price-asc' as const, label: t('catalogListing.sortCheap') },
  { value: 'price-desc' as const, label: t('catalogListing.sortExpensive') }
]);

const listingTitle = computed(() => {
  if (currentPath.value === '/catalog/') {
    return t('catalogNav.catalog');
  }
  return findSectionByPath(tree, currentPath.value)?.title || t('catalogNav.catalog');
});

const listingCrumbs = computed(() => collectBreadcrumbs(tree, currentPath.value));

const productCrumbs = computed(() => {
  const parent = product.value?.parent_section_format?.path || '/catalog/';
  const crumbs = collectBreadcrumbs(tree, parent);
  if (product.value) {
    crumbs.push({ title: product.value.title, path: product.value.path });
  }
  return crumbs;
});

const childSections = computed(() => {
  if (currentPath.value === '/catalog/') {
    return tree;
  }
  const section = findSectionByPath(tree, currentPath.value) as CatalogNavSectionTree | null;
  return section?.children ?? [];
});

const filterFacets = computed(() => {
  if (!brandFacet.value) {
    return facets.value;
  }
  const next = (facets.value ?? []).filter((facet) => facet.key !== 'brands');
  return [...next, brandFacet.value];
});

const hasActiveFilters = () => {
  return Boolean(
    filters.value.brands.length ||
      filters.value.priceFrom != null ||
      filters.value.priceTo != null
  );
};

const brandsFromFacets = (source: CatalogFacet[] | null) => {
  return source?.find((facet) => facet.key === 'brands') ?? null;
};

const rememberBrandFacets = async (path: string, currentFacets: CatalogFacet[] | null) => {
  if (brandFacetPath.value === path && brandFacet.value) {
    return;
  }

  if (!hasActiveFilters()) {
    brandFacet.value = brandsFromFacets(currentFacets);
    brandFacetPath.value = path;
    return;
  }

  const data = await getCatalogSection({
    url: path,
    page: CATALOG_FIRST_PAGE,
    limit: CATALOG_META_LIMIT
  });
  brandFacet.value = brandsFromFacets(data?.facets ?? null) ?? brandsFromFacets(currentFacets);
  brandFacetPath.value = path;
};

const sortParams = (key: CatalogSortKey) => {
  if (key === 'price-asc') {
    return { sort: 'price' as const, order: 'asc' as const };
  }
  if (key === 'price-desc') {
    return { sort: 'price' as const, order: 'desc' as const };
  }
  return { sort: 'newest' as const, order: 'desc' as const };
};

const filterPayload = () => {
  const payload: { priceFrom?: number; priceTo?: number; brands?: string[] } = {};
  if (filters.value.priceFrom != null) {
    payload.priceFrom = filters.value.priceFrom;
  }
  if (filters.value.priceTo != null) {
    payload.priceTo = filters.value.priceTo;
  }
  if (filters.value.brands.length) {
    payload.brands = filters.value.brands;
  }
  return payload;
};

const syncQuery = async () => {
  const query: Record<string, string> = {};
  const sort = sortParams(sortKey.value);
  if (sortKey.value !== 'newest') {
    query.sort = sort.sort;
    query.order = sort.order;
  }
  if (filters.value.priceFrom != null) {
    query.priceFrom = String(filters.value.priceFrom);
  }
  if (filters.value.priceTo != null) {
    query.priceTo = String(filters.value.priceTo);
  }
  if (filters.value.brands.length) {
    query.brands = filters.value.brands.join(',');
  }
  await router.replace({ path: currentPath.value, query });
};

const loadListing = async (reset: boolean) => {
  if (reset) {
    page.value = CATALOG_FIRST_PAGE;
    products.value = [];
  }
  const data = await getCatalogPage({
    url: currentPath.value,
    page: page.value,
    limit: CATALOG_PAGE_SIZE,
    ...sortParams(sortKey.value),
    filter: filterPayload()
  });

  if (data.type === 'element') {
    pageType.value = 'element';
    product.value = data.products?.[0] ?? null;
    products.value = [];
    await loadRelated();
    return;
  }

  pageType.value = 'section';
  product.value = null;
  related.value = [];
  facets.value = data.facets;
  total.value = data.pagination.total;
  const next = data.products ?? [];
  products.value = reset ? next : [...products.value, ...next];
  if (reset) {
    await rememberBrandFacets(currentPath.value, data.facets);
  }
};

const loadRelated = async () => {
  const parent = product.value?.parent_section_format?.path;
  if (!parent || !product.value) {
    related.value = [];
    return;
  }
  const data = await getCatalogSection({
    url: parent,
    page: CATALOG_FIRST_PAGE,
    limit: CATALOG_SLIDER_LIMIT
  });
  related.value = (data?.products ?? []).filter((item) => item.path !== product.value?.path);
};

const reload = async () => {
  loading.value = true;
  pageError.value = false;
  try {
    await loadListing(true);
  } catch (error) {
    logError('CATALOG_LISTING', 'LOAD', error);
    pageError.value = true;
  } finally {
    loading.value = false;
  }
};

const applyFilters = async (next: CatalogFiltersState) => {
  filters.value = next;
  await syncQuery();
  await reload();
};

const resetFilters = async () => {
  await applyFilters({ brands: [] });
};

const loadMore = async () => {
  if (
    loading.value ||
    pageType.value !== 'section' ||
    loadingMore.value ||
    products.value.length >= total.value
  ) {
    return;
  }
  loadingMore.value = true;
  page.value += 1;
  try {
    await loadListing(false);
  } catch (error) {
    logError('CATALOG_LISTING', 'LOAD_MORE', error);
    page.value -= 1;
  } finally {
    loadingMore.value = false;
  }
};

watch(sortKey, async () => {
  if (pageType.value === 'element') {
    return;
  }
  await syncQuery();
  await reload();
});

watch(
  () => route.path,
  async () => {
    sortKey.value = parseSort(route.query.sort, route.query.order);
    filters.value = parseFilters(route.query);
    brandFacet.value = null;
    brandFacetPath.value = '';
    await reload();
  }
);

await reload();
</script>

<style scoped lang="scss">
.catalog-state {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 28px 0 0;
  color: $store-muted;
}

.catalog-state p {
  margin: 0;
}
</style>
