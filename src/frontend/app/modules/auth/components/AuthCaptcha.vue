<template>
  <Teleport to="body">
    <Transition name="auth-captcha-modal">
      <div
        v-if="open"
        class="auth-captcha-modal"
        @keydown="onKeydown"
      >
        <div class="auth-captcha-modal__overlay" @click="emit('close')" />
        <div
          ref="dialogRef"
          class="auth-captcha-modal__dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-captcha-title"
          tabindex="-1"
        >
          <div class="auth-captcha-modal__head">
            <h2 id="auth-captcha-title">{{ $t('auth.captcha') }}</h2>
            <UIClose
              class="auth-captcha-modal__close"
              :label="$t('auth.captchaClose')"
              :size="44"
              @click="emit('close')"
            />
          </div>
          <p class="auth-captcha-modal__lead">{{ $t('auth.captchaLead') }}</p>
          <form class="auth-captcha-modal__form" novalidate @submit.prevent="submit">
            <div class="auth-captcha-modal__challenge">
              <img
                v-if="image"
                class="auth-captcha-modal__image"
                :src="image"
                :alt="$t('auth.captchaImage')"
                width="180"
                height="56"
              />
              <div v-else class="auth-captcha-modal__image auth-captcha-modal__image--empty" />
              <button
                class="auth-captcha-modal__refresh"
                type="button"
                :disabled="loading || submitting"
                @click="refresh"
              >
                {{ $t('auth.captchaRefresh') }}
              </button>
            </div>
            <p
              v-if="loadError"
              class="auth-captcha-modal__load-error"
              role="alert"
            >
              {{ loadError }}
            </p>
            <AuthField
              :model-value="answer"
              :label="$t('auth.captchaAnswer')"
              required
              autocomplete="off"
              :error="displayedError"
              @update:model-value="onAnswerUpdate"
            />
            <PublicButton
              class="auth-captcha-modal__submit"
              type="submit"
              :disabled="loading || submitting || !captchaId"
            >
              {{ confirmLabel }}
            </PublicButton>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
defineOptions({ name: 'AuthCaptcha' });

const props = withDefaults(
  defineProps<{
    open: boolean;
    confirmLabel: string;
    error?: string;
    submitting?: boolean;
  }>(),
  {
    error: undefined,
    submitting: false
  }
);

const emit = defineEmits<{
  close: [];
  clearError: [];
  confirm: [payload: { captchaId: string; answer: string }];
}>();

const { t } = useI18n();

const dialogRef = ref<HTMLElement | null>(null);
const captchaId = ref('');
const image = ref('');
const answer = ref('');
const loading = ref(false);
const loadError = ref('');
const localError = ref('');
const previousFocus = ref<HTMLElement | null>(null);
let requestId = 0;

const displayedError = computed(() => props.error || localError.value || undefined);

usePageScrollLock(() => props.open);

const refresh = async () => {
  const currentRequest = ++requestId;
  loading.value = true;
  loadError.value = '';
  localError.value = '';
  try {
    const challenge = await useApi.get<{ captchaId: string; image: string }>(
      '/auth/captcha/',
      {},
      {},
      { auth: false }
    );
    if (currentRequest !== requestId || !props.open) {
      return;
    }
    captchaId.value = challenge.captchaId;
    image.value = challenge.image;
    answer.value = '';
  } catch (error: unknown) {
    if (currentRequest !== requestId) {
      return;
    }
    logError('AUTH_CAPTCHA', 'GET', error);
    loadError.value = t('auth.captchaLoadFailed');
    captchaId.value = '';
    image.value = '';
  } finally {
    if (currentRequest === requestId) {
      loading.value = false;
    }
  }
};

const focusAnswer = async () => {
  await nextTick();
  const input = dialogRef.value?.querySelector('input');
  if (input instanceof HTMLElement) {
    input.focus();
    return;
  }
  dialogRef.value?.focus();
};

