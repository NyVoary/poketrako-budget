import api from './api'

// Named AppEvent to avoid collision with browser's global Event type
export interface AppEvent {
  id: number
  name: string
  description: string | null
  estimated_budget: number
  start_date: string
  end_date: string
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled'
  completed_at: string | null
  actual_spent: number
  monthly_reservation: number | null
  category?: {
    id: number
    name: string
    type: string
  }
  created_at: string
  updated_at: string
}

export interface CreateEventPayload {
  name: string
  start_date: string
  end_date: string
  estimated_budget: number
  category_id?: number
  description?: string
}

export interface UpdateEventPayload {
  name?: string
  start_date?: string
  end_date?: string
  estimated_budget?: number
  category_id?: number
  description?: string
}

const eventsService = {
  async getAll(): Promise<AppEvent[]> {
    const { data } = await api.get('/events')
    return data.data ?? data
  },

  async getOne(id: number): Promise<AppEvent> {
    const { data } = await api.get(`/events/${id}`)
    return data.data ?? data
  },

  async create(payload: CreateEventPayload): Promise<AppEvent> {
    const { data } = await api.post('/events', payload)
    return data.data ?? data
  },

  async update(id: number, payload: UpdateEventPayload): Promise<AppEvent> {
    const { data } = await api.put(`/events/${id}`, payload)
    return data.data ?? data
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/events/${id}`)
  },

  async complete(id: number): Promise<AppEvent> {
    const { data } = await api.post(`/events/${id}/complete`)
    return data.data ?? data
  },
}

export default eventsService
