<template>
  <component
    :is="variant === 'page' ? 'p' : 'span'"
    class="public-price"
    :class="`public-price--${variant}`"
  >
    {{ formatPrice(value) }}
  </component>
</template>

<script setup lang="ts">
import { formatPrice } from '../utils/format';

defineOptions({ name: 'PublicPrice' });

withDefaults(
  defineProps<{
    value?: number | null;
    variant?: 'page' | 'card';
  }>(),
  {
    value: undefined,
    variant: 'card'
  }
);
</script>

<style scoped lang="scss">
.public-price {
  margin: 0;
  font-weight: 700;
}

.public-price--page {
  font-size: 28px;
}

.public-price--card {
  font-size: 16px;
  line-height: 1.2;
}

@media (max-width: $breakpoint-lg) {
  .public-price--card {
    font-size: 14px;
  }
}
</style>
