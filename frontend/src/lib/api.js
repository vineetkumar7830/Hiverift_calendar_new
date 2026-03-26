import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Attach JWT token to admin requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && config.url.startsWith('/admin')) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const apiService = {
  // Public
  getAvailableSlots: (date) => api.get(`/slots/available?date=${date}`),
  bookSlot: (data) => api.post('/slots/book', data),
  cancelSlot: (token) => api.patch('/slots/cancel', { token }),
  rescheduleSlot: (data) => api.patch('/slots/reschedule', data),

  // Admin
  login: (email, password) => api.post('/admin/login', { email, password }),
  getBookings: () => api.get('/admin/bookings'),
  toggleSlot: (data) => api.post('/admin/toggle-slot', data),
  getConfig: (date) => api.get(`/admin/config?date=${date}`),
};
