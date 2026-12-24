import { defineStore } from 'pinia';
import type { AuthStore } from '../types';

const USER_EMAIL_KEY = 'catalog.userEmail';

function readStoredEmail(): string | undefined {
  if (!import.meta.client) {
    return undefined;
  }
  return localStorage.getItem(USER_EMAIL_KEY) || undefined;
}

export const useAuthStore = defineStore('auth-store', {
  state: (): AuthStore => ({
    accessToken: undefined,
    userEmail: readStoredEmail(),
    loginError: undefined,
    registerError: undefined
  }),
  actions: {
    setAccessToken(accessToken: string) {
      this.accessToken = accessToken;
    },
    setUserEmail(email: string) {
      this.userEmail = email;
      if (import.meta.client) {
        localStorage.setItem(USER_EMAIL_KEY, email);
      }
    },
    clearUserInfo() {
      this.accessToken = undefined;
      this.userEmail = undefined;
      if (import.meta.client) {
        localStorage.removeItem(USER_EMAIL_KEY);
      }
    },
    setLoginError(message: string) {
      this.loginError = message;
    },
    clearLoginError() {
      this.loginError = undefined;
    },
    setRegisterError(message: string) {
      this.registerError = message;
    },
    clearRegisterError() {
      this.registerError = undefined;
    }
  }
});
