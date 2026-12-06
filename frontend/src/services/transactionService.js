import api from './api';

const cleanParams = (params = {}) => {
  const result = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '' && value !== 'all') {
      result[key] = value;
    }
  }
  return result;
};

const transactionService = {
  async list(params = {}) {
    const { data } = await api.get('/transactions', { params: cleanParams(params) });
    return data;
  },
  async getOne(id) {
    const { data } = await api.get(`/transactions/${id}`);
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/transactions', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/transactions/${id}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/transactions/${id}`);
    return data;
  },
};

export default transactionService;
