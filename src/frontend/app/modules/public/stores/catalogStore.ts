import { defineStore } from 'pinia';
import type { CatalogNavSectionTree } from '../types';

export const useCatalogStore = defineStore('catalog-store', {
  state: () => ({
    tree: [] as CatalogNavSectionTree[],
    treeLoaded: false
  }),
  actions: {
    setTree(tree: CatalogNavSectionTree[]) {
      this.tree = tree;
      this.treeLoaded = true;
    }
  }
});
