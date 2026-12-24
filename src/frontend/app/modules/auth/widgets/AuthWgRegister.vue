<template>
  <div class="wg-register">
    <form class="wg-register__form" @submit.prevent="handleRegister">
      <AuthField
        :model-value="registerEmail"
        :label="$t('email')"
        type="email"
        required
        autocomplete="email"
        :error="emailError"
        @update:model-value="onEmailUpdate"
      />
      <AuthPasswordField
        :model-value="registerPassword"
        :label="$t('password')"
        required
        autocomplete="new-password"
        :error="passwordError"
        @update:model-value="onPasswordUpdate"
      />
      <AuthPasswordField
        :model-value="registerPasswordConfirm"
        :label="$t('register.confirmPassword')"
        required
        autocomplete="new-password"
        :error="confirmError"
        @update:model-value="onConfirmUpdate"
      />
      <PublicButton class="wg-register__submit" type="submit">{{ $t('register.toRegister') }}</PublicButton>
    </form>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useAuthStore } from '../stores/authStore';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const PASSWORD_HAS_LETTER = /[a-zA-Z]/;
const PASSWORD_HAS_DIGIT = /\d/;

const { t } = useI18n();
const { register } = useAuthModule();
const authStore = useAuthStore();
const { registerError: storeRegisterError } = storeToRefs(authStore);

const registerEmail = ref('');
const registerPassword = ref('');
const registerPasswordConfirm = ref('');
const submitted = ref(false);

const emailError = computed(() => {
  if (storeRegisterError?.value === 'auth.emailExists') {
    return t('auth.emailExists');
  }
  if (!submitted.value) {
    return undefined;
  }
  if (!registerEmail.value.trim()) {
    return t('auth.emailRequired');
  }
  if (!EMAIL_REGEX.test(registerEmail.value.trim())) {
    return t('auth.emailInvalid');
  }
  return undefined;
});

const passwordError = computed(() => {
  if (!submitted.value) {
    return undefined;
  }

  if (!registerPassword.value) {
    return t('auth.passwordRequired');
  }
  if (registerPassword.value.length < MIN_PASSWORD_LENGTH) {
    return t('auth.passwordMinLength');
  }
  if (
    !PASSWORD_HAS_LETTER.test(registerPassword.value) ||
    !PASSWORD_HAS_DIGIT.test(registerPassword.value)
  ) {
    return t('auth.passwordComplex');
  }

  return undefined;
});

const confirmError = computed(() => {
  if (!submitted.value) {
    return undefined;
  }
  if (!registerPasswordConfirm.value) {
    return t('auth.confirmRequired');
  }
  if (registerPassword.value !== registerPasswordConfirm.value) {
    return t('auth.passwordsNotMatch');
  }

  return undefined;
});

const onEmailUpdate = (value: string) => {
  registerEmail.value = value;
  authStore.clearRegisterError();
};

const onPasswordUpdate = (value: string) => {
  registerPassword.value = value;
  authStore.clearRegisterError();
};

const onConfirmUpdate = (value: string) => {
  registerPasswordConfirm.value = value;
  authStore.clearRegisterError();
};

const validate = (): boolean => {
  const trimmed = registerEmail.value.trim();
  const emailValid = !!trimmed && EMAIL_REGEX.test(trimmed);
  const pwd = registerPassword.value;
  const passwordValid =
    pwd.length >= MIN_PASSWORD_LENGTH &&
    PASSWORD_HAS_LETTER.test(pwd) &&
    PASSWORD_HAS_DIGIT.test(pwd);
  const confirmValid = pwd === registerPasswordConfirm.value && !!registerPasswordConfirm.value;
  return emailValid && passwordValid && confirmValid;
};

const handleRegister = async () => {
  submitted.value = true;
  if (!validate()) return;

  await register(registerEmail.value.trim(), registerPassword.value);
};
</script>

<style scoped lang="scss">
.wg-register__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.wg-register__submit {
  width: 100%;
  margin-top: 8px;
}
</style>
