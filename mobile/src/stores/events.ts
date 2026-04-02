import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import eventsService, { type AppEvent, type CreateEventPayload, type UpdateEventPayload } from '../services/events'

export const useEventsStore = defineStore('events', () => {
  const items = ref<AppEvent[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const upcomingEvents = computed(() => items.value.filter(e => e.status === 'upcoming'))
  const ongoingEvents = computed(() => items.value.filter(e => e.status === 'ongoing'))
  const activeEvents = computed(() => items.value.filter(e => e.status === 'upcoming' || e.status === 'ongoing'))

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      items.value = await eventsService.getAll()
    } catch (e: unknown) {
      error.value = e instanceof Error ? e.message : 'Erreur lors du chargement'
    } finally {
      loading.value = false
    }
  }

  async function create(payload: CreateEventPayload) {
    const event = await eventsService.create(payload)
    items.value.push(event)
    return event
  }

  async function update(id: number, payload: UpdateEventPayload) {
    const updated = await eventsService.update(id, payload)
    const idx = items.value.findIndex(e => e.id === id)
    if (idx !== -1) items.value[idx] = updated
    return updated
  }

  async function remove(id: number) {
    await eventsService.remove(id)
    items.value = items.value.filter(e => e.id !== id)
  }

  async function complete(id: number) {
    const updated = await eventsService.complete(id)
    const idx = items.value.findIndex(e => e.id === id)
    if (idx !== -1) items.value[idx] = updated
    return updated
  }

  return { items, loading, error, upcomingEvents, ongoingEvents, activeEvents, fetchAll, create, update, remove, complete }
})
