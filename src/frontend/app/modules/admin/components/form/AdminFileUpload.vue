<template>
  <div class="ui-field">
    <UIFieldLabel v-if="label" :label="label" :required="required" />
    <div class="ui-file-upload__area" :class="{ 'ui-file-upload__area--error': !!props.error }">
      <div v-if="props.existingItems?.length" class="ui-file-upload__existing">
        <div
          v-for="item in props.existingItems"
          :key="item.id"
          class="ui-file-upload__existing-item"
          @mouseenter="hoveredId = item.id"
          @mouseleave="hoveredId = null"
        >
          <div class="ui-file-upload__existing-thumb-wrap">
            <img
              :src="item.url"
              :alt="$t('fileUpload.imageAlt', { id: item.id })"
              class="ui-file-upload__existing-thumb"
            />
          </div>
          <button
            v-if="props.removableExisting"
            type="button"
            class="ui-file-upload__existing-remove"
            :aria-label="removeLabel"
            @click="emit('remove-existing', item.id)"
          >
            ×
          </button>
          <Transition name="ui-file-upload__preview">
            <div v-show="hoveredId === item.id" class="ui-file-upload__existing-preview">
              <img
                :src="item.url"
                :alt="$t('fileUpload.imageAlt', { id: item.id })"
                class="ui-file-upload__existing-preview-img"
              />
            </div>
          </Transition>
        </div>
      </div>
      <UFileUpload
        v-model="model"
        :accept="props.accept"
        :multiple="props.multiple"
        variant="area"
        :layout="props.layout"
        :position="props.layout === 'list' ? 'inside' : undefined"
        class="ui-file-upload"
        v-bind="$attrs"
      >
        <template #file-size="{ file }">
          {{ formatSelectedFileSize(file.size) }}
        </template>
      </UFileUpload>
    </div>
    <div v-if="formatsHint || formatList.length" class="ui-file-upload__formats">
      <p v-if="formatsHint" class="ui-file-upload__hint">{{ formatsHint }}</p>
      <div v-else class="ui-file-upload__badges">
        <span class="ui-file-upload__badges-label">{{ $t('fileUpload.formats') }}</span>
        <span v-for="ext in formatList" :key="ext" class="ui-file-upload__badge">{{ ext }}</span>
      </div>
    </div>
    <Transition name="ui-file-upload-error">
      <p v-if="props.error" class="ui-file-upload__error" role="alert">{{ props.error }}</p>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import type { ExistingUploadItem } from '~/modules/admin/types';
import {
  BYTES_IN_KILOBYTE,
  BYTES_IN_MEGABYTE,
  KILOBYTE_DECIMAL_LIMIT
} from '~/utils/constants';

defineOptions({ name: 'AdminFileUpload', inheritAttrs: false });

const ACCEPT = '.jpg,.jpeg,.webp,.pdf,.gif,.png';

const props = withDefaults(
  defineProps<{
    modelValue?: File[] | File | null;
    label?: string;
    required?: boolean;
    /** Строка accept для input (по умолчанию: jpg, jpeg, webp, pdf, gif, png) */
    accept?: string;
    multiple?: boolean;
    /** list показывает имя и размер выбранного файла */
    layout?: 'list' | 'grid';
    /** Текст подсказки с форматами (если не задан — выводятся бейджи по accept) */
    formatsHint?: string;
    /** Существующие изображения для режима редактирования (отображаются в uploader) */
    existingItems?: ExistingUploadItem[];
    /** Показывать кнопку удаления у существующих */
    removableExisting?: boolean;
    /** aria-label для кнопки удаления */
    removeLabel?: string;
    error?: string;
  }>(),
  {
    label: undefined,
    required: false,
    error: undefined,
    accept: ACCEPT,
    multiple: true,
    layout: 'grid',
    formatsHint: undefined,
    existingItems: () => [],
    removableExisting: true,
    removeLabel: undefined
  }
);

const { t } = useI18n();
const removeLabel = computed(() => props.removeLabel ?? t('modal.delete'));

const emit = defineEmits<{
  (e: 'remove-existing', id: number): void;
}>();

const model = defineModel<File[] | File | null>({ default: null });

const hoveredId = ref<number | null>(null);

const formatList = computed(() => {
  if (props.formatsHint !== undefined && props.formatsHint !== '') {
    return [];
  }
  return (
    props.accept
      ?.split(',')
      .map((s) => s.trim().replace(/^\./, '').toUpperCase())
      .filter(Boolean) ?? []
  );
});

