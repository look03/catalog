<template>
  <button
    type="button"
    class="ui-close"
    :class="{ 'ui-close--absolute': absolute }"
    :aria-label="label"
    :style="sizeStyle"
    @click="$emit('click', $event)"
  >
    <CloseIcon class="ui-close__icon" aria-hidden="true" />
  </button>
</template>

<script setup lang="ts">
import CloseIcon from '~/assets/images/close.svg?component';

defineOptions({
  name: 'UIClose'
});

const props = withDefaults(
  defineProps<{
    label?: string;
    absolute?: boolean;
    size?: number | string;
  }>(),
  {
    label: undefined,
    absolute: false,
    size: undefined
  }
);

defineEmits<{
  click: [event: MouseEvent];
}>();

const sizeStyle = computed(() => {
  if (props.size == null || props.size === '') {
    return undefined;
  }
  const value = typeof props.size === 'number' ? `${props.size}px` : props.size;
  return {
    width: value,
    height: value
  };
});
</script>

<style scoped lang="scss">
.ui-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
  border: none;
  background: transparent;
  color: $admin-muted;
  cursor: pointer;
  border-radius: 6px;
  transition:
    color 0.15s ease,
    background-color 0.15s ease;

  &:hover {
    color: $admin-text;
    background-color: $admin-hover;
  }
}

.ui-close--absolute {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
}

.ui-close__icon {
  display: block;
  width: 16px;
  height: 16px;
}
</style>
