<template>
  <div ref="root" class="public-dropdown">
    <PublicButton
      class="public-dropdown__trigger"
      variant="surface"
      :aria-expanded="open"
      aria-haspopup="listbox"
      @click="open = !open"
    >
      <span>{{ currentLabel }}</span>
      <PublicSvgIcon name="chevron-down" :size="12" />
    </PublicButton>
    <ul v-if="open" class="public-dropdown__menu" role="listbox">
      <li v-for="option in options" :key="String(option.value)">
        <button
          type="button"
          class="public-dropdown__option"
          :class="{ 'public-dropdown__option--active': option.value === modelValue }"
          role="option"
          :aria-selected="option.value === modelValue"
          @click="choose(option.value)"
        >
          {{ option.label }}
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts" generic="T extends string">
defineOptions({ name: 'PublicDropdown' });

const props = defineProps<{
  modelValue: T;
  options: { value: T; label: string }[];
}>();

const emit = defineEmits<{
  'update:modelValue': [value: T];
}>();

const open = ref(false);
const root = ref<HTMLElement | null>(null);

const currentLabel = computed(
  () => props.options.find((option) => option.value === props.modelValue)?.label ?? ''
);

const choose = (value: T) => {
  emit('update:modelValue', value);
  open.value = false;
};

const onDocClick = (event: MouseEvent) => {
  if (!root.value?.contains(event.target as Node)) {
    open.value = false;
  }
};

onMounted(() => document.addEventListener('click', onDocClick));
onBeforeUnmount(() => document.removeEventListener('click', onDocClick));
</script>

<style scoped lang="scss">
.public-dropdown {
  position: relative;
  z-index: 6;
}

.public-dropdown__trigger {
  gap: 10px;
  min-width: 140px;
  height: 40px;
}

.public-dropdown__menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  z-index: 8;
  width: 220px;
  margin: 0;
  padding: 6px 0;
  list-style: none;
  background: $store-surface;
  border: 1px solid $store-line;
  box-shadow: 0 10px 24px $store-shadow-strong;
}

.public-dropdown__option {
  display: block;
  width: 100%;
  padding: 10px 14px;
  border: 0;
  background: $store-surface;
  color: $store-ink;
  font: 400 14px/1.2 var(--store-font);
  text-align: left;
  cursor: pointer;
}

.public-dropdown__option--active,
.public-dropdown__option:hover {
  background: $store-accent-soft;
}
</style>
