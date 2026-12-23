<template>
  <Teleport to="body">
    <Transition name="admin-import-csv-modal">
      <div
        v-if="open"
        class="admin-import-csv-modal__overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-import-csv-modal-title"
        @click.self="onCancel"
      >
        <div class="admin-import-csv-modal__box">
          <UiClose @click="onCancel" />
          <h2 id="admin-import-csv-modal-title" class="admin-import-csv-modal__title">
            {{ $t('importCsv.title') }}
          </h2>
          <UiFileUpload
            v-model="selectedFile"
            accept=".csv,text/csv"
            :multiple="false"
            layout="list"
            formats-hint="CSV"
            :error="fileError"
          />
          <div v-if="busy" class="admin-import-csv-modal__progress">
            <p class="admin-import-csv-modal__progress-label">
              {{ progressLabel }}
            </p>
            <UProgress
              :model-value="progressValue"
              :max="100"
              color="primary"
              size="md"
              status
            />
          </div>
          <div class="admin-import-csv-modal__actions">
            <UiButton
              color="neutral"
              variant="outline"
              :label="$t('importCsv.cancel')"
              :disabled="processing"
              @click="onCancel"
            />
            <UiButton
              color="primary"
              :label="$t('importCsv.upload')"
              :disabled="busy"
              @click="onUpload"
            />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import UiClose from '~/components/ui/UiClose.vue';
import { getImportProgress, importCsvFile } from '../api';
import type { ImportProgress } from '../api';

const props = defineProps<{
  open: boolean;
}>();

const emits = defineEmits<{
  (e: 'close' | 'imported'): void;
}>();

const { t } = useI18n();
const appStore = useAppStore();

const selectedFile = ref<File | File[] | null>(null);
const fileError = ref<string>();
const uploading = ref(false);
const processing = ref(false);
const uploadPercent = ref(0);
const importPercent = ref(0);
const importStage = ref<ImportProgress['stage']>('idle');

let abortController: AbortController | null = null;
let progressTimer: ReturnType<typeof setInterval> | null = null;
let sawImportRunning = false;

const busy = computed(() => uploading.value || processing.value);

const progressValue = computed(() =>
  processing.value ? importPercent.value : uploadPercent.value
);

const progressLabel = computed(() => {
  const percent = progressValue.value;
  if (processing.value && importStage.value === 'reindexing') {
    return `${t('importCsv.reindexing')} ${t('importCsv.progress', { percent })}`;
  }
  if (processing.value) {
    return `${t('importCsv.importing')} ${t('importCsv.progress', { percent })}`;
  }
  return `${t('importCsv.uploading')} ${t('importCsv.progress', { percent })}`;
});

const currentFile = computed(() => {
  if (Array.isArray(selectedFile.value)) {
    return selectedFile.value[0] ?? null;
  }
  return selectedFile.value;
});

const stopProgressPolling = () => {
  if (progressTimer) {
    clearInterval(progressTimer);
    progressTimer = null;
  }
};

const resetState = () => {
  selectedFile.value = null;
  fileError.value = undefined;
  uploading.value = false;
  processing.value = false;
  uploadPercent.value = 0;
  importPercent.value = 0;
  importStage.value = 'idle';
  abortController = null;
  sawImportRunning = false;
  stopProgressPolling();
};

const onCancel = () => {
  if (processing.value) {
    return;
  }
  abortController?.abort();
  resetState();
  emits('close');
};

const pollImportProgress = async () => {
  try {
    const progress = await getImportProgress();
    if (progress.status === 'running') {
      sawImportRunning = true;
      importPercent.value = Math.max(importPercent.value, progress.percent);
      importStage.value = progress.stage === 'idle' ? importStage.value : progress.stage;
      uploading.value = false;
      processing.value = true;
      return;
    }

    if (progress.status === 'done' && sawImportRunning) {
      importPercent.value = 100;
    }
  } catch (error) {
    logError('ADMIN_IMPORT_CSV_PROGRESS', 'GET', error);
  }
};

const startProgressPolling = () => {
  stopProgressPolling();
  progressTimer = setInterval(() => {
    void pollImportProgress();
  }, 300);
  void pollImportProgress();
};

const onUpload = async () => {
  const file = currentFile.value;
  if (!file) {
    fileError.value = t('importCsv.fileRequired');
    return;
  }

  fileError.value = undefined;
  uploading.value = true;
  processing.value = false;
  uploadPercent.value = 0;
  importPercent.value = 0;
  importStage.value = 'importing';
  abortController = new AbortController();
  sawImportRunning = false;
  startProgressPolling();

  try {
    await importCsvFile(
      file,
      (percent) => {
        uploadPercent.value = percent;
        if (percent >= 100 && !processing.value) {
          uploading.value = false;
          processing.value = true;
        }
      },
      abortController.signal
    );

    importPercent.value = 100;
    appStore.setToastSuccess('toast.contentImported');
    emits('imported');
    resetState();
    emits('close');
  } catch (error) {
    if ((error as Error).message !== 'CSV_IMPORT_ABORTED') {
      logError('ADMIN_IMPORT_CSV', 'POST', error);
      appStore.setToastError('auth.serverError');
    }
    uploading.value = false;
    processing.value = false;
    stopProgressPolling();
  }
};

watch(
  () => props.open,
  (open) => {
    if (!open) {
      resetState();
    }
  }
);

onBeforeUnmount(() => {
  abortController?.abort();
  stopProgressPolling();
});
</script>

<style scoped lang="scss">
.admin-import-csv-modal__overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.5);
  padding: 1rem;
}

.admin-import-csv-modal__box {
  position: relative;
  background: var(--ui-bg, #fff);
  border-radius: 12px;
  padding: 1.5rem;
  padding-top: 2.25rem;
  max-width: 32rem;
  width: 100%;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.15);
}

.admin-import-csv-modal__title {
  margin: 0 0 1rem;
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--ui-text, #334155);
}

.admin-import-csv-modal__progress {
  margin-top: 1rem;
}

.admin-import-csv-modal__progress-label {
  margin: 0 0 0.5rem;
  font-size: 0.875rem;
  color: var(--ui-text, #334155);
}

.admin-import-csv-modal__progress :deep([data-slot='root']) {
  width: 100%;
}

.admin-import-csv-modal__progress :deep([data-slot='base']) {
  width: 100%;
  height: 0.5rem;
  overflow: hidden;
  border-radius: 999px;
  background: var(--ui-color-gray-200, #e2e8f0);
}

.admin-import-csv-modal__progress :deep([data-slot='indicator']) {
  height: 100%;
  border-radius: 999px;
  background: var(--ui-color-primary, #22c55e);
}

.admin-import-csv-modal__actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.25rem;
}

.admin-import-csv-modal-enter-active,
.admin-import-csv-modal-leave-active {
  transition: opacity 0.2s ease;
}

.admin-import-csv-modal-enter-from,
.admin-import-csv-modal-leave-to {
  opacity: 0;
}
</style>
