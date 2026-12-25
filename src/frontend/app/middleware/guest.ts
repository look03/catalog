import { StatusCodes } from 'http-status-codes';

/**
 * Для страницы логина: если пользователь уже авторизован — редирект по роли.
 */
export default defineNuxtRouteMiddleware(async () => {
  let sessionId = useCookie('sessionId');

  if (import.meta.server && !sessionId) {
    const reqHeaders: any = useRequestHeaders(['cookie']);
    if (reqHeaders.cookie) {
      sessionId = reqHeaders.cookie['sessionId'];
    }
  }

  if (!sessionId.value) {
    return;
  }

  try {
    await refreshToken();
  } catch (error) {
    const status = (error as { statusCode?: number })?.statusCode;
    if (status !== StatusCodes.UNAUTHORIZED) {
      logError('AUTH_GUEST_MIDDLEWARE', 'REFRESH', error);
    }
    return;
  }

  const auth = useAuthModule();
  if (!auth.accessToken?.value) {
    return;
  }

  try {
    const user = await useApi.get<{ email?: string; roles?: string[] }>(
      '/auth/user/',
      {},
      {},
      { auth: true }
    );
    return navigateTo(user.roles?.includes('admin') ? '/admin/' : '/', { replace: true });
  } catch (error: unknown) {
    logError('AUTH_GUEST_MIDDLEWARE', 'USER', error);
  }
});
