import api from './api';

export const propertyService = {
  async getProperties(params = {}) {
    const { data } = await api.get('/properties', { params });
    return data.data;
  },

  async searchProperties(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );
    const { data } = await api.get('/properties/search', { params: cleanParams });
    return data.data;
  },

  async getPropertyById(id) {
    const { data } = await api.get(`/properties/${id}`);
    return data.data;
  },

  async createProperty(payload) {
    const { data } = await api.post('/properties', payload);
    return data.data;
  },

  async updateProperty(id, payload) {
    const { data } = await api.put(`/properties/${id}`, payload);
    return data.data;
  },

  async deleteProperty(id) {
    const { data } = await api.delete(`/properties/${id}`);
    return data.data;
  },

  async getOwnerProperties(params = {}) {
    const { data } = await api.get('/properties/owner/me', { params });
    return data.data;
  },

  async getPopularLocations() {
    const { data } = await api.get('/properties/locations');
    return data.data;
  },
};