const onAnswerUpdate = (value: string) => {
  answer.value = value;
  localError.value = '';
  if (props.error) {
    emit('clearError');
  }
};

const submit = () => {
  if (loading.value || props.submitting) {
    return;
  }
  const trimmed = answer.value.trim();
  if (!trimmed || !captchaId.value) {
    localError.value = t('auth.captchaRequired');
    return;
  }
  emit('confirm', { captchaId: captchaId.value, answer: trimmed });
};

const focusableSelector = 'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    event.preventDefault();
    emit('close');
    return;
  }
  if (event.key !== 'Tab' || !dialogRef.value) {
    return;
  }
  const nodes = [...dialogRef.value.querySelectorAll<HTMLElement>(focusableSelector)];
  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  if (!first || !last) {
    return;
  }
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
};

watch(
  () => props.open,
  async (isOpen) => {
    if (!isOpen) {
      requestId += 1;
      answer.value = '';
      localError.value = '';
      previousFocus.value?.focus();
      previousFocus.value = null;
      return;
    }
    previousFocus.value = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    await refresh();
    if (props.open) {
      await focusAnswer();
    }
  }
);

defineExpose({
  refresh
});
</script>

<style scoped lang="scss">
.auth-captcha-modal {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.auth-captcha-modal__overlay {
  position: absolute;
  inset: 0;
  background: $store-overlay;
}

.auth-captcha-modal__dialog {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-sizing: border-box;
  width: min(100%, 420px);
  padding: 24px;
  background: $store-surface;
}

.auth-captcha-modal__dialog:focus {
  outline: none;
}

.auth-captcha-modal__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.auth-captcha-modal__head h2 {
  margin: 0;
  font-size: 28px;
  font-weight: 400;
  line-height: 1.2;
}

.auth-captcha-modal__lead {
  margin: 0;
  color: $store-muted;
  font-size: 15px;
  line-height: 1.4;
}

.auth-captcha-modal__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.auth-captcha-modal__challenge {
  display: flex;
  align-items: center;
  gap: 12px;
}

.auth-captcha-modal__image {
  display: block;
  width: 180px;
  height: 56px;
  background: $store-bg;
}

.auth-captcha-modal__refresh {
  min-height: 44px;
  padding: 8px 4px;
  border: 0;
  background: transparent;
  color: $store-accent;
  font: 700 14px/1.2 var(--store-font);
  cursor: pointer;
}

.auth-captcha-modal__refresh:disabled {
  cursor: default;
  opacity: 0.5;
}

.auth-captcha-modal__load-error {
  margin: 0;
  color: $store-accent;
  font-size: 13px;
  line-height: 1.3;
}

.auth-captcha-modal__submit {
  width: 100%;
}

:deep(.auth-captcha-modal__close) {
  color: $store-ink;
}

:deep(.auth-captcha-modal__close:hover) {
  color: $store-ink;
  background: transparent;
}

.auth-captcha-modal-enter-active,
.auth-captcha-modal-leave-active {
  transition: opacity 0.2s ease;
}

.auth-captcha-modal-enter-active .auth-captcha-modal__dialog,
.auth-captcha-modal-leave-active .auth-captcha-modal__dialog {
  transition: transform 0.2s ease;
}

.auth-captcha-modal-enter-from,
.auth-captcha-modal-leave-to {
  opacity: 0;
}

.auth-captcha-modal-enter-from .auth-captcha-modal__dialog,
.auth-captcha-modal-leave-to .auth-captcha-modal__dialog {
  transform: translateY(8px);
}

@media (prefers-reduced-motion: reduce) {
  .auth-captcha-modal-enter-active,
  .auth-captcha-modal-leave-active,
  .auth-captcha-modal-enter-active .auth-captcha-modal__dialog,
  .auth-captcha-modal-leave-active .auth-captcha-modal__dialog {
    transition: none;
  }
}
</style>
