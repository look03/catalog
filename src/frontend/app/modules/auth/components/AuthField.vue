<template>
  <label class="auth-field" :class="{ 'auth-field--error': error }">
    <span class="auth-field__label">
      {{ label }}
      <span v-if="required" class="auth-field__required" aria-hidden="true">*</span>
    </span>
    <span class="auth-field__control">
      <input
        :id="inputId"
        class="auth-field__input"
        :type="type"
        :value="modelValue ?? ''"
        :required="required"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error ? errorId : undefined"
        :autocomplete="autocomplete"
        @input="onInput"
      />
      <slot name="trailing" />
    </span>
    <span
      :id="errorId"
      class="auth-field__error"
      :class="{ 'auth-field__error--visible': error }"
      :role="error ? 'alert' : undefined"
    >{{ error || '\u00a0' }}</span>
  </label>
</template>

<script setup lang="ts">
defineOptions({ name: 'AuthField' });

withDefaults(
  defineProps<{
    modelValue?: string;
    label: string;
    type?: string;
    required?: boolean;
    error?: string;
    autocomplete?: string;
  }>(),
  {
    modelValue: '',
    type: 'text',
    required: false,
    error: undefined,
    autocomplete: undefined
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const inputId = useId();
const errorId = `${inputId}-error`;

const onInput = (event: Event) => {
  emit('update:modelValue', (event.target as HTMLInputElement).value);
};
</script>

<style scoped lang="scss">
.auth-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.auth-field__label {
  color: $store-ink;
  font-size: 14px;
  font-weight: 700;
}

.auth-field__required {
  color: $store-accent;
}

.auth-field__control {
  display: flex;
  align-items: center;
  min-height: 48px;
  padding: 0 12px;
  background: $store-bg;
}

.auth-field__input {
  flex: 1;
  min-width: 0;
  height: 48px;
  border: 0;
  background: transparent;
  color: $store-ink;
  font: 400 16px/1.2 var(--store-font);
}

.auth-field__input:focus {
  outline: none;
}

.auth-field--error .auth-field__control {
  box-shadow: inset 0 0 0 1px $store-accent;
}

.auth-field__error {
  min-height: 17px;
  color: $store-accent;
  font-size: 13px;
  line-height: 1.3;
  visibility: hidden;
}

.auth-field__error--visible {
  visibility: visible;
}
</style>
