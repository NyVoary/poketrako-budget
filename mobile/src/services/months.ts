import api from './api';

export interface Month {
  id: number;
  year: number;
  month: number;
  revenue: number;
  balance: number;
  status: 'active' | 'closed';
}

export interface Transaction {
  id: number;
  month_id: number;
  category_id: number | null;
  event_id: number | null;
  type: 'expense' | 'income';
  amount: number;
  description: string | null;
  date: string;
  is_unexpected: boolean;
  is_settled: boolean;
  remaining_amount: number;
  category?: { id: number; name: string; type: string };
}

export const monthsService = {
  async getAll(): Promise<Month[]> {
    const { data } = await api.get('/months');
    return data.data || data;
  },

  async getOne(id: number): Promise<Month> {
    const { data } = await api.get(`/months/${id}`);
    return data.data || data;
  },

  async create(payload: { year: number; month: number; revenue: number }): Promise<Month> {
    const { data } = await api.post('/months', payload);
    return data.data || data;
  },

  async activate(payload: { year: number; month: number; revenue: number }): Promise<Month> {
    const { data } = await api.post('/months/activate', payload);
    return data.data || data;
  },

  async close(id: number): Promise<any> {
    const { data } = await api.post(`/months/${id}/close`);
    return data;
  },

  async getTransactions(monthId: number): Promise<Transaction[]> {
    const { data } = await api.get(`/months/${monthId}/transactions`);
    return data.data || data;
  },

  async createTransaction(monthId: number, payload: Partial<Transaction>): Promise<Transaction> {
    const { data } = await api.post(`/months/${monthId}/transactions`, payload);
    return data.data || data;
  },

  async deleteTransaction(monthId: number, transactionId: number): Promise<void> {
    await api.delete(`/months/${monthId}/transactions/${transactionId}`)
  },

  async updateTransaction(monthId: number, transactionId: number, payload: Partial<Transaction>): Promise<Transaction> {
    const { data } = await api.put(`/months/${monthId}/transactions/${transactionId}`, payload)
    return data.data || data
  },

  async ignoreTransaction(monthId: number, transactionId: number): Promise<Transaction> {
    const { data } = await api.post(`/months/${monthId}/transactions/${transactionId}/ignore`)
    return data.data || data
  },

  async update(id: number, payload: Partial<{ revenue: number }>): Promise<Month> {
    const { data } = await api.put(`/months/${id}`, payload)
    return data.data || data
  },
}
