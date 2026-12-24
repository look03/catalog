import type { LoginResponse, RegisterResponse } from '~/modules/auth/types';
import { useAuthStore } from '../stores/authStore';
import { StatusCodes } from 'http-status-codes';

/**
 *
 * @param email
 * @param password
 */
export async function login(email: string, password: string): Promise<void> {
  const authStore = useAuthStore();
  authStore.clearLoginError();
  try {
    const response = await useApi.post<LoginResponse>(
      '/auth/login',
      { email, password },
      { credentials: 'include' },
      {},
      { auth: false }
    );
    if (response.accessToken) {
      authStore.setAccessToken(response.accessToken);
      authStore.setUserEmail(email);
      useAppStore().setUserData({ email });
      navigateTo('/admin');
    }
  } catch (error) {
    logError('AUTH_LOGIN', 'POST', error);
    const status = (error as { statusCode?: number })?.statusCode;
    if (status === StatusCodes.UNAUTHORIZED) {
      authStore.setLoginError('auth.wrongCredentials');
    }
  }
}

/**
 *
 * @param email
 * @param password
 */
export async function register(email: string, password: string): Promise<void> {
  const authStore = useAuthStore();
  authStore.clearRegisterError();
  try {
    const response = await useApi.post<RegisterResponse>(
      '/auth/register',
      { email, password },
      {},
      {},
      { auth: false }
    );
    if (response.userId) {
      await login(email, password);
    }
  } catch (error: unknown) {
    logError('AUTH_REGISTER', 'POST', error);
    const status = (error as { statusCode?: number })?.statusCode;
    authStore.setRegisterError(
      status === StatusCodes.CONFLICT ? 'auth.emailExists' : 'auth.registerFailed'
    );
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
    await useApi.post('/auth/logout/', {}, { credentials: 'include' }, { auth: true });
  } catch (error) {
    logError('AUTH_LOGOUT', 'POST', error);
  } finally {
    useAuthStore().clearUserInfo();
    navigateTo('/auth');
  }
}
