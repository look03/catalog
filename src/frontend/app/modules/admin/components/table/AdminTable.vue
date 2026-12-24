<template>
  <AdminTablePagination
    card-class="admin-table"
    :data="tableData ?? []"
    :columns="columns"
    :total="total"
    :limit="props.limit"
    :page="props.page"
    @action:change-page="emits('action:change-page', $event)"
    @action:change-limit="emits('action:change-limit', $event)"
  >
    <template #select-header>
      <UCheckbox
        :model-value="selectAllState"
        :aria-label="t('tableActions.selectAll')"
        @update:model-value="onToggleSelectAll"
      />
    </template>
    <template #select-cell="{ row }">
      <UCheckbox
        :model-value="isSelected((row.original as CatalogProduct | CatalogSection).id)"
        :aria-label="t('tableActions.selectRow')"
        @update:model-value="
          onToggleRow((row.original as CatalogProduct | CatalogSection).id, $event)
        "
      />
    </template>
    <template #icons-cell="{ row }">
      <div class="admin-table__actions">
        <AdminPopover mode="click" :content="actionsPopoverContent">
          <UIButton
            color="neutral"
            variant="ghost"
            size="xs"
            icon="i-lucide-menu"
            class="admin-table__action-btn admin-table__actions-trigger"
            :title="t('tableActions.tooltipMenu')"
          />
          <template #content="{ close }">
            <div class="admin-table__action-menu">
              <UIButton
                v-if="props.tableType === 'sections'"
                color="neutral"
                variant="ghost"
                size="sm"
                icon="i-lucide-package"
                class="admin-table__action-btn admin-table__action-menu-item"
                :name="t('panel.sectionProducts')"
                :title="t('tableActions.tooltipSectionProducts')"
                @click="
                  close?.();
                  emits('action:show-section-products', (row.original as CatalogSection).id);
                "
              />
              <UIButton
                color="neutral"
                variant="ghost"
                size="sm"
                icon="i-lucide-pencil"
                class="admin-table__action-btn admin-table__action-menu-item"
                :name="t('tableActions.tooltipEdit')"
                :title="t('tableActions.tooltipEdit')"
                @click="
                  close?.();
                  emits(
                    'action:show-edit-form',
                    (row.original as CatalogProduct | CatalogSection).id
                  );
                "
              />
              <UIButton
                color="neutral"
                variant="ghost"
                size="sm"
                icon="i-lucide-x"
                class="admin-table__action-btn admin-table__action-menu-item admin-table__action-btn--delete"
                :name="t('tableActions.tooltipDelete')"
                :title="t('tableActions.tooltipDelete')"
                @click="
                  close?.();
                  emits('action:delete', row.original as CatalogProduct | CatalogSection);
                "
              />
            </div>
          </template>
        </AdminPopover>
      </div>
    </template>
    <template #[`paths-cell`]="{ row }">
      <div class="flex flex-col">
        <AdminAppLink
          v-for="(item, key) in (row.original as CatalogProduct).paths"
          :key="`${key}-link`"
          :to="item"
          :name="item"
        />
      </div>
    </template>
    <template #[`sections-cell`]="{ row }">
      <div class="flex flex-col">
        <AdminAppLink
          v-for="(item, key) in (row.original as CatalogProduct).sections"
          :key="`${key}-link`"
          :to="item.path"
          :name="item.name"
        />
      </div>
    </template>
    <template #[`parentSection-cell`]="{ row }">
      <div v-if="(row.original as CatalogSection).parentSection" class="flex flex-col">
        <AdminAppLink
          :to="(row.original as CatalogSection).parentSection?.path"
          :name="(row.original as CatalogSection).parentSection?.name"
        />
      </div>
    </template>
  </AdminTablePagination>
</template>

<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui';
import type {
  CatalogProduct,
  CatalogSection,
  OrderType,
  ProductHeaders,
  SectionHeaders,
  Sort,
  SortType,
  TableType
} from '~/modules/admin/types';
import { ADMIN_DEFAULT_PAGE } from '~/utils/constants';

const ACTIONS_POPOVER_SIDE_OFFSET = 4;
const actionsPopoverContent = {
  align: 'end',
  side: 'bottom',
  sideOffset: ACTIONS_POPOVER_SIDE_OFFSET
} as const;

const UButton = resolveComponent('UButton');
const emits = defineEmits<{
  (
    e:
      | 'action:change-page'
      | 'action:show-edit-form'
      | 'action:change-limit'
      | 'action:show-section-products',
    value: number
  ): void;
  (e: 'action:change-sort', payload: Sort): void;
  (e: 'action:delete', row: CatalogProduct | CatalogSection): void;
  (e: 'action:toggle-row', id: number, selected: boolean): void;
  (e: 'action:toggle-all', selected: boolean): void;
}>();

