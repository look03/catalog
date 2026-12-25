<template>
  <label class="public-checkbox">
    <span class="public-checkbox__box" :class="{ 'public-checkbox__box--on': modelValue }">
      <PublicSvgIcon v-if="modelValue" name="check" :size="18" />
    </span>
    <input
      class="public-checkbox__native"
      type="checkbox"
      :checked="modelValue"
      @change="onChange"
    />
    <span class="public-checkbox__label"><slot /></span>
    <span v-if="count != null" class="public-checkbox__count">{{ count }}</span>
  </label>
</template>

<script setup lang="ts">
defineOptions({ name: 'PublicCheckbox' });

withDefaults(
  defineProps<{
    modelValue?: boolean;
    count?: number;
  }>(),
  {
    modelValue: false,
    count: undefined
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
}>();

const onChange = (event: Event) => {
  emit('update:modelValue', (event.target as HTMLInputElement).checked);
};
</script>

<style scoped lang="scss">
.public-checkbox {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  color: $store-muted;
  font-size: 14px;
  cursor: pointer;
}

.public-checkbox__box {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border: 1px solid $store-ink;
  background: $color-white;
}

.public-checkbox__box--on {
  border-color: $store-accent;
  background: $store-accent;
  color: $color-white;
}

.public-checkbox__native {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.public-checkbox__label {
  min-width: 0;
}

.public-checkbox__count {
  margin-left: auto;
  flex-shrink: 0;
  text-align: right;
}
</style>
