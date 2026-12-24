<template>
  <span class="public-ui-icon" :style="iconStyle" aria-hidden="true">
    <component :is="icons[name]" />
  </span>
</template>

<script setup lang="ts">
import type { Component } from 'vue';
import type { IconName } from '~/modules/public/types';
import BreadcrumbSeparatorIcon from '~/assets/images/breadcrumb-separator.svg?component';
import CheckIcon from '~/assets/images/check.svg?component';
import ChevronDownIcon from '~/assets/images/chevron-down.svg?component';
import ChevronLeftIcon from '~/assets/images/chevron-left.svg?component';
import ChevronRightIcon from '~/assets/images/chevron-right.svg?component';
import CloseIcon from '~/assets/images/close.svg?component';
import EyeIcon from '~/assets/images/eye.svg?component';
import EyeOffIcon from '~/assets/images/eye-off.svg?component';

defineOptions({ name: 'PublicSvgIcon' });

const props = withDefaults(
  defineProps<{
    name: IconName;
    size?: number | string;
    width?: number | string;
    height?: number | string;
    color?: string;
  }>(),
  {
    size: undefined,
    width: undefined,
    height: undefined,
    color: undefined
  }
);

const icons: Record<IconName, Component> = {
  'breadcrumb-separator': BreadcrumbSeparatorIcon,
  check: CheckIcon,
  'chevron-down': ChevronDownIcon,
  'chevron-left': ChevronLeftIcon,
  'chevron-right': ChevronRightIcon,
  close: CloseIcon,
  eye: EyeIcon,
  'eye-off': EyeOffIcon
};

const toCssSize = (value?: number | string) => {
  if (value == null || value === '') {
    return undefined;
  }
  return typeof value === 'number' ? `${value}px` : value;
};

const iconStyle = computed(() => ({
  width: toCssSize(props.width ?? props.size),
  height: toCssSize(props.height ?? props.size),
  color: props.color
}));
</script>

<style scoped lang="scss">
.public-ui-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  color: inherit;
  line-height: 0;
}

.public-ui-icon :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
