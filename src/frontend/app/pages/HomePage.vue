<template>
  <div class="home-page">
    <PublicWgStoreHero />
    <PublicProductSlider
      v-for="section in sliders"
      :key="section.path"
      :title="section.title"
      :products="section.products"
    />
  </div>
</template>

<script setup lang="ts">
import { leafSections } from '~/modules/public/utils/format';
import type { CatalogProductCard } from '~/modules/public/types';
import { CATALOG_FIRST_PAGE, CATALOG_SLIDER_LIMIT } from '~/utils/constants';

const { t } = useI18n();
const { loadTree, getCatalogSection } = usePublicModule();
const tree = await loadTree();
const leaves = leafSections(tree);

const dresses = leaves.find((leaf) => leaf.title === 'Платья');
const sneakers =
  leaves.find((leaf) => leaf.title === 'Кроссовки женские') ||
  leaves.find((leaf) => /кроссовк/i.test(leaf.title));

const planned = [
  dresses ? { title: t('catalogHome.dresses'), path: dresses.path } : null,
  sneakers ? { title: t('catalogHome.sneakers'), path: sneakers.path } : null
].filter((item): item is { title: string; path: string } => Boolean(item));

const sliders = ref<{ title: string; path: string; products: CatalogProductCard[] }[]>([]);

const loaded = await Promise.all(
  planned.map(async (section) => {
    const data = await getCatalogSection({
      url: section.path,
      page: CATALOG_FIRST_PAGE,
      limit: CATALOG_SLIDER_LIMIT
    });
    return {
      title: section.title,
      path: section.path,
      products: data?.products ?? []
    };
  })
);

sliders.value = loaded.filter((item) => item.products.length);
</script>
