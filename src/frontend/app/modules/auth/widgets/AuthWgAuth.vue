<template>
  <div class="wg-auth">
    <form class="wg-auth__form" @submit.prevent="handleLogin">
      <AuthField
        :model-value="loginEmail"
        :label="$t('email')"
        type="email"
        required
        autocomplete="email"
        :error="emailError"
        @update:model-value="onEmailUpdate"
      />
      <AuthPasswordField
        :model-value="loginPassword"
        :label="$t('password')"
        required
        autocomplete="current-password"
        :error="passwordError"
        @update:model-value="onPasswordUpdate"
      />
      <PublicButton class="wg-auth__submit" type="submit">{{ $t('auth.login') }}</PublicButton>
    </form>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useAuthStore } from '../stores/authStore';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const { t } = useI18n();
const { login } = useAuthModule();
const authStore = useAuthStore();
const { loginError } = storeToRefs(authStore);

const loginEmail = ref('');
const loginPassword = ref('');
const submitted = ref(false);

const wrongCredentialsMessage = computed(() =>
  loginError?.value ? t('auth.wrongCredentials') : undefined
);

const emailError = computed(() => {
  if (!submitted.value) {
    return wrongCredentialsMessage.value;
  }

  if (!loginEmail.value.trim()) {
    return t('auth.emailRequired');
  }

  if (!EMAIL_REGEX.test(loginEmail.value.trim())) {
    return t('auth.emailInvalid');
  }

  return wrongCredentialsMessage.value;
});

const passwordError = computed(() => {
  if (!submitted.value) {
    return wrongCredentialsMessage.value;
  }

  if (!loginPassword.value) {
    return t('auth.passwordRequired');
  }

  return wrongCredentialsMessage.value;
});

const onEmailUpdate = (value: string) => {
  loginEmail.value = value;
  authStore.clearLoginError();
};

const onPasswordUpdate = (value: string) => {
  loginPassword.value = value;
  authStore.clearLoginError();
};

const validate = (): boolean => {
  const trimmed = loginEmail.value.trim();
  const emailValid = !!trimmed && EMAIL_REGEX.test(trimmed);
  const passwordValid = !!loginPassword.value;
  return emailValid && passwordValid;
};

const handleLogin = async () => {
  submitted.value = true;
  if (!validate()) {
    return;
  }

  await login(loginEmail.value.trim(), loginPassword.value);
};
</script>

<style scoped lang="scss">
.wg-auth__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.wg-auth__submit {
  width: 100%;
  margin-top: 8px;
}
</style>
