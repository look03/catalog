<template>
  <div class="ui-section-tree-select">
    <UIFieldLabel
      v-if="label"
      :label="label"
      class="ui-section-tree-select__label"
      :required="required"
    />
    <AdminPopover
      v-model:open="isOpen"
      mode="click"
      class="ui-section-tree-select__select"
      :dismissible="false"
      :content="popoverContent"
      :ui="popoverUi"
    >
      <UButton
        variant="outline"
        block
        :class="[
          'text-left justify-start',
          { 'ui-section-tree-select__trigger--error': !!props.error }
        ]"
        color="neutral"
        trailing-icon="i-lucide-chevron-down"
      >
        {{ displayText }}
      </UButton>
      <template #content>
        <div class="w-full max-h-80 overflow-y-auto p-1">
          <UTree
            v-model:expanded="expandedKeys"
            :items="treeItems"
            :multiple="props.multiple"
            :get-key="(item: TreeItemWithId) => String(item.id)"
          />
        </div>
        <div v-if="props.multiple" class="mt-2 pt-2 border-t border-default">
          <UButton variant="soft" block size="sm" :label="$t('sectionTree.done')" @click="isOpen = false" />
        </div>
      </template>
    </AdminPopover>
    <Transition name="ui-section-tree-select-error">
      <p v-if="props.error" class="ui-section-tree-select__error" role="alert">
        {{ props.error }}
      </p>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import type { TreeItem } from '@nuxt/ui';
import type { SectionTreeItem } from '~/modules/admin/types';

const popoverContent = { align: 'start' } as const;
const popoverUi = { content: 'w-[var(--reka-popper-anchor-width)]' };

type TreeItemWithId = TreeItem & { id: number };

defineOptions({ name: 'AdminSectionTreeSelect', inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    modelValue?: number | number[];
    label?: string;
    required?: boolean;
    placeholder?: string;
    multiple?: boolean;
    items?: SectionTreeItem[];
    excludeId?: number;
    /** Показывать пункт «Без родителя» (только для формы раздела) */
    showNoParent?: boolean;
    error?: string;
  }>(),
  {
    label: undefined,
    required: false,
    placeholder: undefined,
    error: undefined,
    multiple: false,
    items: () => [],
    excludeId: undefined,
    showNoParent: true
  }
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: number | number[]): void;
}>();

const { t } = useI18n();
const isOpen = ref(false);
const placeholder = computed(() => props.placeholder ?? t('sectionTree.placeholder'));
const noParentLabel = computed(() => t('sectionTree.noParent'));
const toggleJustFired = ref(false);
const expandedKeys = ref<string[]>([]);

const collectExpandableKeys = (items: TreeItemWithId[]): string[] => {
  const keys: string[] = [];
  for (const item of items) {
    if (item.children?.length) {
      keys.push(String(item.id));
      keys.push(...collectExpandableKeys(item.children as TreeItemWithId[]));
    }
  }
  return keys;
};

const hasChildren = (id: number): boolean => {
  return props.items?.some((i) => i.parentSectionId === id) ?? false;
};

const displayText = computed(() => {
  if (props.multiple) {
    const ids = props.modelValue as number[] | undefined;
    if (!ids?.length) return placeholder.value;
    return ids
      .map((id) => {
        if (id === 0) return noParentLabel.value;
        const item = props.items?.find((i) => i.id === id);
        return item?.title ?? item?.name ?? String(id);
      })
      .join(', ');
  }
  if (props.modelValue === undefined || props.modelValue === null) {
    return placeholder.value;
  }
  if (props.modelValue === 0) {
    return noParentLabel.value;
  }
  const item = props.items.find((i) => i.id === props.modelValue);
  return item?.title ?? item?.name ?? placeholder.value;
});

const buildTree = (
  items: typeof props.items,
  parentId: number | null,
  excludeId: number | undefined,
  selectHandler: (id: number) => void
): TreeItemWithId[] => {
  const filtered = items.filter(
    (s) =>
      (s.parentSectionId ?? null) === parentId && (excludeId === undefined || s.id !== excludeId)
  );
  filtered.sort((a, b) => (a.title ?? a.name).localeCompare(b.title ?? b.name));

  const result: TreeItemWithId[] = [];
  for (const s of filtered) {
    const children = buildTree(items, s.id, excludeId, selectHandler);
    const hasChildren = children.length > 0;
    result.push({
      id: s.id,
      label: s.title ?? s.name,
      defaultExpanded: true,
      onToggle: () => {
        toggleJustFired.value = true;
        nextTick(() => {
          toggleJustFired.value = false;
        });
      },
      onSelect: () => {
        if (toggleJustFired.value) return;
        selectHandler(s.id);
      },
      ...(hasChildren ? { children } : {})
    });
  }
  return result;
};

const handleSelect = (id: number) => {
  if (props.multiple) {
    const current = (props.modelValue as number[]) ?? [];
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    emit('update:modelValue', next);
  } else {
    emit('update:modelValue', id);
    isOpen.value = false;
  }
};

/** Обёртка: при клике по метке (не по стрелке) восстанавливаем раскрытие узла с потомками */
const createSelectHandler = (): ((id: number) => void) => {
  return (id: number) => {
    if (!toggleJustFired.value && hasChildren(id)) {
      nextTick(() => {
        expandedKeys.value = [...new Set([...expandedKeys.value, String(id)])];
      });
    }
    handleSelect(id);
  };
};

const treeItems = computed(() => {
  const sections = buildTree(props.items, null, props.excludeId, createSelectHandler());
  if (!props.showNoParent) return sections;
  const noParent: TreeItemWithId = {
    id: 0,
    label: noParentLabel.value,
    onToggle: () => {
      toggleJustFired.value = true;
      nextTick(() => {
        toggleJustFired.value = false;
      });
    },
    onSelect: () => {
      if (toggleJustFired.value) return;
      handleSelect(0);
    }
  };
  return [noParent, ...sections];
});

watch(
  () => [isOpen.value, treeItems.value] as const,
  () => {
    if (isOpen.value && treeItems.value.length) {
      expandedKeys.value = collectExpandableKeys(treeItems.value);
      if (props.showNoParent) {
        expandedKeys.value = ['0', ...expandedKeys.value];
      }
    }
  },
  { immediate: true }
);
</script>

<style scoped lang="scss">
.ui-section-tree-select {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;

  &__label {
    margin-bottom: 8px;
  }

  &__trigger--error {
    border-color: $admin-error;
    outline-color: $admin-error;
  }

  &__error {
    margin: 0 4px;
    font-size: 12px;
    line-height: 16px;
    color: $admin-error;
  }
}

.ui-section-tree-select-error-enter-active,
.ui-section-tree-select-error-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.ui-section-tree-select-error-enter-from,
.ui-section-tree-select-error-leave-to {
  opacity: 0;
  transform: translateY(-0.25rem);
}
</style>
