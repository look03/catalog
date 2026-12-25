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
    <AuthCaptcha
      ref="captchaRef"
      :open="captchaOpen"
      :error="captchaError"
      :confirm-label="$t('auth.login')"
      :submitting="submitting"
      @close="closeCaptcha"
      @clear-error="clearCaptchaError"
      @confirm="submitLogin"
    />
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
const captchaOpen = ref(false);
const submitting = ref(false);
const captchaRef = ref<{ refresh: () => Promise<void> } | null>(null);

const wrongCredentialsMessage = computed(() => {
  if (loginError?.value === 'auth.wrongCredentials') {
    return t('auth.wrongCredentials');
  }
  if (loginError?.value === 'auth.tooManyAttempts') {
    return t('auth.tooManyAttempts');
  }
  if (loginError?.value === 'auth.requestInvalid') {
    return t('auth.requestInvalid');
  }
  return undefined;
});

const captchaError = computed(() =>
  loginError?.value === 'auth.captchaInvalid' ? t('auth.captchaInvalid') : undefined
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

const clearCaptchaError = () => {
  if (authStore.loginError === 'auth.captchaInvalid') {
    authStore.clearLoginError();
  }
};

const closeCaptcha = () => {
  captchaOpen.value = false;
  clearCaptchaError();
};

const validate = (): boolean => {
  const trimmed = loginEmail.value.trim();
  return !!trimmed && EMAIL_REGEX.test(trimmed) && !!loginPassword.value;
};

const handleLogin = () => {
  submitted.value = true;
  if (!validate()) {
    return;
  }
  captchaOpen.value = true;
};

const submitLogin = async (payload: { captchaId: string; answer: string }) => {
  submitting.value = true;
  try {
    await login(loginEmail.value.trim(), loginPassword.value, payload.captchaId, payload.answer);
    if (authStore.loginError === 'auth.captchaInvalid') {
      await captchaRef.value?.refresh();
      return;
    }
    captchaOpen.value = false;
  } finally {
    submitting.value = false;
  }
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
