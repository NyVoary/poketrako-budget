import api from './api';

export interface CurrentMonthStats {
  month: {
    id: number;
    year: number;
    month: number;
    revenue: number;
    balance: number;
    status: string;
  };
  total_revenues: number;
  total_expenses: number;
  balance: number;
  transaction_count: number;
  expense_breakdown: Array<{
    category: string;
    total: number;
  }>;
  fixed_charges: {
    total: number;
    paid: number;
    unpaid: number;
  };
}

export interface EvolutionData {
  labels: string[];
  revenues: number[];
  expenses: number[];
  balances: number[];
}

export const dashboardService = {
  async getCurrentMonth(): Promise<CurrentMonthStats> {
    const { data } = await api.get('/dashboard/current-month');
    return data;
  },

  async getEvolution(months: number = 6): Promise<EvolutionData> {
    const { data } = await api.get('/dashboard/evolution', { params: { months } });
    return data;
  },

  async getComparison(): Promise<any> {
    const { data } = await api.get('/dashboard/comparison');
    return data;
  },
};
