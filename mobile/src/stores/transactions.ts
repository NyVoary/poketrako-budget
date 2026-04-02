import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { monthsService, type Transaction } from '../services/months'

export interface TransactionGroup {
  date: string   // ISO date string YYYY-MM-DD
  label: string  // formatted label e.g. "Aujourd'hui", "Hier", "12 Mars 2026"
  items: Transaction[]
}

function formatGroupLabel(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00')
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)

  if (date.getTime() === today.getTime()) return "Aujourd'hui"
  if (date.getTime() === yesterday.getTime()) return 'Hier'

  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

export const useTransactionsStore = defineStore('transactions', () => {
  const items = ref<Transaction[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const currentMonthId = ref<number | null>(null)

  const groupedByDate = computed((): TransactionGroup[] => {
    const sorted = [...items.value].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    )
    const map = new Map<string, Transaction[]>()
    for (const tx of sorted) {
      const key = tx.date.substring(0, 10)
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(tx)
    }
    return Array.from(map.entries()).map(([date, txItems]) => ({
      date,
      label: formatGroupLabel(date),
      items: txItems,
    }))
  })

  const recentTransactions = computed(() =>
    [...items.value]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5)
  )

  async function fetchForMonth(monthId: number) {
    loading.value = true
    error.value = null
    currentMonthId.value = monthId
    try {
      items.value = await monthsService.getTransactions(monthId)
    } catch (e: unknown) {
      error.value = e instanceof Error ? e.message : 'Erreur lors du chargement'
    } finally {
      loading.value = false
    }
  }

  async function createTransaction(monthId: number, payload: Partial<Transaction>) {
    const tx = await monthsService.createTransaction(monthId, payload)
    items.value.unshift(tx)
    return tx
  }

  async function updateTransaction(monthId: number, txId: number, payload: Partial<Transaction>) {
    const updated = await monthsService.updateTransaction(monthId, txId, payload)
    const idx = items.value.findIndex(t => t.id === txId)
    if (idx !== -1) items.value[idx] = updated
    return updated
  }

  async function deleteTransaction(monthId: number, txId: number) {
    await monthsService.deleteTransaction(monthId, txId)
    items.value = items.value.filter(t => t.id !== txId)
  }

  function clear() {
    items.value = []
    currentMonthId.value = null
    error.value = null
  }

  return {
    items,
    loading,
    error,
    currentMonthId,
    groupedByDate,
    recentTransactions,
    fetchForMonth,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    clear,
  }
})
