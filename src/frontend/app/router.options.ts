import type { RouterConfig } from '@nuxt/schema';

export default <RouterConfig>{
  routes: (_routes) => [
    {
      path: '/',
      component: () => import('~/pages/HomePage.vue'),
      meta: {
        layout: 'public'
      }
    },
    {
      path: '/auth/',
      component: () => import('~/pages/AuthPage.vue'),
      meta: {
        layout: 'public',
        middleware: ['guest']
      }
    },
    {
      path: '/catalog/:catalogPath(.*)*',
      component: () => import('~/pages/CatalogPage.vue'),
      meta: {
        layout: 'public'
      }
    },
    {
      path: '/admin/',
      component: () => import('~/pages/AdminPage.vue'),
      meta: {
        layout: 'admin',
        middleware: ['auth']
      }
    },
    {
      path: '/:pathMatch(.*)*',
      component: () => import('~/pages/NotFoundPage.vue'),
      meta: {
        layout: 'public'
      }
    }
  ]
};
