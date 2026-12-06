import api from './api';

const summaryService = {
  async get(month) {
    const { data } = await api.get('/summary', {
      params: month ? { month } : undefined,
    });
    return data;
  },
};

export default summaryService;
