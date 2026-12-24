<template>
  <div class="wg-table-with-filters">
    <AdminPanelHeader
      :table-type="adminStore.tableType"
      @action:open-panel="setOpenActionsAside"
      @action:imported="onSearch"
    />
    <AdminTableFilter
      :table-type="tableType"
      :filters="filters"
      @input:table-type="adminStore.setTableType"
      @input:set-filters="setFilter"
      @input:clear-filters="adminStore.clearFilters"
      @action:search="onSearch"
    />
    <div class="wg-table-with-filters__bulk">
      <p class="wg-table-with-filters__selected">
        {{ t('tableActions.selectedCount', { count: selectedIds.length }) }}
      </p>
      <UIButton
        color="error"
        :label="t('tableActions.bulkDelete')"
        :disabled="isBulkDeleteDisabled"
        :loading="deleting"
        @click="openBulkDeleteModal"
      />
    </div>
    <div ref="tableWrapRef" class="wg-table-with-filters__table" :aria-busy="deleting">
      <AdminTable
        :table-data="tableData"
        :table-type="adminStore.tableType"
        :total="adminStore.total"
        :table-headers="tableHeaders"
        :limit="adminStore.limit"
        :page="adminStore.page"
        :sort="adminStore.sort"
        :order="adminStore.order"
        :selected-ids="selectedIds"
        @action:change-page="changePage"
        @action:change-limit="changeLimit"
        @action:change-sort="changeSort"
        @action:delete="openDeleteModal"
        @action:show-edit-form="onEditRow"
        @action:show-section-products="onShowSectionProducts"
        @action:toggle-row="toggleRow"
        @action:toggle-all="toggleAll"
      />
      <div
        v-if="deleting"
        class="wg-table-with-filters__overlay"
        role="status"
        aria-live="polite"
        :aria-label="t('tableActions.deleting')"
      >
        <div
          class="wg-table-with-filters__loader"
          aria-hidden="true"
          :style="loaderStyle"
        >
          <div class="wg-table-with-filters__spinner" />
        </div>
      </div>
    </div>
    <AdminDeleteModal
      :open="deleteModalOpen"
      :title="deleteModalTitle"
      :item-name="deleteModalItemName"
      @close="closeDeleteModal"
      @confirm="confirmDelete"
    />
    <AdminActionsAside
      :open="adminStore.openActionsAside"
      :table-type="adminStore.tableType"
      :loading-form="loadingForm"
      :edit-id-item="editIdItem"
      @action:close="adminStore.setOpenActionsAside(false)"
      @action:save-section="emits('action:save-section', $event)"
      @action:update-section="updateSection"
      @action:save-product="emits('action:save-product', $event)"
      @action:update-product="updateProduct"
      @success="onSearch"
    />
  </div>
</template>

<script setup lang="ts">
import AdminTable from '~/modules/admin/components/table/AdminTable.vue';
import AdminDeleteModal from '~/modules/admin/components/modal/AdminDeleteModal.vue';
import AdminPanelHeader from '~/modules/admin/components/panel/AdminPanelHeader.vue';
import AdminTableFilter from '~/modules/admin/components/filters/AdminTableFilter.vue';
import { useAdminStore } from '../stores/adminStore';
import type {
  AdminFilters,
  CatalogProduct,
  CatalogSection,
  ProductForm,
  SectionForm,
  Sort
} from '~/modules/admin/types';
import AdminActionsAside from '~/modules/admin/components/panel/AdminActionsAside.vue';

const emits = defineEmits<{
  (e: 'action:update-data' | 'action:add'): void;
  (e: 'action:delete' | 'action:show-edit-form', id: number): void;
  (e: 'action:bulk-delete', ids: number[]): void;
  (e: 'action:save-section', payload: SectionForm): void;
  (e: 'action:update-section', id: number, payload: SectionForm): void;
  (e: 'action:save-product', payload: ProductForm): void;
  (e: 'action:update-product', id: number, payload: ProductForm): void;
}>();

const { t } = useI18n();
const adminStore = useAdminStore();
const { loadingForm, editIdItem, filters, tableType, deleting } = storeToRefs(adminStore);

const selectedIds = ref<number[]>([]);
const deleteModalOpen = ref(false);
const bulkDeleteMode = ref(false);
const itemToDelete = ref<CatalogProduct | CatalogSection | null>(null);
const tableWrapRef = ref<HTMLElement | null>(null);
const loaderOffsetTop = ref('50%');
const loaderStyle = computed(() => ({ top: loaderOffsetTop.value }));

const updateLoaderOffset = () => {
  const wrap = tableWrapRef.value;
  if (!wrap) {
    return;
  }

  const rect = wrap.getBoundingClientRect();
  const visibleTop = Math.max(rect.top, 0);
  const visibleBottom = Math.min(rect.bottom, window.innerHeight);
  if (visibleBottom <= visibleTop) {
    loaderOffsetTop.value = '50%';
    return;
  }

  loaderOffsetTop.value = `${Math.round((visibleTop + visibleBottom) / 2 - rect.top)}px`;
};

const deleteModalTitle = computed(() => {
  if (bulkDeleteMode.value) {
    return adminStore.tableType === 'products' ? t('delete.products') : t('delete.sections');
  }
  return adminStore.tableType === 'products' ? t('delete.product') : t('delete.section');
});

const deleteModalItemName = computed(() =>
  bulkDeleteMode.value
    ? t('tableActions.selectedCount', { count: selectedIds.value.length })
    : itemToDelete.value?.name
);

const tableData = computed(() =>
  adminStore.tableType === 'products' ? adminStore.tableProductsData : adminStore.tableSectionsData
);

const isBulkDeleteDisabled = computed(
  () => selectedIds.value.length === 0 || deleting.value
);

