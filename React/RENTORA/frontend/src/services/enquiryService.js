import api from './api';

export const enquiryService = {
  async createEnquiry(payload) {
    const { data } = await api.post('/enquiries', payload);
    return data.data;
  },

  async getMyEnquiries() {
    const { data } = await api.get('/enquiries');
    return data.data;
  },

  async getOwnerEnquiries() {
    const { data } = await api.get('/owner/enquiries');
    return data.data;
  },

  async updateEnquiryStatus(id, status) {
    const { data } = await api.patch(`/owner/enquiries/${id}`, { status });
    return data.data;
  },
};
