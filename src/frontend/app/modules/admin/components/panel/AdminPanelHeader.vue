<template>
  <div class="admin-panel-header">
    <h1 class="admin-panel-header__title">{{ $t('panel.title') }}</h1>
    <div class="admin-panel-header__actions">
      <UIButton
        color="neutral"
        variant="outline"
        :label="reindexButtonLabel"
        :disabled="reindexing"
        @click="onReindex"
      />
      <UIButton
        color="neutral"
        variant="outline"
        :label="$t('panel.importCsv')"
        :disabled="reindexing"
        @click="importModalOpen = true"
      />
      <UIButton color="primary" :label="addButtonLabel" @click="emits('action:open-panel')" />
    </div>
    <AdminImportCsvModal
      :open="importModalOpen"
      @close="importModalOpen = false"
      @imported="onImported"
    />
  </div>
</template>

<script setup lang="ts">
import type { TableType } from '~/modules/admin/types';
import { getReindexProgress, reIndexElastic } from '~/modules/admin/api';
import { useAdminStore } from '~/modules/admin/stores/adminStore';
import AdminImportCsvModal from '../modal/AdminImportCsvModal.vue';

const REINDEX_PROGRESS_POLL_MS = 300;

const props = defineProps<{
  tableType: TableType;
}>();

const emits = defineEmits<{
  (e: 'action:open-panel' | 'action:imported'): void;
}>();

const { t } = useI18n();
const adminStore = useAdminStore();
const { reindexing, reindexPercent } = storeToRefs(adminStore);

const importModalOpen = ref(false);

const addButtonLabel = computed(() =>
  props.tableType === 'products' ? t('panel.addProduct') : t('panel.addSection')
);

const reindexButtonLabel = computed(() =>
  reindexing.value
    ? t('panel.reindexProgress', { percent: reindexPercent.value })
    : t('panel.reindex')
);

const pollReindexProgress = async () => {
  await getReindexProgress();
};

const { pause: stopProgressPolling, resume: startProgressPolling } = useTimeoutPoll(
  pollReindexProgress,
  REINDEX_PROGRESS_POLL_MS,
  { immediate: false }
);

const onReindex = async () => {
  if (reindexing.value) {
    return;
  }

  startProgressPolling();
  try {
    await reIndexElastic();
  } finally {
    stopProgressPolling();
  }
};

const onImported = () => {
  emits('action:imported');
};

onBeforeUnmount(() => {
  stopProgressPolling();
});
</script>

<style scoped lang="scss">
.admin-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 2rem;
}

.admin-panel-header__title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: $admin-text;
}

.admin-panel-header__actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
</style>
