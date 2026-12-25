<template>
  <div class="auth-page">
    <div class="auth-page__body">
      <h1 class="auth-page__title">{{ tab === 'login' ? $t('auth.signIn') : $t('register.register') }}</h1>
      <p class="auth-page__lead">
        {{ tab === 'login' ? $t('auth.leadLogin') : $t('auth.leadRegister') }}
      </p>

      <div class="auth-page__panel">
        <div class="auth-page__tabs" role="tablist">
          <button
            type="button"
            class="auth-page__tab"
            :class="{ 'auth-page__tab--active': tab === 'login' }"
            role="tab"
            :aria-selected="tab === 'login'"
            @click="tab = 'login'"
          >
            {{ $t('auth.signIn') }}
          </button>
          <button
            type="button"
            class="auth-page__tab"
            :class="{ 'auth-page__tab--active': tab === 'register' }"
            role="tab"
            :aria-selected="tab === 'register'"
            @click="tab = 'register'"
          >
            {{ $t('register.register') }}
          </button>
        </div>
        <AuthWgAuth v-if="tab === 'login'" />
        <AuthWgRegister v-if="tab === 'register'" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const tab = ref<'login' | 'register'>('login');
</script>

<style scoped lang="scss">
.auth-page {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  padding: 28px var(--store-pad) 48px;
}

.auth-page__body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 480px;
}

.auth-page__title {
  margin: 0;
  font-size: 44px;
  font-weight: 400;
  line-height: 1.15;
}

.auth-page__lead {
  margin: 0 0 12px;
  color: $store-muted;
  font-size: 16px;
  line-height: 1.4;
}

.auth-page__panel {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 28px;
  background: $store-surface;
}

.auth-page__tabs {
  display: flex;
  gap: 20px;
  border-bottom: 1px solid $store-line;
}

.auth-page__tab {
  padding: 0 0 12px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: $store-muted;
  font: 700 14px/1 var(--store-font);
  cursor: pointer;
}

.auth-page__tab--active {
  color: $store-ink;
  border-bottom-color: $store-ink;
}

@media (max-width: $breakpoint-lg) {
  .auth-page {
    padding: 16px;
  }

  .auth-page__title {
    font-size: 32px;
  }

  .auth-page__panel {
    padding: 20px 16px;
  }
}
</style>
