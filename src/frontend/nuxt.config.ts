export default defineNuxtConfig({
  compatibilityDate: '2026-01-17',
  devtools: { enabled: false },
  srcDir: 'app',
  devServer: {
    port: 3002
  },
  css: ['~/assets/styles/ui.css', '~/assets/styles/main.scss'],
  ssr: false,
  typescript: {
    typeCheck: true
  },
  runtimeConfig: {
    public: {
      apiBase: ''
    }
  },
  imports: {
    autoImport: true,
    dirs: [
      'stores/*/index.ts'
      // 'client/composables',
      // 'client/modules/**/composables',
    ]
  },
  components: [
    {
      path: '~/components',
      pathPrefix: false,
      extensions: ['vue']
    }
  ],
  modules: [
    '@vueuse/nuxt',
    '@pinia/nuxt',
    '@nuxtjs/i18n',
    '@nuxt/ui',
    '~/modules/auth',
    '~/modules/admin',
    '~/modules/catalog'
  ],
  ui: {
    prefix: 'U',
    fonts: false,
    colorMode: false,
    theme: {
      transitions: false
    }
  },
  i18n: {
    defaultLocale: 'ru',
    locales: ['ru']
  },
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: `
          @use '@/assets/styles/variables/index.scss' as *;
        `,
          quietDeps: true
        }
      }
    }
  }
});
