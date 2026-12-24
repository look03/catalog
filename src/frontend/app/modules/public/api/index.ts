import type {
  CatalogListQuery,
  CatalogNavSectionTree,
  CatalogPageResponse,
  CatalogProductPage,
  CatalogSectionPage
} from '../types';
import { useCatalogStore } from '../stores/catalogStore';
import { CATALOG_PAGE_SIZE, normalizeCatalogPath } from '../utils/format';
import { CATALOG_FIRST_PAGE, CATALOG_META_LIMIT } from '~/utils/constants';

function toQuery(query: CatalogListQuery): Record<string, unknown> {
  const params: Record<string, unknown> = {
    url: normalizeCatalogPath(query.url),
    page: query.page ?? CATALOG_FIRST_PAGE,
    limit: query.limit ?? CATALOG_PAGE_SIZE
  };

  if (query.sort) {
    params.sort = query.sort;
  }
  if (query.order) {
    params.order = query.order;
  }
  if (query.filter && Object.keys(query.filter).length) {
    params.filter = JSON.stringify(query.filter);
  }

  return params;
}

export async function getCatalogPage(query: CatalogListQuery): Promise<CatalogPageResponse> {
  try {
    return await useApi.get<CatalogPageResponse>('/catalog/', toQuery(query), {}, { auth: false });
  } catch (error) {
    logError('CATALOG_PAGE', 'GET', error);
    throw error;
  }
}

export async function getCatalogSection(
  query: CatalogListQuery
): Promise<CatalogSectionPage | null> {
  try {
    const data = await getCatalogPage(query);
    if (data?.type === 'section') {
      return data;
    }
    return null;
  } catch (error) {
    logError('CATALOG_SECTION', 'GET', error);
    return null;
  }
}

export async function getCatalogProduct(url: string): Promise<CatalogProductPage | null> {
  try {
    const data = await getCatalogPage({
      url,
      page: CATALOG_FIRST_PAGE,
      limit: CATALOG_META_LIMIT
    });
    if (data?.type === 'element') {
      return data;
    }
    return null;
  } catch (error) {
    logError('CATALOG_PRODUCT', 'GET', error);
    return null;
  }
}

export async function getCatalogSectionTree(): Promise<void> {
  const catalogStore = useCatalogStore();
  try {
    const data = await useApi.get<{ items: CatalogNavSectionTree[] }>(
      '/catalog/sections/tree',
      {},
      {},
      { auth: false }
    );
    catalogStore.setTree(data?.items ?? []);
  } catch (error) {
    logError('CATALOG_NAV_TREE', 'GET', error);
    catalogStore.setTree([]);
  }
}
