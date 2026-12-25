<template>
  <section class="store-error">
    <h1 class="store-error__title">{{ title }}</h1>
    <p class="store-error__text">{{ text }}</p>
    <div class="store-error__actions">
      <PublicButton @click="goHome">{{ $t('storeError.home') }}</PublicButton>
      <PublicButton variant="surface" @click="goCatalog">{{ $t('storeError.catalog') }}</PublicButton>
      <PublicButton v-if="status === StatusCodes.FORBIDDEN && !isAuthorized" variant="surface" @click="goAuth">
        {{ $t('catalogNav.login') }}
      </PublicButton>
    </div>
  </section>
</template>

<script setup lang="ts">
import { StatusCodes } from 'http-status-codes';

defineOptions({ name: 'PublicWgStoreError' });

const props = defineProps<{
  status: number;
}>();

const { t } = useI18n();
const { accessToken } = useAuthModule();
const isAuthorized = computed(() => Boolean(accessToken?.value));

const title = computed(() => {
  if (props.status === StatusCodes.NOT_FOUND) {
    return t('storeError.notFoundTitle');
  }
  if (props.status === StatusCodes.FORBIDDEN) {
    return t('storeError.forbiddenTitle');
  }
  return t('storeError.genericTitle');
});

const text = computed(() => {
  if (props.status === StatusCodes.NOT_FOUND) {
    return t('storeError.notFoundText');
  }
  if (props.status === StatusCodes.FORBIDDEN) {
    return t('storeError.forbiddenText');
  }
  return t('storeError.genericText');
});

const goHome = () => {
  clearError({ redirect: '/' });
};

const goCatalog = () => {
  clearError({ redirect: '/catalog/' });
};

const goAuth = () => {
  clearError({ redirect: '/auth/' });
};
</script>

<style scoped lang="scss">
.store-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  gap: 12px;
  padding: 28px var(--store-pad) 48px;
  text-align: center;
}

.store-error__title {
  margin: 0;
  font-size: 44px;
  font-weight: 400;
  line-height: 1.15;
}

.store-error__text {
  margin: 0 0 12px;
  max-width: 520px;
  color: $store-muted;
  font-size: 16px;
  line-height: 1.4;
}

.store-error__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

@media (max-width: $breakpoint-lg) {
  .store-error {
    padding: 16px;
  }

  .store-error__title {
    font-size: 32px;
  }
}
</style>
