import api from './api';

export const favoriteService = {
  async getFavorites() {
    const { data } = await api.get('/favorites');
    return data.data;
  },

  async addFavorite(propertyId) {
    const { data } = await api.post(`/favorites/${propertyId}`);
    return data.data;
  },

  async removeFavorite(propertyId) {
    const { data } = await api.delete(`/favorites/${propertyId}`);
    return data.data;
  },
};
