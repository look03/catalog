<template>
  <Teleport to="body">
    <Transition name="public-sheet">
      <div
        v-if="open"
        class="public-sheet"
        @keydown.esc="emit('close')"
      >
        <button
          type="button"
          class="public-sheet__overlay"
          :aria-label="closeLabel"
          @click="emit('close')"
        />
        <div
          :id="panelId"
          class="public-sheet__panel"
          role="dialog"
          aria-modal="true"
          :aria-label="title"
        >
          <div class="public-sheet__head">
            <h2>{{ title }}</h2>
            <UIClose
              class="public-sheet__close"
              :label="closeLabel"
              :size="44"
              @click="emit('close')"
            />
          </div>
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
defineOptions({ name: 'PublicSheet' });

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    closeLabel: string;
    panelId?: string;
  }>(),
  {
    panelId: 'public-sheet'
  }
);

const emit = defineEmits<{
  close: [];
}>();

const lockPageScroll = (locked: boolean) => {
  const scrollbar = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
  document.documentElement.style.overflow = locked ? 'hidden' : '';
  document.body.style.overflow = locked ? 'hidden' : '';
  document.body.style.paddingRight = locked && scrollbar ? `${scrollbar}px` : '';
};

watch(
  () => props.open,
  (open) => {
    lockPageScroll(open);
  }
);

onBeforeUnmount(() => {
  lockPageScroll(false);
});
</script>

<style scoped lang="scss">
.public-sheet {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
}

.public-sheet__overlay {
  position: absolute;
  inset: 0;
  border: 0;
  background: $store-overlay;
  cursor: pointer;
}

.public-sheet__panel {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  max-height: min(86vh, 720px);
  padding: 16px 16px 24px;
  overflow-x: hidden;
  overflow-y: auto;
  background: $store-surface;
}

.public-sheet-enter-active,
.public-sheet-leave-active {
  transition: opacity 0.28s ease;
}

.public-sheet-enter-active .public-sheet__panel,
.public-sheet-leave-active .public-sheet__panel {
  transition: transform 0.28s ease;
}

.public-sheet-enter-from,
.public-sheet-leave-to {
  opacity: 0;
}

.public-sheet-enter-from .public-sheet__panel,
.public-sheet-leave-to .public-sheet__panel {
  transform: translateY(100%);
}

.public-sheet__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.public-sheet__head h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 400;
}

:deep(.public-sheet__close) {
  color: $store-ink;
}

:deep(.public-sheet__close:hover) {
  color: $store-ink;
  background: transparent;
}


@media (prefers-reduced-motion: reduce) {
  .public-sheet-enter-active,
  .public-sheet-leave-active,
  .public-sheet-enter-active .public-sheet__panel,
  .public-sheet-leave-active .public-sheet__panel {
    transition: none;
  }
}
</style>
