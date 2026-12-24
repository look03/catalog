import { defineNuxtModule, createResolver, addComponentsDir, addImportsDir } from '@nuxt/kit';

export default defineNuxtModule({
  meta: {
    name: 'public-module',
    configKey: 'publicModule'
  },

  setup(_, nuxt) {
    const { resolve } = createResolver(import.meta.url);
    addImportsDir(resolve('./global'));
    addImportsDir(resolve('./utils'));
    addComponentsDir({
      path: resolve('./widgets'),
      global: true,
      pathPrefix: false
    });
    addComponentsDir({
      path: resolve('./components'),
      global: true,
      pathPrefix: false
    });

    (nuxt.hook as any)('i18n:registerModule', (register: any) => {
      register({
        langDir: resolve('./lang'),
        locales: [
          {
            code: 'ru',
            file: 'ru.ts'
          }
        ]
      });
    });
  }
});
