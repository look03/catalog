<template>
  <a v-if="href" :href="href" class="public-link">
    <slot />
  </a>
  <NuxtLink v-else :to="to" class="public-link">
    <slot />
  </NuxtLink>
</template>

<script setup lang="ts">
defineOptions({ name: 'PublicLink' });

withDefaults(
  defineProps<{
    to?: string;
    href?: string;
  }>(),
  {
    to: undefined,
    href: undefined
  }
);
</script>

<style scoped lang="scss">
.public-link {
  color: inherit;
  text-decoration: none;
}
</style>
