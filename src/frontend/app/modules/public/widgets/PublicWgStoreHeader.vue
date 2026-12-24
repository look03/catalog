<template>
  <header class="store-header" :class="{ 'store-header--open': megaOpen || menuOpen }">
    <div class="store-header__bar">
      <button
        type="button"
        class="store-header__burger"
        :aria-label="menuOpen ? $t('catalogNav.closeMenu') : $t('catalogNav.burgerLabel')"
        @click="menuOpen = !menuOpen"
      >
        <span v-if="!menuOpen" class="store-header__burger-lines" aria-hidden="true">
          <i /><i /><i />
        </span>
        <span v-else>{{ $t('catalogNav.closeMenu') }}</span>
      </button>

      <PublicLink to="/" class="store-header__brand">
        <span class="store-header__logo">{{ $t('catalogNav.brandName') }}</span>
        <span class="store-header__tagline">{{ $t('catalogNav.tagline') }}</span>
      </PublicLink>

      <nav class="store-header__nav" :aria-label="$t('catalogNav.catalog')">
        <div
          v-for="root in tree"
          :key="root.id"
          class="store-header__nav-item"
          @mouseenter="openMega(root)"
        >
          <PublicLink
            :to="root.path"
            class="store-header__nav-link"
            :class="{ 'store-header__nav-link--active': hoveredId === root.id }"
          >
            {{ root.title }}
          </PublicLink>
        </div>
      </nav>

      <PublicLink v-if="!isAuthorized" to="/auth/" class="store-header__login">
        {{ $t('catalogNav.login') }}
      </PublicLink>
      <span v-else class="store-header__login store-header__login--user">{{ userLogin }}</span>
    </div>

    <PublicWgStoreMega
      v-if="megaOpen && megaRoot"
      :root="megaRoot"
      @close="closeMega"
    />

    <div v-if="menuOpen" class="store-header__drawer">
      <p class="store-header__drawer-title">{{ $t('catalogNav.menuTitle') }}</p>
      <template v-for="root in tree" :key="root.id">
        <PublicLink :to="root.path" class="store-header__drawer-root" @click="menuOpen = false">
          {{ root.title }}
        </PublicLink>
        <template v-for="child in root.children" :key="child.id">
          <PublicLink :to="child.path" class="store-header__drawer-child" @click="menuOpen = false">
            {{ child.title }}
          </PublicLink>
          <PublicLink
            v-for="grand in child.children"
            :key="grand.id"
            :to="grand.path"
            class="store-header__drawer-grand"
            @click="menuOpen = false"
          >
            {{ grand.title }}
          </PublicLink>
        </template>
      </template>
      <PublicLink
        v-if="!isAuthorized"
        to="/auth/"
        class="store-header__drawer-login"
        @click="menuOpen = false"
      >
        {{ $t('catalogNav.login') }}
      </PublicLink>
      <span v-else class="store-header__drawer-login">{{ userLogin }}</span>
    </div>
  </header>
</template>

<script setup lang="ts">
import type { CatalogNavSectionTree } from '../types';

defineOptions({ name: 'PublicWgStoreHeader' });

const { loadTree, tree } = usePublicModule();
const { accessToken, userEmail } = useAuthModule();
await loadTree();

const isAuthorized = computed(() => Boolean(accessToken?.value));
const userLogin = computed(() => userEmail?.value || '');

const menuOpen = ref(false);
const hoveredId = ref<number | null>(null);
const megaRoot = ref<CatalogNavSectionTree | null>(null);
const megaOpen = computed(() => Boolean(megaRoot.value?.children.length));

const openMega = (root: CatalogNavSectionTree) => {
  hoveredId.value = root.id;
  megaRoot.value = root.children.length ? root : null;
};

const closeMega = () => {
  hoveredId.value = null;
  megaRoot.value = null;
};

watch(
  () => useRoute().fullPath,
  () => {
    menuOpen.value = false;
    closeMega();
  }
);
</script>

<style scoped lang="scss">
.store-header {
  position: sticky;
  top: 0;
  z-index: 40;
  background: $color-white;
}

.store-header__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  height: 80px;
  padding: 0 var(--store-pad);
  background: $color-white;
  border-bottom: 1px solid $store-line;
}

.store-header__brand {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.store-header__logo {
  font-size: 28px;
  line-height: 34px;
}

.store-header__tagline {
  color: $store-muted;
  font-size: 12px;
  line-height: 14px;
}

.store-header__nav {
  display: flex;
  align-items: center;
  gap: 28px;
}

.store-header__nav-link {
  color: $store-ink;
  font-size: 15px;
}

.store-header__nav-link:hover,
.store-header__nav-link--active {
  color: $store-accent;
  font-weight: 700;
}

.store-header__login {
  max-width: 220px;
  overflow: hidden;
  font-size: 15px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.store-header__login--user {
  color: $store-ink;
}

.store-header__burger,
.store-header__drawer {
  display: none;
}

@media (max-width: 959px) {
  .store-header__bar {
    position: relative;
    height: 64px;
    padding: 0 16px;
  }

  .store-header__tagline,
  .store-header__nav {
    display: none;
  }

  .store-header__brand {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
  }

  .store-header__logo {
    font-size: 22px;
    line-height: 26px;
  }

  .store-header__login {
    max-width: 96px;
    font-size: 13px;
  }

  .store-header__burger {
    display: inline-flex;
    align-items: center;
    min-width: 28px;
    padding: 0;
    border: 0;
    background: transparent;
    color: $store-ink;
    font: 400 14px/1 var(--store-font);
    cursor: pointer;
  }

  .store-header__burger-lines {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    width: 28px;
    height: 20px;
  }

  .store-header__burger-lines i {
    display: block;
    height: 2px;
    background: $store-ink;
  }

  .store-header__drawer {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 20px 16px 24px;
    background: $color-white;
    border-bottom: 1px solid $store-line;
  }

  .store-header__drawer-title {
    margin: 0 0 4px;
    font-size: 28px;
  }

  .store-header__drawer-root {
    font-size: 18px;
  }

  .store-header__drawer-child,
  .store-header__drawer-grand,
  .store-header__drawer-login {
    font-size: 14px;
  }

  .store-header__drawer-child {
    padding-left: 12px;
    font-weight: 700;
  }

  .store-header__drawer-grand {
    padding-left: 24px;
    color: $store-muted;
  }
}
</style>
