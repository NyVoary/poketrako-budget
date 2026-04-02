import api from './api'

export interface Goal {
  id: number
  name: string
  target_amount: number
  current_amount: number
  deadline: string | null
  status: 'active' | 'completed' | 'cancelled'
  progress: number // 0–100
  monthly_recommendation: number | null
  created_at: string
  updated_at: string
}

export interface CreateGoalPayload {
  name: string
  target_amount: number
  deadline?: string
}

export interface UpdateGoalPayload {
  name?: string
  target_amount?: number
  deadline?: string | null
}

const goalsService = {
  async getAll(): Promise<Goal[]> {
    const { data } = await api.get('/goals')
    return data.data ?? data
  },

  async getOne(id: number): Promise<Goal> {
    const { data } = await api.get(`/goals/${id}`)
    return data.data ?? data
  },

  async create(payload: CreateGoalPayload): Promise<Goal> {
    const { data } = await api.post('/goals', payload)
    return data.data ?? data
  },

  async update(id: number, payload: UpdateGoalPayload): Promise<Goal> {
    const { data } = await api.put(`/goals/${id}`, payload)
    return data.data ?? data
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/goals/${id}`)
  },

  async addFunds(id: number, amount: number): Promise<Goal> {
    const { data } = await api.post(`/goals/${id}/fund`, { amount })
    return data.data ?? data
  },
}

export default goalsService