const formatsHint = computed(() =>
  props.formatsHint !== undefined && props.formatsHint !== '' ? props.formatsHint : ''
);

const formatSelectedFileSize = (bytes?: number) => {
  if (bytes == null) {
    return '';
  }
  if (bytes < BYTES_IN_KILOBYTE) {
    return t('fileUpload.bytes', { size: bytes });
  }
  if (bytes < BYTES_IN_MEGABYTE) {
    const kilobytes = bytes / BYTES_IN_KILOBYTE;
    return t('fileUpload.kilobytes', {
      size: kilobytes < KILOBYTE_DECIMAL_LIMIT ? kilobytes.toFixed(1) : Math.round(kilobytes)
    });
  }
  return t('fileUpload.megabytes', { size: (bytes / BYTES_IN_MEGABYTE).toFixed(1) });
};
</script>

<style scoped lang="scss">
.ui-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.ui-file-upload__area {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 0.75rem;
  min-height: 8rem;
  padding: 1rem;
  border: 2px dashed $admin-border-strong;
  border-radius: 0.5rem;
  background: $admin-bg;

  &--error {
    border-color: $admin-error;
    background: color-mix(in srgb, $admin-error 6%, transparent);
  }
}

.ui-file-upload__error {
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  color: $admin-error;
}

.ui-file-upload-error-enter-active,
.ui-file-upload-error-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.ui-file-upload-error-enter-from,
.ui-file-upload-error-leave-to {
  opacity: 0;
  transform: translateY(-0.25rem);
}

.ui-file-upload__area :deep(.ui-file-upload) {
  flex: 1 1 auto;
  min-width: 12rem;
}

.ui-file-upload__existing {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.ui-file-upload__existing-item {
  position: relative;
  flex: 0 0 auto;
  width: 5rem;
  height: 5rem;
  border-radius: 0.375rem;
  overflow: visible;
  border: 1px solid $admin-border;
}

.ui-file-upload__existing-thumb-wrap {
  position: absolute;
  inset: 0;
  border-radius: 0.25rem;
  overflow: hidden;
}

.ui-file-upload__existing-preview {
  position: absolute;
  bottom: calc(100% + 0.5rem);
  left: 50%;
  transform: translateX(-50%);
  z-index: 50;
  padding: 0.5rem;
  background: $color-white;
  border-radius: 0.5rem;
  box-shadow:
    0 10px 25px -5px $color-black-alpha-15,
    0 8px 10px -6px $color-black-alpha-10;
  pointer-events: none;
}

/* первый элемент в каждой строке (3 в ряд) — сдвиг выпадающего окна вправо */
.ui-file-upload__existing-item:nth-child(3n + 1) .ui-file-upload__existing-preview,
.ui-file-upload__existing-item:first-child .ui-file-upload__existing-preview {
  left: 0;
  transform: translateX(2rem);
}

.ui-file-upload__existing-preview-img {
  display: block;
  max-width: 20rem;
  max-height: 20rem;
  width: auto;
  height: auto;
  object-fit: contain;
}

.ui-file-upload__preview-enter-active,
.ui-file-upload__preview-leave-active {
  transition: opacity 0.15s ease;
}

.ui-file-upload__preview-enter-from,
.ui-file-upload__preview-leave-to {
  opacity: 0;
}

.ui-file-upload__existing-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.ui-file-upload__existing-remove {
  position: absolute;
  top: 0.25rem;
  right: 0.25rem;
  width: 1.25rem;
  height: 1.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  font-size: 1rem;
  line-height: 1;
  color: $color-white;
  background: $color-black-alpha-60;
  border: none;
  border-radius: 0.25rem;
  cursor: pointer;
}

.ui-file-upload__existing-remove:hover {
  background: $admin-error-soft;
}

.ui-file-upload__formats {
  margin-top: 0.25rem;
}

.ui-file-upload__hint {
  margin: 0;
  font-size: 0.8125rem;
  color: $admin-muted;
  line-height: 1.4;
}

.ui-file-upload__badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem 0.5rem;
}

.ui-file-upload__badges-label {
  font-size: 0.75rem;
  font-weight: 500;
  color: $admin-muted;
  letter-spacing: 0.01em;
}

.ui-file-upload__badge {
  display: inline-block;
  padding: 0.2em 0.5em;
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: $admin-primary-alt;
  background: color-mix(in srgb, $admin-primary-alt 12%, transparent);
  border-radius: 6px;
}
</style>