const props = withDefaults(
  defineProps<{
    tableData?: CatalogProduct[] | CatalogSection[] | undefined;
    tableHeaders?: ProductHeaders | SectionHeaders | undefined;
    total?: number;
    limit?: number;
    page?: number;
    sort?: SortType;
    order?: OrderType;
    /** Режим таблицы: для разделов показывается кнопка перехода к товарам раздела */
    tableType?: TableType;
    selectedIds?: number[];
  }>(),
  {
    tableData: undefined,
    tableHeaders: undefined,
    total: 0,
    limit: 0,
    page: ADMIN_DEFAULT_PAGE,
    sort: 'id',
    order: 'asc',
    tableType: 'products',
    selectedIds: () => []
  }
);

const { t } = useI18n();

const sortedColumn = ref('');

const pageIds = computed(() => (props.tableData ?? []).map((row) => row.id));

const selectedOnPageCount = computed(
  () => pageIds.value.filter((id) => props.selectedIds.includes(id)).length
);

const selectAllState = computed<boolean | 'indeterminate'>(() => {
  if (!pageIds.value.length || selectedOnPageCount.value === 0) {
    return false;
  }
  if (selectedOnPageCount.value === pageIds.value.length) {
    return true;
  }
  return 'indeterminate';
});

const isSelected = (id: number) => props.selectedIds.includes(id);

const onToggleRow = (id: number, value: boolean | 'indeterminate') => {
  emits('action:toggle-row', id, value === true);
};

const onToggleSelectAll = (value: boolean | 'indeterminate') => {
  emits('action:toggle-all', value === true);
};

const columns = computed<TableColumn<object, unknown>[]>(() => {
  const headers = Object.entries(props.tableHeaders || {}).map(([key, header]) => {
    if (['id', 'active', 'name', 'createdAt', 'updatedAt'].includes(key)) {
      const isSorted = sortedColumn.value === key;

      return {
        accessorKey: key,
        header: () => {
          return h(
            UButton,
            {
              color: 'neutral',
              variant: 'ghost',
              class: 'admin-table__sort-btn',
              onClick: () => {
                if (props.order === 'asc' && sortedColumn.value === key) {
                  sortedColumn.value = '';
                  emits('action:change-sort', { sort: 'id' as SortType, order: 'asc' });
                  return;
                }

                emits('action:change-sort', {
                  sort: key as SortType,
                  order: props.order === 'asc' && !sortedColumn.value ? 'desc' : 'asc'
                });
                sortedColumn.value = key;
              }
            },
            {
              default: () => [
                header,
                h('span', { class: 'admin-table__sort' }, [
                  h(
                    'span',
                    {
                      class: [
                        'admin-table__sort-arrow',
                        'admin-table__sort-arrow--up',
                        isSorted && props.order === 'asc' && 'admin-table__sort-arrow--active'
                      ]
                    },
                    '▲'
                  ),
                  h(
                    'span',
                    {
                      class: [
                        'admin-table__sort-arrow',
                        'admin-table__sort-arrow--down',
                        isSorted && props.order === 'desc' && 'admin-table__sort-arrow--active'
                      ]
                    },
                    '▼'
                  )
                ])
              ]
            }
          );
        }
      };
    }

    return {
      accessorKey: key,
      header: header as string
    };
  });

  headers.unshift(
    {
      accessorKey: 'select',
      header: ''
    },
    {
      accessorKey: 'icons',
      header: ''
    }
  );

  return headers;
});
</script>

<style scoped lang="scss">
$border: $admin-border;
$hover-bg: $admin-hover;

:deep(.admin-table) {
  border-radius: 12px;
  border: 1px solid $border;
  background: $color-white;
  box-shadow:
    0 1px 2px $color-black-alpha-04,
    0 4px 12px $color-black-alpha-04;
  overflow: hidden;
}

.admin-table__actions {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.admin-table__action-menu {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.35rem;
  min-width: 10.5rem;
}

.admin-table__action-menu-item {
  width: 100%;
  justify-content: flex-start;
}

.admin-table__action-btn {
  padding: 0.4rem;
  border-radius: 8px;
  border: 1px solid transparent;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease,
    transform 0.15s ease;

  &:hover {
    background: $admin-hover;
    border-color: $admin-border;
    transform: scale(1.05);
  }

  &--delete:hover {
    background: $admin-danger-bg;
    border-color: $admin-danger-border;
  }
}
</style>
