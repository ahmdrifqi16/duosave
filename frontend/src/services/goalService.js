import api from './api';

const goalService = {
  async list() {
    const { data } = await api.get('/goals');
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/goals', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/goals/${id}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/goals/${id}`);
    return data;
  },
};

export default goalService;
