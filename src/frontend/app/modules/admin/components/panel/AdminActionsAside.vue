<template>
  <USlideover :open="open" :title="asideTitle" @update:open="emits('action:close')">
    <template #body>
      <AdminSectionForm
        v-if="tableType === 'sections'"
        ref="sectionFormRef"
        :section-items="sectionOptions"
        @action:save-section="emits('action:save-section', $event)"
        @action:update-section="updateSection"
      />
      <AdminProductForm
        v-else
        ref="productFormRef"
        :section-items="sectionOptions"
        :brand-items="brandSelectItems"
        @action:save-product="emits('action:save-product', $event)"
        @action:update-product="updateProduct"
      />
    </template>
    <template #footer>
      <AdminFormActions
        :cancel-label="footerCancelLabel"
        :submit-label="footerSubmitLabel"
        :loading="props.loadingForm"
        @cancel="emits('action:close')"
        @submit="onFooterSubmit"
      />
    </template>
  </USlideover>
</template>

<script setup lang="ts">
import type {
  ProductForm as ProductFormPayload,
  SectionForm as SectionFormPayload,
  TableType
} from '~/modules/admin/types';
import AdminSectionForm from '~/modules/admin/components/form/AdminSectionForm.vue';
import AdminProductForm from '~/modules/admin/components/form/AdminProductForm.vue';
import AdminFormActions from '~/modules/admin/components/form/AdminFormActions.vue';
import { getSectionsForSelect, getBrands } from '~/modules/admin/api';
import { useAdminStore } from '~/modules/admin/stores/adminStore';

const props = withDefaults(
  defineProps<{
    open?: boolean;
    tableType: TableType;
    loadingForm?: boolean;
    editIdItem?: number;
  }>(),
  {
    open: false,
    loadingForm: false,
    editIdItem: undefined
  }
);

const emits = defineEmits<{
  (e: 'success' | 'action:close'): void;
  (e: 'action:save-section', payload: SectionFormPayload): void;
  (e: 'action:update-section', id: number, payload: SectionFormPayload): void;
  (e: 'action:save-product', payload: ProductFormPayload): void;
  (e: 'action:update-product', id: number, payload: ProductFormPayload): void;
}>();

const sectionFormRef = ref<InstanceType<typeof AdminSectionForm> | null>(null);
const productFormRef = ref<InstanceType<typeof AdminProductForm> | null>(null);

const adminStore = useAdminStore();
const { sectionOptions, brands: brandOptions } = storeToRefs(adminStore);

const { t } = useI18n();

const asideTitle = computed(() => {
  if (props.editIdItem) {
    return props.tableType === 'products'
      ? `${t('formProduct.editProduct')} ${props.editIdItem}`
      : `${t('formSection.editSection')} ${props.editIdItem}`;
  }
  return props.tableType === 'products' ? t('panel.addProduct') : t('panel.addSection');
});

const footerCancelLabel = computed(() =>
  props.tableType === 'sections' ? t('formSection.buttonCancel') : t('formProduct.buttonCancel')
);
const footerSubmitLabel = computed(() => {
  if (props.editIdItem) {
    return props.tableType === 'sections'
      ? t('formSection.buttonUpdateSection')
      : t('formProduct.buttonUpdateProduct');
  }

  return props.tableType === 'sections'
    ? t('formSection.buttonAddSection')
    : t('formProduct.buttonAddProduct');
});

const onFooterSubmit = () => {
  const formEl =
    props.tableType === 'sections' ? sectionFormRef.value?.$el : productFormRef.value?.$el;
  if (formEl?.requestSubmit) {
    formEl.requestSubmit();
  }
};

const updateSection = (id: number, payload: SectionFormPayload) => {
  emits('action:update-section', id, payload);
};

const updateProduct = (id: number, payload: ProductFormPayload) => {
  emits('action:update-product', id, payload);
};

const brandSelectItems = computed(() =>
  brandOptions.value.map((b) => ({ id: b.id, name: b.name }))
);

const loadOptions = async () => {
  await Promise.all([getSectionsForSelect(), getBrands()]);
};

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      loadOptions();
      sectionFormRef.value?.reset();
      productFormRef.value?.reset();
    }
  }
);
</script>
