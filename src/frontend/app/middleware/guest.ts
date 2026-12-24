import { StatusCodes } from 'http-status-codes';

/**
 * Для страницы логина: если пользователь уже авторизован — редирект на /admin.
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
  if (auth.accessToken?.value) {
    return navigateTo('/admin/', { replace: true });
  }
});
