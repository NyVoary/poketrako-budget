import api from './api'

export interface FixedCharge {
  id: number
  name: string
  amount: number
  is_active: boolean
  category?: {
    id: number
    name: string
    type: string
  }
  created_at: string
}

export interface CreateFixedChargePayload {
  name: string
  amount: number
  category_id?: number
}

export interface UpdateFixedChargePayload {
  name?: string
  amount?: number
  is_active?: boolean
  category_id?: number
}

export interface MonthFixedCharge {
  id: number
  fixed_charge_id: number
  is_paid: boolean
  fixed_charge: FixedCharge
}

const fixedChargesService = {
  async getAll(): Promise<FixedCharge[]> {
    const { data } = await api.get('/fixed-charges')
    return data.data ?? data
  },

  async create(payload: CreateFixedChargePayload): Promise<FixedCharge> {
    const { data } = await api.post('/fixed-charges', payload)
    return data.data ?? data
  },

  async update(id: number, payload: UpdateFixedChargePayload): Promise<FixedCharge> {
    const { data } = await api.put(`/fixed-charges/${id}`, payload)
    return data.data ?? data
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/fixed-charges/${id}`)
  },

  async getForMonth(monthId: number): Promise<MonthFixedCharge[]> {
    const { data } = await api.get(`/months/${monthId}/fixed-charges`)
    return data.data ?? data
  },

  async payCharge(monthId: number, fixedChargeId: number): Promise<MonthFixedCharge> {
    const { data } = await api.post(`/months/${monthId}/fixed-charges/${fixedChargeId}/pay`)
    return data.data ?? data
  },

  async ignoreCharge(monthId: number, fixedChargeId: number): Promise<MonthFixedCharge> {
    const { data } = await api.post(`/months/${monthId}/fixed-charges/${fixedChargeId}/ignore`)
    return data.data ?? data
  },
}

export default fixedChargesService
