export type CatalogRootSectionNav = {
  id: number;
  title: string;
  path: string;
};

export type CatalogSectionTreeNode = {
  id: number;
  title: string;
  path: string;
  children: CatalogSectionTreeNode[];
};
