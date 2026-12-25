export type IconName =
  | 'breadcrumb-separator'
  | 'check'
  | 'chevron-down'
  | 'chevron-left'
  | 'chevron-right'
  | 'close'
  | 'eye'
  | 'eye-off';

export type CatalogBreadcrumb = {
  title: string;
  path: string;
};

export type CatalogNavSection = {
  id: number;
  title: string;
  path: string;
};

export type CatalogNavSectionTree = {
  id: number;
  title: string;
  path: string;
  children: CatalogNavSectionTree[];
};

export type CatalogBrand = {
  name?: string;
  code?: string;
};

export type CatalogProductCard = {
  id: number | string;
  title: string;
  path: string;
  price?: number;
  images?: string[];
  color?: string;
  brand?: CatalogBrand;
};

export type CatalogProduct = CatalogProductCard & {
  color?: string;
  preview_text?: string;
  created_at?: string;
  updated_at?: string;
  parent_section_format?: { path: string; name: string } | null;
};

export type CatalogFacetValue = {
  name?: string;
  code?: string;
  count: number;
  searchCode?: string;
};

export type CatalogFacet = {
  key: string;
  sort: number;
  title?: string;
  values: number[] | CatalogFacetValue[];
};

export type CatalogSectionPage = {
  type: 'section';
  products: CatalogProductCard[] | null;
  pagination: { page: number; limit: number; total: number };
  facets: CatalogFacet[] | null;
};

export type CatalogProductPage = {
  type: 'element';
  products: CatalogProduct[] | null;
};

export type CatalogPageResponse = CatalogSectionPage | CatalogProductPage;

export type CatalogSortKey = 'newest' | 'price-asc' | 'price-desc';

export type CatalogSortOption = {
  value: CatalogSortKey;
  label: string;
};

export type CatalogFiltersState = {
  priceFrom?: number;
  priceTo?: number;
  brands: string[];
};

export type CatalogListQuery = {
  url: string;
  page?: number;
  limit?: number;
  sort?: 'price' | 'newest';
  order?: 'asc' | 'desc';
  filter?: {
    priceFrom?: number;
    priceTo?: number;
    brands?: string[];
  };
};
