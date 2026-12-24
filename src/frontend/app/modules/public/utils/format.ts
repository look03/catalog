import type { CatalogBreadcrumb } from '../types';
import {
  PLURAL_MOD_10,
  PLURAL_MOD_100,
  PLURAL_TEEN_MAX,
  PLURAL_TEEN_MIN
} from '~/utils/constants';

export const CATALOG_PAGE_SIZE = 24;

export const HERO_IMAGE = 'uploads/static/hero.jpg';

export function mediaUrl(path?: string | null): string {
  if (!path) {
    return '';
  }
  if (/^https?:\/\//.test(path)) {
    return path;
  }
  const apiBase = String(useRuntimeConfig().public.apiBase || '');
  const origin = apiBase.replace(/\/api\/v1\/?$/, '');
  return `${origin}/${path.replace(/^\//, '')}`;
}

export function formatPrice(value?: number | null): string {
  if (value == null || Number.isNaN(Number(value))) {
    return '';
  }
  return `${Math.round(Number(value)).toLocaleString('ru-RU').replace(/\u00a0/g, ' ')} ₽`;
}

export function normalizeCatalogPath(path: string): string {
  if (!path || path === '/') {
    return '/catalog/';
  }
  const withSlash = path.endsWith('/') ? path : `${path}/`;
  return withSlash.startsWith('/') ? withSlash : `/${withSlash}`;
}

export function pluralGoods(count: number): string {
  const { t } = useI18n();
  const n = Math.abs(count) % PLURAL_MOD_100;
  const n1 = n % PLURAL_MOD_10;
  if (n > PLURAL_TEEN_MIN && n < PLURAL_TEEN_MAX) {
    return t('catalogListing.goodsMany', { count });
  }
  if (n1 === 1) {
    return t('catalogListing.goodsOne', { count });
  }
  if (n1 >= 2 && n1 <= 4) {
    return t('catalogListing.goodsFew', { count });
  }
  return t('catalogListing.goodsMany', { count });
}

export function findSectionByPath(
  nodes: { title: string; path: string; children?: unknown[] }[],
  path: string
): { title: string; path: string; children?: unknown[] } | null {
  const target = normalizeCatalogPath(path);
  for (const node of nodes) {
    if (normalizeCatalogPath(node.path) === target) {
      return node;
    }
    const nested = findSectionByPath(
      (node.children as { title: string; path: string; children?: unknown[] }[]) || [],
      target
    );
    if (nested) {
      return nested;
    }
  }
  return null;
}

export function collectBreadcrumbs(
  tree: { title: string; path: string; children: unknown[] }[],
  path: string
): CatalogBreadcrumb[] {
  const target = normalizeCatalogPath(path);
  const { t } = useI18n();
  const crumbs: CatalogBreadcrumb[] = [
    { title: t('catalogNav.catalog'), path: '/catalog/' }
  ];

  const walk = (
    nodes: { title: string; path: string; children: unknown[] }[],
    trail: CatalogBreadcrumb[]
  ): boolean => {
    for (const node of nodes) {
      const next = [...trail, { title: node.title, path: normalizeCatalogPath(node.path) }];
      if (normalizeCatalogPath(node.path) === target) {
        crumbs.push(...next);
        return true;
      }
      if (walk((node.children as typeof nodes) || [], next)) {
        return true;
      }
    }
    return false;
  };

  if (target !== '/catalog/') {
    walk(tree, []);
  }

  return crumbs;
}

export function leafSections(
  tree: { title: string; path: string; children: unknown[] }[]
): { title: string; path: string }[] {
  const leaves: { title: string; path: string }[] = [];
  const walk = (nodes: { title: string; path: string; children: unknown[] }[]) => {
    for (const node of nodes) {
      const children = (node.children as typeof nodes) || [];
      if (!children.length) {
        leaves.push({ title: node.title, path: normalizeCatalogPath(node.path) });
      } else {
        walk(children);
      }
    }
  };
  walk(tree);
  return leaves;
}
