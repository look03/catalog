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
          <UIClose absolute :label="$t('modal.close')" @click="onCancel" />
          <h2 id="admin-import-csv-modal-title" class="admin-import-csv-modal__title">
            {{ $t('importCsv.title') }}
          </h2>
          <AdminFileUpload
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
              :max="PERCENT_MAX"
              color="primary"
              size="md"
              status
            />
          </div>
          <div class="admin-import-csv-modal__actions">
            <UIButton
              color="neutral"
              variant="outline"
              :label="$t('importCsv.cancel')"
              :disabled="processing"
              @click="onCancel"
            />
            <UIButton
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
import { getImportProgress, importCsvFile } from '~/modules/admin/api';
import { useAdminStore } from '~/modules/admin/stores/adminStore';
import { PERCENT_MAX } from '~/utils/constants';

const IMPORT_PROGRESS_POLL_MS = 300;

const props = defineProps<{
  open: boolean;
}>();

const emits = defineEmits<{
  (e: 'close' | 'imported'): void;
}>();

const { t } = useI18n();
const appStore = useAppStore();
const adminStore = useAdminStore();
const { importProgress } = storeToRefs(adminStore);

const selectedFile = ref<File | File[] | null>(null);
const fileError = ref<string>();
const uploading = ref(false);
const processing = ref(false);
const uploadPercent = ref(0);

let abortController: AbortController | null = null;
let sawImportRunning = false;

const busy = computed(() => uploading.value || processing.value);

const progressValue = computed(() =>
  processing.value ? importProgress.value.percent : uploadPercent.value
);

const progressLabel = computed(() => {
  const percent = progressValue.value;
  if (processing.value && importProgress.value.stage === 'reindexing') {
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

const resetState = () => {
  selectedFile.value = null;
  fileError.value = undefined;
  uploading.value = false;
  processing.value = false;
  uploadPercent.value = 0;
  adminStore.resetImportProgress();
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
  await getImportProgress();
  const progress = importProgress.value;
  if (progress.status === 'running') {
    sawImportRunning = true;
    uploading.value = false;
    processing.value = true;
    return;
  }

  if (progress.status === 'done' && sawImportRunning) {
    adminStore.setImportProgress({
      ...progress,
      percent: PERCENT_MAX
    });
  }
};

const { pause: stopProgressPolling, resume: resumeProgressPolling } = useTimeoutPoll(
  pollImportProgress,
  IMPORT_PROGRESS_POLL_MS,
  { immediate: false, immediateCallback: true }
);

const startProgressPolling = () => {
  stopProgressPolling();
  resumeProgressPolling();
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
  adminStore.setImportProgress({
    percent: 0,
    status: 'idle',
    stage: 'importing'
  });
  abortController = new AbortController();
  sawImportRunning = false;
  startProgressPolling();

  try {
    await importCsvFile(
      file,
      (percent) => {
        uploadPercent.value = percent;
        if (percent >= PERCENT_MAX && !processing.value) {
          uploading.value = false;
          processing.value = true;
        }
      },
      abortController.signal
    );

    adminStore.setImportProgress({
      percent: PERCENT_MAX,
      status: 'done',
      stage: importProgress.value.stage
    });
    appStore.setToastSuccess('toast.contentImported');
    emits('imported');
    resetState();
    emits('close');
  } catch (error) {
    if ((error as Error).message !== 'CSV_IMPORT_ABORTED') {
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
  background-color: $color-black-alpha-50;
  padding: 1rem;
}

.admin-import-csv-modal__box {
  position: relative;
  background: $admin-surface;
  border-radius: 12px;
  padding: 1.5rem;
  padding-top: 2.25rem;
  max-width: 32rem;
  width: 100%;
  box-shadow: 0 20px 25px -5px $color-black-alpha-15;
}

.admin-import-csv-modal__title {
  margin: 0 0 1rem;
  font-size: 1.125rem;
  font-weight: 600;
  color: $admin-text;
}

.admin-import-csv-modal__progress {
  margin-top: 1rem;
}

.admin-import-csv-modal__progress-label {
  margin: 0 0 0.5rem;
  font-size: 0.875rem;
  color: $admin-text;
}

.admin-import-csv-modal__progress :deep([data-slot='root']) {
  width: 100%;
}

.admin-import-csv-modal__progress :deep([data-slot='base']) {
  width: 100%;
  height: 0.5rem;
  overflow: hidden;
  border-radius: 999px;
  background: $admin-border;
}

.admin-import-csv-modal__progress :deep([data-slot='indicator']) {
  height: 100%;
  border-radius: 999px;
  background: $admin-success;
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