const setFilter = (
  field: keyof AdminFilters,
  value: string | boolean | number | number[] | undefined
) => {
  if (field === 'section_ids') {
    const ids = Array.isArray(value) ? value : typeof value === 'number' ? [value] : [];
    adminStore.setFilters({ section_ids: ids.length ? ids : undefined });
    return;
  }
  adminStore.setFilters({
    [field]: value || undefined
  } as Partial<AdminFilters>);
};

const setOpenActionsAside = () => {
  if (adminStore.tableType === 'products') {
    adminStore.clearProductForm();
  } else {
    adminStore.clearSectionForm();
  }
  adminStore.setOpenActionsAside(true);
};

const tableHeaders = computed(() =>
  adminStore.tableType === 'products'
    ? adminStore.tableProductsHeaders
    : adminStore.tableSectionsHeaders
);

const clearSelection = () => {
  selectedIds.value = [];
};

const onSearch = () => {
  clearSelection();
  emits('action:update-data');
};

const toggleRow = (id: number, selected: boolean) => {
  if (deleting.value) {
    return;
  }
  if (selected) {
    if (!selectedIds.value.includes(id)) {
      selectedIds.value = [...selectedIds.value, id];
    }
    return;
  }
  selectedIds.value = selectedIds.value.filter((selectedId) => selectedId !== id);
};

const toggleAll = (selected: boolean) => {
  if (deleting.value) {
    return;
  }
  const pageIds = (tableData.value ?? []).map((row) => row.id);
  if (selected) {
    selectedIds.value = [...new Set([...selectedIds.value, ...pageIds])];
    return;
  }
  selectedIds.value = selectedIds.value.filter((id) => !pageIds.includes(id));
};

const openDeleteModal = (row: CatalogProduct | CatalogSection) => {
  if (deleting.value) {
    return;
  }
  bulkDeleteMode.value = false;
  itemToDelete.value = row;
  deleteModalOpen.value = true;
};

const openBulkDeleteModal = () => {
  if (!selectedIds.value.length || deleting.value) {
    return;
  }
  itemToDelete.value = null;
  bulkDeleteMode.value = true;
  deleteModalOpen.value = true;
};

const closeDeleteModal = () => {
  deleteModalOpen.value = false;
  bulkDeleteMode.value = false;
  itemToDelete.value = null;
};

const confirmDelete = () => {
  if (deleting.value) {
    return;
  }
  if (bulkDeleteMode.value && selectedIds.value.length) {
    emits('action:bulk-delete', [...selectedIds.value]);
  } else if (itemToDelete.value) {
    emits('action:delete', itemToDelete.value.id);
  }
  closeDeleteModal();
};

const updateSection = (id: number, payload: SectionForm) => {
  emits('action:update-section', id, payload);
};

const updateProduct = (id: number, payload: ProductForm) => {
  emits('action:update-product', id, payload);
};

const onEditRow = (id: number) => {
  emits('action:show-edit-form', id);
};

const onShowSectionProducts = (sectionId: number) => {
  adminStore.openProductsForSection(sectionId);
  emits('action:update-data');
};

const changeSort = (payload: Sort): void => {
  adminStore.setSort(payload);
  emits('action:update-data');
};

const changePage = (page: number): void => {
  clearSelection();
  adminStore.setPage(page);
  emits('action:update-data');
};

const changeLimit = (limit: number): void => {
  clearSelection();
  adminStore.setLimit(limit);
  emits('action:update-data');
};

watch(
  () => adminStore.tableType,
  () => {
    clearSelection();
  }
);

watch(deleting, async (isDeleting, wasDeleting) => {
  if (isDeleting) {
    await nextTick();
    updateLoaderOffset();
  }
  if (wasDeleting && !isDeleting) {
    clearSelection();
  }
});

onMounted(() => {
  window.addEventListener('scroll', updateLoaderOffset, { passive: true });
  window.addEventListener('resize', updateLoaderOffset);
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateLoaderOffset);
  window.removeEventListener('resize', updateLoaderOffset);
});
</script>

<style scoped lang="scss">
.wg-table-with-filters__bulk {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

.wg-table-with-filters__selected {
  margin: 0;
  font-size: 0.875rem;
  color: $admin-text;
}

.wg-table-with-filters__table {
  position: relative;
}

.wg-table-with-filters__overlay {
  position: absolute;
  inset: 0;
  z-index: 5;
}

.wg-table-with-filters__overlay::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 12px;
  background-color: $color-white-alpha-45;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.wg-table-with-filters__loader {
  position: absolute;
  left: 50%;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 50%;
  background-color: $color-white-alpha-92;
  box-shadow: 0 4px 16px $admin-loader-shadow;
  transform: translate(-50%, -50%);
}

.wg-table-with-filters__spinner {
  display: block;
  box-sizing: border-box;
  width: 2.25rem;
  height: 2.25rem;
  border: 4px solid $admin-spinner-track;
  border-top-color: $admin-spinner;
  border-radius: 50%;
  animation: wg-table-with-filters-spin 0.8s linear infinite;
}

@keyframes wg-table-with-filters-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .wg-table-with-filters__spinner {
    animation: none;
  }
}

.form-wrapper {
  display: flex;
  flex-direction: column;
}

form label {
  margin-bottom: 1rem;
  display: flex;
  flex-direction: column;
  font-weight: 600;
}

input {
  padding: 0.5rem;
  font-size: 1rem;
  margin-top: 0.25rem;
}

button[type='submit'] {
  padding: 0.5rem;
  background-color: $admin-primary;
  border: none;
  color: $color-white;
  font-weight: 700;
  cursor: pointer;
  border-radius: 4px;
}

button[type='submit']:hover {
  background-color: $admin-primary-hover;
}
</style>
