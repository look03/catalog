import {
  getCatalogPage,
  getCatalogProduct,
  getCatalogSection,
  getCatalogSectionTree
} from '../api';
import { useCatalogStore } from '../stores/catalogStore';

export function usePublicModule() {
  const store = useCatalogStore();

  async function loadTree() {
    if (store.treeLoaded) {
      return store.tree;
    }
    await getCatalogSectionTree();
    return store.tree;
  }

  return {
    getCatalogPage,
    getCatalogProduct,
    getCatalogSection,
    getCatalogSectionTree,
    loadTree,
    tree: computed(() => store.tree)
  };
}
