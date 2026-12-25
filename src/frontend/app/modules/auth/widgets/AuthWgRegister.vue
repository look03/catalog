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
      <p v-if="formError" class="wg-register__error" role="alert">{{ formError }}</p>
      <p v-if="registerAccepted" class="wg-register__accepted">{{ $t('auth.registerAccepted') }}</p>
    </form>
    <AuthCaptcha
      ref="captchaRef"
      :open="captchaOpen"
      :error="captchaError"
      :confirm-label="$t('register.toRegister')"
      :submitting="submitting"
      @close="closeCaptcha"
      @clear-error="clearCaptchaError"
      @confirm="submitRegister"
    />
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
const registerAccepted = ref(false);
const captchaOpen = ref(false);
const submitting = ref(false);
const captchaRef = ref<{ refresh: () => Promise<void> } | null>(null);

const captchaError = computed(() =>
  storeRegisterError?.value === 'auth.captchaInvalid' ? t('auth.captchaInvalid') : undefined
);

const formError = computed(() => {
  const code = storeRegisterError?.value;
  if (!code || code === 'auth.captchaInvalid') {
    return undefined;
  }
  return t(code);
});

const emailError = computed(() => {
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

const clearCaptchaError = () => {
  if (authStore.registerError === 'auth.captchaInvalid') {
    authStore.clearRegisterError();
  }
};

const closeCaptcha = () => {
  captchaOpen.value = false;
  clearCaptchaError();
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

const handleRegister = () => {
  submitted.value = true;
  registerAccepted.value = false;
  if (!validate()) {
    return;
  }
  captchaOpen.value = true;
};

const submitRegister = async (payload: { captchaId: string; answer: string }) => {
  submitting.value = true;
  try {
    registerAccepted.value = await register(
      registerEmail.value.trim(),
      registerPassword.value,
      payload.captchaId,
      payload.answer
    );
    if (authStore.registerError === 'auth.captchaInvalid') {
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
.wg-register__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.wg-register__submit {
  width: 100%;
  margin-top: 8px;
}

.wg-register__error,
.wg-register__accepted {
  margin: 0;
  font-size: 14px;
  line-height: 1.4;
}

.wg-register__error {
  color: $store-accent;
}

.wg-register__accepted {
  color: $store-muted;
}
</style>
