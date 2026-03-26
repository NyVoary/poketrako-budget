import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authService, type User, type LoginCredentials } from '../services/auth';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem('auth_token'));
  const loading = ref(false);
  const error = ref<string | null>(null);

  const isAuthenticated = computed(() => !!token.value);

  async function login(credentials: LoginCredentials) {
    loading.value = true;
    error.value = null;
    try {
      const response = await authService.login(credentials);
      token.value = response.token;
      user.value = response.user;
      localStorage.setItem('auth_token', response.token);
      localStorage.setItem('auth_user', JSON.stringify(response.user));
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur de connexion';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function logout() {
    try {
      await authService.logout();
    } catch {
      // Logout even if API fails
    } finally {
      token.value = null;
      user.value = null;
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
    }
  }

  async function fetchUser() {
    if (!token.value) return;
    try {
      user.value = await authService.me();
    } catch {
      await logout();
    }
  }

  function initFromStorage() {
    const storedUser = localStorage.getItem('auth_user');
    if (storedUser) {
      try {
        user.value = JSON.parse(storedUser);
      } catch {
        localStorage.removeItem('auth_user');
      }
    }
  }

  initFromStorage();

  return { user, token, loading, error, isAuthenticated, login, logout, fetchUser };
});
