import { promiseTimeout } from '@vueuse/core';
import type {
  BrandOption,
  CsvImportResult,
  ImportProgress,
  ProductForm,
  ProductsResponse,
  ReindexProgress,
  SectionForm,
  SectionOption,
  SectionsResponse
} from '../types';
import { useAdminStore } from '../stores/adminStore';
import type { User } from '~/types';
import { isNotEmptyObject } from '~/utils/object.operations';
import { useApi } from '~/composables/useApi';
import { useAuthModule } from '~/modules/auth/global';
import { StatusCodes } from 'http-status-codes';
import { PERCENT_MAX } from '~/utils/constants';

const DELETE_OVERLAY_MIN_MS = 400;

export async function getListProducts(adminStore: ReturnType<typeof useAdminStore>): Promise<void> {
  try {
    const response = await useApi.get<ProductsResponse>(
      '/admin/products',
      {
        page: adminStore.page,
        limit: adminStore.limit,
        order: adminStore.order,
        sort: adminStore.sort,
        filters: JSON.stringify(adminStore.filters)
      },
      {},
      { auth: true }
    );

    adminStore.setProductsData(response);
  } catch (error) {
    logError('ADMIN_GET_LIST_PRODUCTS', 'GET', error);
  }
}

export async function getListSections(adminStore: ReturnType<typeof useAdminStore>): Promise<void> {
  try {
    const response = await useApi.get<SectionsResponse>(
      '/admin/sections',
      {
        page: adminStore.page,
        limit: adminStore.limit,
        order: adminStore.order,
        sort: adminStore.sort,
        filters: JSON.stringify(adminStore.filters)
      },
      {},
      { auth: true }
    );

    adminStore.setSectionsData(response);
  } catch (error) {
    logError('ADMIN_GET_LIST_SECTIONS', 'GET', error);
  }
}

export async function getList(): Promise<void> {
  const adminStore = useAdminStore();
  const { tableType } = storeToRefs(adminStore);

  if (tableType.value === 'products') {
    await getListProducts(adminStore);
  } else {
    await getListSections(adminStore);
  }
}

export async function deleteProduct(
  id: number,
  adminStore: ReturnType<typeof useAdminStore>
): Promise<void> {
  const appStore = useAppStore();
  try {
    const response = await useApi.delete<ProductsResponse>(
      `/admin/product/${id}/`,
      {
        page: adminStore.page,
        limit: adminStore.limit,
        order: adminStore.order,
        sort: adminStore.sort,
        filters: JSON.stringify(adminStore.filters)
      },
      {},
      { auth: true }
    );

    adminStore.setProductsData(response);
    appStore.setToastSuccess('toast.productDeleted');
  } catch (error) {
    logError('ADMIN_DELETE_PRODUCT', 'DELETE', error);
  }
}

export async function deleteSection(
  id: number,
  adminStore: ReturnType<typeof useAdminStore>
): Promise<void> {
  const appStore = useAppStore();
  try {
    const response = await useApi.delete<SectionsResponse>(
      `/admin/section/${id}/`,
      {
        page: adminStore.page,
        limit: adminStore.limit,
        order: adminStore.order,
        sort: adminStore.sort,
        filters: JSON.stringify(adminStore.filters)
      },
      {},
      { auth: true }
    );

    adminStore.setSectionsData(response);
    appStore.setToastSuccess('toast.sectionDeleted');
  } catch (error) {
    logError('ADMIN_DELETE_SECTION', 'DELETE', error);
  }
}

async function withDeletingOverlay(
  adminStore: ReturnType<typeof useAdminStore>,
  run: () => Promise<void>
): Promise<void> {
  const startedAt = Date.now();
  adminStore.setDeleting(true);
  try {
    await run();
  } finally {
    const remaining = DELETE_OVERLAY_MIN_MS - (Date.now() - startedAt);
    if (remaining > 0) {
      await promiseTimeout(remaining);
    }
    adminStore.setDeleting(false);
  }
}

