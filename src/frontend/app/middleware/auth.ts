import { redirectToAuth } from '~/composables/useApi';

/**
 * Редирект на /auth при заходе в admin без токена.
 */
export default defineNuxtRouteMiddleware(async () => {
  const auth = useAuthModule();
  if (!auth.accessToken?.value) {
    try {
      await refreshToken();
    } catch (error: unknown) {
      logError('AUTH_MIDDLEWARE', 'REFRESH', error);
      return redirectToAuth();
    }
  }

  if (!auth.accessToken?.value) {
    return redirectToAuth();
  }

  try {
    const user = await useApi.get<{ email?: string; roles?: string[] }>(
      '/auth/user/',
      {},
      {},
      { auth: true }
    );
    if (!user.roles?.includes('admin')) {
      return navigateTo('/', { replace: true });
    }
  } catch (error: unknown) {
    logError('AUTH_MIDDLEWARE', 'USER', error);
    return redirectToAuth();
  }
});
