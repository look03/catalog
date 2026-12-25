export const usePageScrollLock = (locked: MaybeRefOrGetter<boolean>) => {
  const isLocked = computed(() => toValue(locked));
  const lockClass = computed(() => (isLocked.value ? 'page-scroll-lock' : undefined));

  useHead({
    htmlAttrs: {
      class: lockClass
    },
    bodyAttrs: {
      class: lockClass
    }
  });
};
