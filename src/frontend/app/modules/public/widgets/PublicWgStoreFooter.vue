<template>
  <footer class="store-footer">
    <div class="store-footer__cols">
      <div class="store-footer__col store-footer__col--about">
        <h2>{{ $t('catalogFooter.aboutTitle') }}</h2>
        <p>{{ $t('catalogFooter.aboutText') }}</p>
      </div>
      <div class="store-footer__col">
        <h2>{{ $t('catalogFooter.buyersTitle') }}</h2>
        <PublicLink to="/catalog/">{{ $t('catalogFooter.linkCatalog') }}</PublicLink>
        <span>{{ $t('catalogFooter.linkDelivery') }}</span>
        <PublicLink v-if="!isAuthorized" to="/auth/">{{ $t('catalogNav.login') }}</PublicLink>
        <span v-else>{{ userLogin }}</span>
      </div>
      <div class="store-footer__col">
        <h2>{{ $t('catalogFooter.contactsTitle') }}</h2>
        <span class="store-footer__muted">{{ $t('catalogFooter.emailLabel') }}</span>
        <PublicLink class="store-footer__email" href="mailto:hello@example.com">hello@example.com</PublicLink>
      </div>
    </div>
    <p class="store-footer__copy">{{ $t('catalogFooter.copyright', { year }) }}</p>
  </footer>
</template>

<script setup lang="ts">
defineOptions({ name: 'PublicWgStoreFooter' });

const { accessToken, userEmail } = useAuthModule();
const year = new Date().getFullYear();
const isAuthorized = computed(() => Boolean(accessToken?.value));
const userLogin = computed(() => userEmail?.value || '');
</script>

<style scoped lang="scss">
.store-footer {
  margin-top: auto;
  padding: 48px var(--store-pad) 28px;
  background: $store-footer;
  color: $color-white;
}

.store-footer__cols {
  display: flex;
  justify-content: space-between;
  gap: 40px;
}

.store-footer__col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.store-footer__col--about {
  max-width: 360px;
  gap: 12px;
}

.store-footer h2 {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
}

.store-footer p,
.store-footer a,
.store-footer span {
  margin: 0;
  color: $color-white;
  font-size: 14px;
  line-height: 1.45;
}

.store-footer__muted {
  color: $store-footer-muted !important;
  font-size: 12px !important;
}

.store-footer__email {
  font-weight: 700;
}

.store-footer__copy {
  margin: 32px 0 0;
  color: $store-footer-muted;
  font-size: 13px;
}

@media (max-width: $breakpoint-lg) {
  .store-footer {
    padding: 32px 16px 24px;
  }

  .store-footer__cols {
    flex-direction: column;
    gap: 24px;
  }
}
</style>
