/**
 * Central API Service for EventPass using Fetch API
 */

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

/**
 * Standard HTTP Request Wrapper
 */
const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('eventpass_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers
  };

  const config = {
    ...options,
    headers
  };

  if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
    config.body = JSON.stringify(config.body);
  }

  try {
    const url = `${BASE_URL}${endpoint}`;
    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const error = new Error(data.message || `Request failed with status ${response.status}`);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (err) {
    throw err;
  }
};

export const api = {
  // Auth Endpoints
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  getMe: () => request('/auth/me'),
  updateProfile: (payload) => request('/auth/profile', { method: 'PUT', body: payload }),
  forgotPassword: (payload) => request('/auth/forgot-password', { method: 'POST', body: payload }),
  resetPassword: (payload) => request('/auth/reset-password', { method: 'POST', body: payload }),

  // Event Endpoints
  getEvents: (params = {}) => {
    const query = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
        query.append(key, params[key]);
      }
    });
    return request(`/events?${query.toString()}`);
  },
  getEventById: (id) => request(`/events/${id}`),
  createEvent: (payload) => request('/events', { method: 'POST', body: payload }),
  updateEvent: (id, payload) => request(`/events/${id}`, { method: 'PUT', body: payload }),
  updateEventStatus: (id, status) => request(`/events/${id}/status`, { method: 'PATCH', body: { status } }),
  deleteEvent: (id) => request(`/events/${id}`, { method: 'DELETE' }),
  getOrganiserEvents: () => request('/events/organiser/my-events'),

  // Booking Endpoints
  createBooking: (payload) => request('/bookings', { method: 'POST', body: payload }),
  getMyBookings: () => request('/bookings/my-bookings'),
  getBookingById: (id) => request(`/bookings/${id}`),
  getBookingByCode: (code) => request(`/bookings/code/${code}`),
  cancelBooking: (id) => request(`/bookings/${id}/cancel`, { method: 'PATCH' }),
  getEventBookings: (eventId) => request(`/bookings/event/${eventId}`),
  getAllBookings: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/bookings?${query}`);
  },

  // Analytics Endpoints
  getPublicStats: () => request('/analytics/public'),
  getOrganiserStats: () => request('/analytics/organiser'),
  getAdminStats: () => request('/analytics/admin'),

  // User Management Endpoints (Admin)
  getUsers: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/users?${query}`);
  },
  toggleUserStatus: (id) => request(`/users/${id}/status`, { method: 'PATCH' }),
  deleteUser: (id) => request(`/users/${id}`, { method: 'DELETE' })
};

export default api;
