import api from "./axios";

export const createCrudApi = (
  endpoint,
  createRoute,
  updateRoute,
  deleteRoute,
) => ({
  getAll: async () => {
    const response = await api.get(`/${endpoint}`);
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/${endpoint}/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post(`/${endpoint}/${createRoute}`, data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/${endpoint}/${updateRoute}/${id}`, data);
    return response.data;
  },

  remove: async (id) => {
    const response = await api.delete(`/${endpoint}/${deleteRoute}/${id}`);
    return response.data;
  },
});
