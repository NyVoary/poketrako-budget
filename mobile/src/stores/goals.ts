import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import goalsService, { type Goal, type CreateGoalPayload, type UpdateGoalPayload } from '../services/goals'

export const useGoalsStore = defineStore('goals', () => {
  const items = ref<Goal[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const activeGoals = computed(() => items.value.filter(g => g.status === 'active'))
  const completedGoals = computed(() => items.value.filter(g => g.status === 'completed'))
  const totalSaved = computed(() => items.value.reduce((sum, g) => sum + g.current_amount, 0))

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      items.value = await goalsService.getAll()
    } catch (e: unknown) {
      error.value = e instanceof Error ? e.message : 'Erreur lors du chargement'
    } finally {
      loading.value = false
    }
  }

  async function create(payload: CreateGoalPayload) {
    const goal = await goalsService.create(payload)
    items.value.push(goal)
    return goal
  }

  async function update(id: number, payload: UpdateGoalPayload) {
    const updated = await goalsService.update(id, payload)
    const idx = items.value.findIndex(g => g.id === id)
    if (idx !== -1) items.value[idx] = updated
    return updated
  }

  async function remove(id: number) {
    await goalsService.remove(id)
    items.value = items.value.filter(g => g.id !== id)
  }

  async function addFunds(id: number, amount: number) {
    const updated = await goalsService.addFunds(id, amount)
    const idx = items.value.findIndex(g => g.id === id)
    if (idx !== -1) items.value[idx] = updated
    return updated
  }

  return { items, loading, error, activeGoals, completedGoals, totalSaved, fetchAll, create, update, remove, addFunds }
})
