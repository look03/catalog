<template>
  <PublicLink
    v-if="to"
    :to="to"
    class="public-button"
    :class="`public-button--${variant}`"
  >
    <slot />
  </PublicLink>
  <button
    v-else
    class="public-button"
    :class="`public-button--${variant}`"
    :type="type"
    :disabled="disabled"
    @click="emit('click', $event)"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
defineOptions({ name: 'PublicButton' });

withDefaults(
  defineProps<{
    to?: string;
    type?: 'button' | 'submit';
    variant?: 'primary' | 'surface' | 'text';
    disabled?: boolean;
  }>(),
  {
    to: undefined,
    type: 'button',
    variant: 'primary',
    disabled: false
  }
);

const emit = defineEmits<{
  click: [event: MouseEvent];
}>();
</script>

<style scoped lang="scss">
.public-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 45px;
  padding: 14px 22px;
  border: 0;
  background: $store-accent;
  color: $color-white;
  font: 700 14px/1 var(--store-font);
  cursor: pointer;
}

.public-button:hover {
  filter: brightness(1.08);
}

.public-button:focus-visible {
  outline: 2px solid $store-accent;
  outline-offset: 2px;
}

.public-button--surface {
  min-height: 40px;
  padding: 12px 14px;
  background: $store-surface;
  color: $store-ink;
}

.public-button--surface:hover {
  filter: none;
}

.public-button--text {
  min-height: 45px;
  padding: 0;
  background: transparent;
  color: $store-accent;
}

.public-button--text:hover {
  filter: none;
}

.public-button:disabled {
  cursor: default;
  opacity: 0.5;
}
</style>
