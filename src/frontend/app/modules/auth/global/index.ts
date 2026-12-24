import { useAuthStore } from '../stores/authStore';
import { login, logout, register } from '../api';

export function useAuthModule() {
  const authStore = useAuthStore();
  const { accessToken, userEmail } = storeToRefs(authStore);

  return {
    accessToken,
    userEmail,
    login,
    logout,
    register,
    setToken: authStore.setAccessToken,
    setUserEmail: authStore.setUserEmail,
    clearUserInfo: authStore.clearUserInfo
  };
}
