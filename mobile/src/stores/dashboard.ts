import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { dashboardService, type CurrentMonthStats } from '../services/dashboard'
import { monthsService, type Month } from '../services/months'

export const useDashboardStore = defineStore('dashboard', () => {
  const currentMonth = ref<CurrentMonthStats | null>(null)
  const months = ref<Month[]>([])
  const selectedMonthId = ref<number | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const selectedMonth = computed(() =>
    months.value.find(m => m.id === selectedMonthId.value) ?? null
  )

  async function fetchCurrentMonth() {
    loading.value = true
    error.value = null
    try {
      currentMonth.value = await dashboardService.getCurrentMonth()
      if (currentMonth.value?.id && selectedMonthId.value === null) {
        selectedMonthId.value = currentMonth.value.id
      }
    } catch (err: unknown) {
      error.value = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Erreur de chargement'
    } finally {
      loading.value = false
    }
  }

  async function fetchMonths() {
    try {
      months.value = await monthsService.getAll()
    } catch {
      // silently fail — months list is non-critical
    }
  }

  async function fetchByMonthId(monthId: number) {
    loading.value = true
    error.value = null
    try {
      const month = await monthsService.getOne(monthId)
      // Merge month data into currentMonth shape (fields common to both interfaces)
      currentMonth.value = {
        ...currentMonth.value,
        ...month,
      } as CurrentMonthStats
      selectedMonthId.value = monthId
    } catch (err: unknown) {
      error.value = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Erreur de chargement'
    } finally {
      loading.value = false
    }
  }

  function selectMonth(monthId: number) {
    selectedMonthId.value = monthId
    fetchByMonthId(monthId)
  }

  return {
    currentMonth,
    months,
    selectedMonthId,
    selectedMonth,
    loading,
    error,
    fetchCurrentMonth,
    fetchMonths,
    fetchByMonthId,
    selectMonth,
  }
})
