<template>
  <label class="public-field">
    <span>{{ label }}</span>
    <input
      :value="modelValue"
      :type="type"
      :inputmode="inputmode"
      :min="min"
      :max="max"
      @input="onInput"
    />
  </label>
</template>

<script setup lang="ts">
defineOptions({ name: 'PublicField' });

withDefaults(
  defineProps<{
    modelValue?: string;
    label: string;
    type?: string;
    inputmode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url';
    min?: number;
    max?: number;
  }>(),
  {
    modelValue: '',
    type: 'text',
    inputmode: undefined,
    min: undefined,
    max: undefined
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const onInput = (event: Event) => {
  emit('update:modelValue', (event.target as HTMLInputElement).value);
};
</script>

<style scoped lang="scss">
.public-field {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-height: 48px;
  padding: 8px 10px;
  background: $store-bg;
  color: $store-muted;
  font-size: 12px;
}

.public-field input {
  width: 100%;
  border: 0;
  background: transparent;
  color: $store-ink;
  font: 400 14px/1.2 var(--store-font);
}
</style>