export async function deleteRow(id: number): Promise<void> {
  const adminStore = useAdminStore();
  const { tableType } = storeToRefs(adminStore);

  await withDeletingOverlay(adminStore, async () => {
    if (tableType.value === 'products') {
      await deleteProduct(id, adminStore);
    } else {
      await deleteSection(id, adminStore);
    }
  });
}

export async function deleteRows(ids: number[]): Promise<void> {
  const adminStore = useAdminStore();
  const appStore = useAppStore();
  const { tableType } = storeToRefs(adminStore);
  const listParams = {
    page: adminStore.page,
    limit: adminStore.limit,
    order: adminStore.order,
    sort: adminStore.sort,
    filters: JSON.stringify(adminStore.filters)
  };

  await withDeletingOverlay(adminStore, async () => {
    try {
      if (tableType.value === 'products') {
        const response = await useApi.post<ProductsResponse>(
          '/admin/products/bulk-delete',
          { ids },
          listParams,
          {},
          { auth: true }
        );
        adminStore.setProductsData(response);
        if (!(response.items?.length ?? 0) && adminStore.page > 1) {
          adminStore.setPage(adminStore.page - 1);
          await getListProducts(adminStore);
        }
        appStore.setToastSuccess('toast.productsDeleted');
        return;
      }

      const response = await useApi.post<SectionsResponse>(
        '/admin/sections/bulk-delete',
        { ids },
        listParams,
        {},
        { auth: true }
      );
      adminStore.setSectionsData(response);
      if (!(response.items?.length ?? 0) && adminStore.page > 1) {
        adminStore.setPage(adminStore.page - 1);
        await getListSections(adminStore);
      }
      appStore.setToastSuccess('toast.sectionsDeleted');
    } catch (error) {
      logError('ADMIN_BULK_DELETE', 'POST', error);
    }
  });
}

export async function reIndexElastic(): Promise<void> {
  const adminStore = useAdminStore();
  adminStore.setReindexing(true);
  adminStore.setReindexPercent(0);
  try {
    await useApi.post('/admin/re-index/', {}, {}, {}, { auth: true });
    adminStore.setReindexPercent(PERCENT_MAX);
  } catch (error) {
    logError('ADMIN_REINDEX', 'POST', error);
  } finally {
    adminStore.setReindexing(false);
  }
}

export async function getReindexProgress(): Promise<void> {
  const adminStore = useAdminStore();
  try {
    const progress = await useApi.get<ReindexProgress>(
      '/admin/re-index/progress',
      {},
      {},
      { auth: true }
    );
    adminStore.setReindexPercent(progress.percent);
  } catch (error) {
    logError('ADMIN_REINDEX_PROGRESS', 'GET', error);
  }
}

export async function getImportProgress(): Promise<void> {
  const adminStore = useAdminStore();
  try {
    const progress = await useApi.get<ImportProgress>(
      '/admin/import-csv/progress',
      {},
      {},
      { auth: true }
    );
    const current = adminStore.importProgress;
    adminStore.setImportProgress({
      percent: Math.max(current.percent, progress.percent),
      status: progress.status,
      stage: progress.stage === 'idle' ? current.stage : progress.stage
    });
  } catch (error) {
    logError('ADMIN_IMPORT_CSV_PROGRESS', 'GET', error);
  }
}

