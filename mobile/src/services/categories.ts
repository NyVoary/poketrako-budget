import api from './api';

export interface Category {
  id: number;
  name: string;
  type: 'fixe' | 'variable';
}

export const categoriesService = {
  async getAll(): Promise<Category[]> {
    const { data } = await api.get('/categories');
    return data.data || data;
  },

  async create(payload: { name: string; type: string }): Promise<Category> {
    const { data } = await api.post('/categories', payload);
    return data.data || data;
  },

  async update(id: number, payload: { name: string; type: string }): Promise<Category> {
    const { data } = await api.put(`/categories/${id}`, payload);
    return data.data || data;
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/categories/${id}`);
  },
};
