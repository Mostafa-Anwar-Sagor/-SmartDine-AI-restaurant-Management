import axios from 'axios';

const API = axios.create({
    baseURL: '/api',
    headers: { 'Content-Type': 'application/json' },
});

// Add auth token to requests
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Auth
export const login = (data) => API.post('/auth/login/', data);
export const register = (data) => API.post('/auth/register/', data);
export const googleLogin = (credential) => API.post('/auth/google/', { credential });
export const getProfile = () => API.get('/auth/profile/');
export const updateProfile = (data) => API.put('/auth/profile/', data);

// Menu
export const getCategories = () => API.get('/menu/categories/');
export const getMenuItems = (params) => API.get('/menu/items/', { params });
export const getFeaturedItems = () => API.get('/menu/items/featured/');
export const getMenuItem = (slug) => API.get(`/menu/items/${slug}/`);
export const createReview = (itemId, data) => API.post(`/menu/items/${itemId}/review/`, data);

// Orders
export const createOrder = (data) => API.post('/orders/create/', data);
export const getOrders = (params) => API.get('/orders/', { params });
export const getOrder = (orderId) => API.get(`/orders/${orderId}/`);
export const trackOrder = (orderId) => API.get(`/orders/${orderId}/track/`);
export const updateOrderStatus = (orderId, data) => API.patch(`/orders/${orderId}/status/`, data);

// Reservations
export const createReservation = (data) => API.post('/reservations/create/', data);
export const getReservations = (params) => API.get('/reservations/', { params });
export const checkAvailability = (params) => API.get('/reservations/availability/', { params });

// AI
export const sendChatMessage = (message) => API.post('/ai/chat/', { message });
export const getRecommendations = (params) => API.get('/ai/recommendations/', { params });
export const analyzeSentiment = (text) => API.post('/ai/sentiment/', { text });
export const smartSearch = (query) => API.get('/ai/search/', { params: { q: query } });

// Analytics
export const getDashboardStats = () => API.get('/analytics/dashboard/');
export const getRevenueChart = (days) => API.get('/analytics/revenue/', { params: { days } });

// Admin — Menu CRUD
export const adminGetMenuItems = () => API.get('/menu/admin/items/');
export const adminCreateMenuItem = (data) => API.post('/menu/admin/items/', data);
export const adminUpdateMenuItem = (id, data) => API.put(`/menu/admin/items/${id}/`, data);
export const adminDeleteMenuItem = (id) => API.delete(`/menu/admin/items/${id}/`);

// Admin — Reservations
export const adminUpdateReservation = (id, data) => API.patch(`/reservations/${id}/`, data);

export default API;
