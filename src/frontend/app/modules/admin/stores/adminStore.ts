import { defineStore } from 'pinia';
import type {
  AdminFilters,
  AdminStore,
  BrandOption,
  CatalogProduct,
  CatalogSection,
  ImportProgress,
  ProductForm,
  ProductsResponse,
  SectionOption,
  SectionsResponse,
  Sort,
  TableType,
  SectionForm
} from '../types';
import { ADMIN_DEFAULT_PAGE, ADMIN_DEFAULT_PAGE_SIZE } from '~/utils/constants';

export const useAdminStore = defineStore('admin-store', {
  state: (): AdminStore => ({
    tableProductsData: undefined,
    tableProductsHeaders: undefined,
    tableSectionsData: undefined,
    tableSectionsHeaders: undefined,
    brands: [],
    sectionOptions: [],
    reindexing: false,
    reindexPercent: 0,
    importProgress: {
      percent: 0,
      status: 'idle',
      stage: 'idle'
    },
    total: 0,
    limit: ADMIN_DEFAULT_PAGE_SIZE,
    page: ADMIN_DEFAULT_PAGE,
    order: 'asc',
    sort: 'id',
    tableType: 'products',
    openActionsAside: false,
    loadingForm: false,
    deleting: false,
    editIdItem: undefined,
    sectionForm: {
      sectionName: '',
      parentSectionId: undefined,
      active: undefined
    },
    productForm: {
      title: '',
      price: 0,
      section_ids: [],
      color: '',
      preview_text: '',
      brand_id: undefined as number | undefined,
      files: [] as File[],
      images: [] as { id: number; path: string }[],
      active: undefined as boolean | undefined
    },
    filters: {
      name: undefined,
      code: undefined,
      id: undefined,
      active: undefined,
      section_ids: undefined
    }
  }),
  actions: {
    setSectionFormValues(form: SectionForm) {
      (Object.entries(form) as [keyof SectionForm, SectionForm[keyof SectionForm]][]).forEach(
        ([field, value]) => {
          this.setSectionFormValue(field, value);
        }
      );
    },
    setSectionFormValue<K extends keyof SectionForm>(field: K, value: SectionForm[K]) {
      this.sectionForm[field] = value;
    },
    clearSectionForm() {
      this.sectionForm.sectionName = '';
      this.sectionForm.parentSectionId = undefined;
      this.sectionForm.active = undefined;
      this.editIdItem = undefined;
    },
    setProductFormValues(form: ProductForm) {
      (Object.entries(form) as [keyof ProductForm, ProductForm[keyof ProductForm]][]).forEach(
        ([field, value]) => {
          this.setProductFormValue(field, value);
        }
      );
    },
    setProductFormValue<K extends keyof ProductForm>(field: K, value: ProductForm[K]) {
      (this.productForm as Record<string, unknown>)[field] = value;
    },
    clearProductForm() {
      this.productForm.title = '';
      this.productForm.price = 0;
      this.productForm.section_ids = [];
      this.productForm.color = '';
      this.productForm.preview_text = '';
      this.productForm.brand_id = undefined;
      this.productForm.files = [];
      this.productForm.images = [];
      this.productForm.active = undefined;
      this.editIdItem = undefined;
    },
    setOpenActionsAside(value: boolean) {
      this.openActionsAside = value;
    },
    setEditIdNumber(value: number | undefined) {
      this.editIdItem = value;
    },
    setProductsData(data: ProductsResponse) {
      this.tableProductsData = (data.items ?? undefined) as CatalogProduct[] | undefined;
      this.tableProductsHeaders = data.headers ?? undefined;
      this.total = data.total ?? 0;
    },
    setSectionsData(data: SectionsResponse) {
      this.tableSectionsData = (data.items ?? undefined) as CatalogSection[] | undefined;
      this.tableSectionsHeaders = data.headers ?? undefined;
      this.total = data.total ?? 0;
    },
    setPage(page: number) {
      this.page = page;
    },
    setLimit(limit: number) {
      this.limit = limit;
      this.page = 1;
    },
    setSort(payload: Sort) {
      this.sort = payload.sort;
      this.order = payload.order;
    },
    setTableType(type: TableType) {
      this.tableType = type;
      this.clearFilters();
      this.setSort({
        sort: 'id',
        order: 'asc'
      });
    },
    /** Таблица товаров с фильтром по выбранному разделу (из строки таблицы разделов). */
    openProductsForSection(sectionId: number) {
      this.tableType = 'products';
      this.clearFilters();
      this.setFilters({ section_ids: [sectionId] });
      this.setSort({
        sort: 'id',
        order: 'asc'
      });
    },
    setFilters(payload: Partial<AdminFilters>) {
      if ('name' in payload) this.filters.name = payload.name;
      if ('code' in payload) this.filters.code = payload.code;
      if ('id' in payload) this.filters.id = payload.id;
      if ('active' in payload) this.filters.active = payload.active;
      if ('section_ids' in payload) this.filters.section_ids = payload.section_ids;
      this.page = 1;
    },
    clearFilters() {
      this.filters.name = undefined;
      this.filters.code = undefined;
      this.filters.id = undefined;
      this.filters.active = undefined;
      this.filters.section_ids = undefined;

      this.page = 1;
    },
    setAddElementTableOptions() {
      this.setSort({
        sort: 'id',
        order: 'desc'
      });
      this.setPage(1);
    },
    setLoadingForm(value: boolean) {
      this.loadingForm = value;
    },
    setDeleting(value: boolean) {
      this.deleting = value;
    },
    setBrands(brands: BrandOption[]) {
      this.brands = brands;
    },
    setSectionOptions(sectionOptions: SectionOption[]) {
      this.sectionOptions = sectionOptions;
    },
    setReindexing(value: boolean) {
      this.reindexing = value;
    },
    setReindexPercent(percent: number) {
      this.reindexPercent = percent;
    },
    setImportProgress(progress: ImportProgress) {
      this.importProgress = progress;
    },
    resetImportProgress() {
      this.importProgress = {
        percent: 0,
        status: 'idle',
        stage: 'idle'
      };
    },
    resetFormLoading() {
      this.loadingForm = false;
      this.openActionsAside = false;
    }
  }
});
