<template>
  <div class="admin-panel-header">
    <h1 class="admin-panel-header__title">{{ $t('panel.title') }}</h1>
    <div class="admin-panel-header__actions">
      <UiButton
        color="neutral"
        variant="outline"
        :label="reindexButtonLabel"
        :disabled="reindexing"
        @click="onReindex"
      />
      <UiButton
        color="neutral"
        variant="outline"
        :label="$t('panel.importCsv')"
        :disabled="reindexing"
        @click="importModalOpen = true"
      />
      <UiButton color="primary" :label="addButtonLabel" @click="emits('action:open-panel')" />
    </div>
    <AdminImportCsvModal
      :open="importModalOpen"
      @close="importModalOpen = false"
      @imported="onImported"
    />
  </div>
</template>

<script setup lang="ts">
import type { TableType } from '../types';
import { getReindexProgress, reIndexElastic } from '../api';
import AdminImportCsvModal from './AdminImportCsvModal.vue';

const props = defineProps<{
  tableType: TableType;
}>();

const emits = defineEmits<{
  (e: 'action:open-panel' | 'action:imported'): void;
}>();

const { t } = useI18n();

const reindexing = ref(false);
const reindexPercent = ref(0);
const importModalOpen = ref(false);

const addButtonLabel = computed(() =>
  props.tableType === 'products' ? t('panel.addProduct') : t('panel.addSection')
);

const reindexButtonLabel = computed(() =>
  reindexing.value
    ? t('panel.reindexProgress', { percent: reindexPercent.value })
    : t('panel.reindex')
);

let progressTimer: ReturnType<typeof setInterval> | null = null;

const stopProgressPolling = () => {
  if (progressTimer) {
    clearInterval(progressTimer);
    progressTimer = null;
  }
};

const pollReindexProgress = async () => {
  try {
    const progress = await getReindexProgress();
    reindexPercent.value = progress.percent;
  } catch (error) {
    logError('ADMIN_REINDEX_PROGRESS', 'GET', error);
  }
};

const onReindex = async () => {
  if (reindexing.value) {
    return;
  }

  reindexing.value = true;
  reindexPercent.value = 0;
  progressTimer = setInterval(() => {
    void pollReindexProgress();
  }, 300);

  try {
    await reIndexElastic();
    reindexPercent.value = 100;
  } catch (error) {
    logError('ADMIN_REINDEX', 'POST', error);
  } finally {
    stopProgressPolling();
    reindexing.value = false;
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
  color: var(--ui-text, #334155);
}

.admin-panel-header__actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
</style>
