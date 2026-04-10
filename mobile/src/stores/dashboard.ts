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
      if (currentMonth.value?.month?.id && selectedMonthId.value === null) {
        selectedMonthId.value = currentMonth.value.month.id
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
      // For a specific month, we use the dashboard endpoint if it's the active month,
      // otherwise we build a partial stats shape from the month data
      const month = await monthsService.getOne(monthId)
      const partial: CurrentMonthStats = {
        month: {
          id: month.id,
          year: month.year,
          month: month.month,
          revenue: month.revenue,
          balance: month.balance,
          status: month.status,
        },
        total_revenues: month.revenue,
        total_expenses: Math.max(0, month.revenue - month.balance),
        balance: month.balance,
        transaction_count: 0,
        expense_breakdown: [],
        fixed_charges: { total: 0, paid: 0, unpaid: 0 },
      }
      currentMonth.value = partial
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
