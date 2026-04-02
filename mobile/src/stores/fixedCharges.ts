import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import fixedChargesService, { type FixedCharge, type CreateFixedChargePayload, type UpdateFixedChargePayload } from '../services/fixedCharges'

export const useFixedChargesStore = defineStore('fixedCharges', () => {
  const items = ref<FixedCharge[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const totalMonthly = computed(() =>
    items.value.filter(c => c.is_active).reduce((sum, c) => sum + c.amount, 0)
  )

  const activeCharges = computed(() => items.value.filter(c => c.is_active))

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      items.value = await fixedChargesService.getAll()
    } catch (e: unknown) {
      error.value = e instanceof Error ? e.message : 'Erreur lors du chargement'
    } finally {
      loading.value = false
    }
  }

  async function create(payload: CreateFixedChargePayload) {
    const charge = await fixedChargesService.create(payload)
    items.value.push(charge)
    return charge
  }

  async function update(id: number, payload: UpdateFixedChargePayload) {
    const updated = await fixedChargesService.update(id, payload)
    const idx = items.value.findIndex(c => c.id === id)
    if (idx !== -1) items.value[idx] = updated
    return updated
  }

  async function remove(id: number) {
    await fixedChargesService.remove(id)
    items.value = items.value.filter(c => c.id !== id)
  }

  return { items, loading, error, totalMonthly, activeCharges, fetchAll, create, update, remove }
})
