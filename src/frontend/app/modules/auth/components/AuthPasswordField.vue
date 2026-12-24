<template>
  <AuthField
    :model-value="modelValue"
    :label="label"
    :type="showPassword ? 'text' : 'password'"
    :required="required"
    :error="error"
    :autocomplete="autocomplete"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <template #trailing>
      <button
        type="button"
        class="auth-password-field__toggle"
        :aria-label="showPassword ? $t('auth.hidePassword') : $t('auth.showPassword')"
        @click="showPassword = !showPassword"
      >
        <PublicSvgIcon :name="showPassword ? 'eye-off' : 'eye'" :size="20" />
      </button>
    </template>
  </AuthField>
</template>

<script setup lang="ts">
defineOptions({ name: 'AuthPasswordField' });

withDefaults(
  defineProps<{
    modelValue?: string;
    label: string;
    required?: boolean;
    error?: string;
    autocomplete?: string;
  }>(),
  {
    modelValue: '',
    required: false,
    error: undefined,
    autocomplete: 'current-password'
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const showPassword = ref(false);
</script>

<style scoped lang="scss">
.auth-password-field__toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 32px;
  height: 32px;
  margin-left: 4px;
  padding: 0;
  border: 0;
  background: transparent;
  color: $store-muted;
  cursor: pointer;
}

.auth-password-field__toggle:hover {
  color: $store-ink;
}
</style>
