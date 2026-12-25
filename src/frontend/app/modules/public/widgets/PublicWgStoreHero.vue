<template>
  <section class="store-hero" :style="heroStyle">
    <div class="store-hero__overlay" />
    <div class="store-hero__copy">
      <p class="store-hero__eyebrow">{{ $t('catalogHome.eyebrow') }}</p>
      <h1 class="store-hero__title store-hero__title--desktop">{{ $t('catalogHome.title') }}</h1>
      <h1 class="store-hero__title store-hero__title--mobile">{{ $t('catalogHome.titleMobile') }}</h1>
      <p class="store-hero__lead store-hero__lead--desktop">{{ $t('catalogHome.lead') }}</p>
      <p class="store-hero__lead store-hero__lead--mobile">{{ $t('catalogHome.leadMobile') }}</p>
      <PublicButton to="/catalog/">{{ $t('catalogHome.cta') }}</PublicButton>
    </div>
  </section>
</template>

<script setup lang="ts">
import { HERO_IMAGE, mediaUrl } from '../utils/format';

defineOptions({ name: 'PublicWgStoreHero' });

const image = HERO_IMAGE;
const heroStyle = {
  backgroundImage: `url(${mediaUrl(image)})`
};
</script>

<style scoped lang="scss">
.store-hero {
  position: relative;
  min-height: 640px;
  background-color: $store-hero-fallback;
  background-position: center;
  background-size: cover;
}

.store-hero__overlay {
  position: absolute;
  inset: 0;
  background: $store-hero-overlay;
}

.store-hero__copy {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 18px;
  max-width: 640px;
  padding: 160px var(--store-pad) 80px;
  color: $color-white;
}

.store-hero__eyebrow {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
}

.store-hero__title {
  margin: 0;
  font-size: 52px;
  font-weight: 400;
  line-height: 1.15;
}

.store-hero__lead {
  margin: 0;
  max-width: 600px;
  color: $store-hero-lead;
  font-size: 18px;
}

.store-hero__title--mobile,
.store-hero__lead--mobile {
  display: none;
}

@media (max-width: $breakpoint-lg) {
  .store-hero {
    min-height: 520px;
  }

  .store-hero__copy {
    padding: 120px 16px 48px;
  }

  .store-hero__title {
    font-size: 36px;
  }

  .store-hero__lead {
    font-size: 16px;
  }

  .store-hero__title--desktop,
  .store-hero__lead--desktop {
    display: none;
  }

  .store-hero__title--mobile,
  .store-hero__lead--mobile {
    display: block;
  }
}
</style>
