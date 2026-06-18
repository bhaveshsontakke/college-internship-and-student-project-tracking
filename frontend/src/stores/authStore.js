import { create } from 'zustand';
import { authAPI } from '../services/api';

export const useAuthStore = create((set) => ({
  user: null,
  student: null,
  token: localStorage.getItem('authToken') || null,
  loading: false,
  error: null,

  register: async (data) => {
    set({ loading: true, error: null });
    try {
      let payload = data;
      if (data.collegeIdProof instanceof File) {
        payload = new FormData();
        Object.entries(data).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            payload.append(key, value);
          }
        });
      }
      const response = await authAPI.register(payload);
      localStorage.setItem('authToken', response.data.token);
      set({
        user: response.data.user,
        student: response.data.student,
        token: response.data.token,
        loading: false,
      });
      return response.data;
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Registration failed';
      set({ error: errorMsg, loading: false });
      throw error;
    }
  },

  login: async (email, password, role) => {
    set({ loading: true, error: null });
    try {
      const response = await authAPI.login({ email, password, role });
      localStorage.setItem('authToken', response.data.token);
      set({
        user: response.data.user,
        student: response.data.student || null,
        token: response.data.token,
        loading: false,
      });
      return response.data;
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Login failed';
      set({ error: errorMsg, loading: false });
      throw error;
    }
  },

  verify: async () => {
    set({ loading: true });
    try {
      const response = await authAPI.verify();
      set({
        user: response.data.user,
        student: response.data.student || null,
        loading: false,
      });
      return response.data;
    } catch (error) {
      localStorage.removeItem('authToken');
      set({ user: null, student: null, token: null, loading: false, error: null });
    }
  },

  logout: () => {
    localStorage.removeItem('authToken');
    set({ user: null, student: null, token: null, error: null });
  },

  clearError: () => set({ error: null }),
}));