export function importCsvFile(
  file: File,
  onProgress: (percent: number) => void,
  abortSignal?: AbortSignal
): Promise<CsvImportResult> {
  const config = useRuntimeConfig();
  const auth = useAuthModule();
  const baseURL = String(config.public.apiBase || '').replace(/\/$/, '');

  return new Promise((resolve, reject) => {
    const fail = (error: unknown) => {
      logError('ADMIN_IMPORT_CSV', 'POST', error);
      reject(error);
    };

    try {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${baseURL}/admin/import-csv/`);
      xhr.withCredentials = true;

      if (auth.accessToken?.value) {
        xhr.setRequestHeader('Authorization', `Bearer ${auth.accessToken.value}`);
      }

      xhr.upload.onprogress = (event) => {
        if (!event.lengthComputable) {
          return;
        }
        onProgress(Math.round((event.loaded / event.total) * PERCENT_MAX));
      };

      xhr.upload.onload = () => {
        onProgress(PERCENT_MAX);
      };

      xhr.onload = () => {
        try {
          const payload = JSON.parse(xhr.responseText) as {
            success?: boolean;
            data?: CsvImportResult;
            message?: string;
          };

          if (
            xhr.status >= StatusCodes.OK &&
            xhr.status < StatusCodes.MULTIPLE_CHOICES &&
            payload.success &&
            payload.data
          ) {
            onProgress(PERCENT_MAX);
            resolve(payload.data);
            return;
          }

          fail(new Error(payload.message || 'CSV_IMPORT_FAILED'));
        } catch (error) {
          fail(error);
        }
      };

      xhr.onerror = () => fail(new Error('CSV_IMPORT_FAILED'));
      xhr.onabort = () => reject(new Error('CSV_IMPORT_ABORTED'));

      abortSignal?.addEventListener('abort', () => xhr.abort());

      const formData = new FormData();
      formData.append('file', file);
      xhr.send(formData);
    } catch (error) {
      fail(error);
    }
  });
}

export async function getUserData(): Promise<void> {
  try {
    const appStore = useAppStore();

    const response = await useApi.get<User>('/admin/user', {}, {}, { auth: true });

    if (isNotEmptyObject(response)) {
      appStore.setUserData(response);
    }
  } catch (error) {
    logError('ADMIN_GET_USER_DATA', 'GET', error);
  }
}

export async function getBrands(): Promise<void> {
  const adminStore = useAdminStore();
  try {
    const data = await useApi.get<BrandOption[]>('/admin/brands/', {}, {}, { auth: true });
    adminStore.setBrands(Array.isArray(data) ? data : []);
  } catch (error) {
    logError('ADMIN_GET_BRANDS', 'GET', error);
  }
}

export async function getSectionsForSelect(): Promise<void> {
  const adminStore = useAdminStore();
  try {
    const data = await useApi.get<SectionOption[]>(
      '/admin/sections/options',
      {},
      {},
      { auth: true }
    );

    adminStore.setSectionOptions(Array.isArray(data) ? data : []);
  } catch (error) {
    logError('ADMIN_GET_SECTIONS_FOR_SELECT', 'GET', error);
  }
}

export async function createSection(payload: SectionForm): Promise<void> {
  const adminStore = useAdminStore();
  const appStore = useAppStore();
  adminStore.setLoadingForm(true);
  adminStore.setAddElementTableOptions();
  try {
    const response = await useApi.post<SectionsResponse>(
      '/admin/section/',
      payload,
      {
        sort: adminStore.sort,
        order: adminStore.order,
        limit: adminStore.limit,
        page: adminStore.page
      },
      {},
      { auth: true }
    );

    adminStore.setSectionsData(response);
    adminStore.clearSectionForm();
    appStore.setToastSuccess('toast.sectionAdded');
  } catch (err) {
    logError('ADMIN_CREATE_SECTION', 'POST', err);
  } finally {
    adminStore.resetFormLoading();
  }
}

export async function openEditFormSection(
  id: number,
  adminStore: ReturnType<typeof useAdminStore>
): Promise<void> {
  try {
    const response = await useApi.get<SectionForm>(`/admin/section/${id}/`, {}, {}, { auth: true });

    adminStore.clearSectionForm();
    adminStore.setSectionFormValues(response);
    adminStore.setEditIdNumber(id);
    adminStore.setOpenActionsAside(true);
  } catch (error) {
    logError('ADMIN_GET_SECTION_BY_ID', 'GET', error);
  }
}

export async function openEditFormProduct(
  id: number,
  adminStore: ReturnType<typeof useAdminStore>
): Promise<void> {
  try {
    const response = await useApi.get<ProductForm>(`/admin/product/${id}/`, {}, {}, { auth: true });

    adminStore.clearProductForm();
    adminStore.setProductFormValues(response);
    adminStore.setEditIdNumber(id);
    adminStore.setOpenActionsAside(true);
  } catch (error) {
    logError('ADMIN_GET_PRODUCT_BY_ID', 'GET', error);
  }
}

export async function openEditForm(id: number): Promise<void> {
  const adminStore = useAdminStore();
  const { tableType } = storeToRefs(adminStore);

  if (tableType.value === 'products') {
    await openEditFormProduct(id, adminStore);
  } else {
    await openEditFormSection(id, adminStore);
  }
}

export async function updateSection(id: number, payload: SectionForm): Promise<void> {
  const adminStore = useAdminStore();
  const appStore = useAppStore();
  adminStore.setLoadingForm(true);
  try {
    const response = await useApi.patch<SectionsResponse>(
      `/admin/section/${id}/`,
      payload,
      {
        sort: adminStore.sort,
        order: adminStore.order,
        limit: adminStore.limit,
        page: adminStore.page
      },
      {},
      { auth: true }
    );

    adminStore.setSectionsData(response);
    adminStore.clearSectionForm();
    appStore.setToastSuccess('toast.sectionUpdated');
  } catch (err) {
    logError('ADMIN_UPDATE_SECTION', 'PATCH', err);
  } finally {
    adminStore.resetFormLoading();
  }
}

function buildProductFormData(payload: ProductForm): FormData {
  const formData = new FormData();
  formData.append('title', payload.title);
  formData.append('price', String(payload.price));
  formData.append('section_ids', JSON.stringify(payload.section_ids));
  if (payload.color) {
    formData.append('color', payload.color);
  }
  if (payload.preview_text) {
    formData.append('preview_text', payload.preview_text);
  }
  if (payload.brand_id != null && payload.brand_id > 0) {
    formData.append('brand_id', String(payload.brand_id));
  }
  if ('active' in payload && payload.active !== undefined) {
    formData.append('active', String(payload.active));
  }
  if ('image_ids_to_remove' in payload && payload.image_ids_to_remove?.length) {
    formData.append('image_ids_to_remove', JSON.stringify(payload.image_ids_to_remove));
  }
  if (payload.files?.length) {
    payload.files.forEach((file) => formData.append('images', file));
  }
  return formData;
}

export async function createProduct(payload: ProductForm): Promise<void> {
  const adminStore = useAdminStore();
  const appStore = useAppStore();
  adminStore.setLoadingForm(true);
  adminStore.setAddElementTableOptions();
  try {
    const formData = buildProductFormData(payload);
    const response = await useApi.post<ProductsResponse>(
      '/admin/product/',
      formData,
      {
        sort: adminStore.sort,
        order: adminStore.order,
        limit: adminStore.limit,
        page: adminStore.page
      },
      {},
      { auth: true }
    );

    adminStore.setProductsData(response);
    adminStore.clearProductForm();
    appStore.setToastSuccess('toast.productAdded');
  } catch (err) {
    logError('ADMIN_CREATE_PRODUCT', 'POST', err);
  } finally {
    adminStore.resetFormLoading();
  }
}

export async function updateProduct(id: number, payload: ProductForm): Promise<void> {
  const adminStore = useAdminStore();
  const appStore = useAppStore();
  adminStore.setLoadingForm(true);
  try {
    const formData = buildProductFormData(payload);
    const response = await useApi.patch<ProductsResponse>(
      `/admin/product/${id}/`,
      formData,
      {
        sort: adminStore.sort,
        order: adminStore.order,
        limit: adminStore.limit,
        page: adminStore.page
      },
      {},
      { auth: true }
    );

    adminStore.setProductsData(response);
    adminStore.clearProductForm();
    appStore.setToastSuccess('toast.productUpdated');
  } catch (err) {
    logError('ADMIN_UPDATE_PRODUCT', 'PATCH', err);
  } finally {
    adminStore.resetFormLoading();
  }
}
