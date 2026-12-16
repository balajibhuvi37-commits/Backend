import api from './api';

export const uploadService = {
  async uploadImages(files, onUploadProgress) {
    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append('images', file);
    });

    const { data } = await api.post('/uploads', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress,
    });

    return data.data.urls || [];
  },
};
