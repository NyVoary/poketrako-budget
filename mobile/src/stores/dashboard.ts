import { defineStore } from 'pinia';
import { ref } from 'vue';
import { dashboardService, type CurrentMonthStats } from '../services/dashboard';

export const useDashboardStore = defineStore('dashboard', () => {
  const currentMonth = ref<CurrentMonthStats | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchCurrentMonth() {
    loading.value = true;
    error.value = null;
    try {
      currentMonth.value = await dashboardService.getCurrentMonth();
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur de chargement';
    } finally {
      loading.value = false;
    }
  }

  return { currentMonth, loading, error, fetchCurrentMonth };
});
