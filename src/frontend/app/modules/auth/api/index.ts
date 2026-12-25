import type { LoginResponse, RegisterResponse } from '~/modules/auth/types';
import { useAuthStore } from '../stores/authStore';
import { StatusCodes } from 'http-status-codes';

function getApiErrorMessage(error: unknown): string {
  const message = (error as { data?: { message?: string | string[] } })?.data?.message;
  return (Array.isArray(message) ? message.join(' ') : String(message || '')).toLowerCase();
}

async function finishAuth(email: string, accessToken: string): Promise<void> {
  const authStore = useAuthStore();
  authStore.setAccessToken(accessToken);
  authStore.setUserEmail(email);
  useAppStore().setUserData({ email });
  const user = await useApi.get<{ email?: string; roles?: string[] }>(
    '/auth/user/',
    {},
    {},
    { auth: true }
  );
  navigateTo(user.roles?.includes('admin') ? '/admin' : '/');
}

/**
 *
 * @param email
 * @param password
 * @param captchaId
 * @param captcha
 */
export async function login(
  email: string,
  password: string,
  captchaId: string,
  captcha: string
): Promise<void> {
  const authStore = useAuthStore();
  authStore.clearLoginError();
  try {
    const response = await useApi.post<LoginResponse>(
      '/auth/login',
      { email, password, captchaId, captcha },
      {},
      {},
      { auth: false }
    );
    if (response.accessToken) {
      await finishAuth(email, response.accessToken);
    }
  } catch (error) {
    logError('AUTH_LOGIN', 'POST', error);
    const status = (error as { statusCode?: number })?.statusCode;
    if (status === StatusCodes.UNAUTHORIZED) {
      authStore.setLoginError('auth.wrongCredentials');
    }
    if (status === StatusCodes.TOO_MANY_REQUESTS) {
      authStore.setLoginError('auth.tooManyAttempts');
    }
    if (status === StatusCodes.BAD_REQUEST) {
      authStore.setLoginError(
        getApiErrorMessage(error).includes('invalid captcha')
          ? 'auth.captchaInvalid'
          : 'auth.requestInvalid'
      );
    }
  }
}

/**
 *
 * @param email
 * @param password
 * @param captchaId
 * @param captcha
 */
export async function register(
  email: string,
  password: string,
  captchaId: string,
  captcha: string
): Promise<boolean> {
  const authStore = useAuthStore();
  authStore.clearRegisterError();
  try {
    const response = await useApi.post<RegisterResponse>(
      '/auth/register',
      { email, password, captchaId, captcha },
      {},
      {},
      { auth: false }
    );
    return Boolean(response.accepted);
  } catch (error: unknown) {
    logError('AUTH_REGISTER', 'POST', error);
    const status = (error as { statusCode?: number })?.statusCode;
    if (status === StatusCodes.BAD_REQUEST) {
      authStore.setRegisterError(
        getApiErrorMessage(error).includes('invalid captcha')
          ? 'auth.captchaInvalid'
          : 'auth.registerFailed'
      );
      return false;
    }
    authStore.setRegisterError('auth.registerFailed');
    return false;
  }
}

export async function restoreSession(): Promise<void> {
  const authStore = useAuthStore();

  if (!authStore.accessToken) {
    try {
      await refreshToken();
    } catch (error) {
      const status = (error as { statusCode?: number })?.statusCode;
      if (status !== StatusCodes.UNAUTHORIZED) {
        logError('AUTH_RESTORE_SESSION', 'REFRESH', error);
      }
      authStore.clearUserInfo();
      return;
    }
  }

  if (authStore.userEmail) {
    useAppStore().setUserData({ email: authStore.userEmail });
    return;
  }

  try {
    const response = await useApi.get<{ email?: string } | null>(
      '/auth/user/',
      {},
      {},
      { auth: true }
    );
    if (response?.email) {
      authStore.setUserEmail(response.email);
      useAppStore().setUserData({ email: response.email });
    }
  } catch (error) {
    logError('AUTH_RESTORE_SESSION', 'GET_USER', error);
  }
}

export async function logout(): Promise<void> {
  try {
    await useApi.post('/auth/logout/', {}, {}, {}, { auth: true });
  } catch (error) {
    logError('AUTH_LOGOUT', 'POST', error);
  } finally {
    useAuthStore().clearUserInfo();
    navigateTo('/auth');
  }
}
