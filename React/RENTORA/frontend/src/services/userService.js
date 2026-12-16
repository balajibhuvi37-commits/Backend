import api from './api';

export const userService = {
  async getProfile() {
    const { data } = await api.get('/users/profile');
    return data.data;
  },

  async updateProfile(payload) {
    const { data } = await api.put('/users/profile', payload);
    return data.data;
  },

  async submitContact(payload) {
    const { data } = await api.post('/contact', payload);
    return data.data;
  },
};
