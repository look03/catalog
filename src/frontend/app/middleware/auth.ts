import { redirectToAuth } from '~/composables/useApi';
import { StatusCodes } from 'http-status-codes';

/**
 * Редирект на /auth при заходе в admin без токена (в т.ч. после 401).
 */
export default defineNuxtRouteMiddleware(async () => {
  const auth = useAuthModule();
  if (!auth.accessToken?.value) {
    try {
      await refreshToken();
    } catch (error: unknown) {
      const status = (error as { statusCode?: number })?.statusCode;
      if (status === StatusCodes.UNAUTHORIZED) {
        return redirectToAuth();
      }
      logError('AUTH_MIDDLEWARE', 'REFRESH', error);
    }
  }
});
