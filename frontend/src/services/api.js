import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Helper function to get current user ID from localStorage
export const getUserId = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  return user ? user.id : null;
};

// Users API
export const authService = {
  login: async (email, password) => {
    const response = await api.post('/users/login', { email, password });
    return response.data;
  },
  register: async (name, email, password) => {
    const response = await api.post('/users', { name, email, password });
    return response.data;
  },
};

// Categories API
export const categoryService = {
  getAll: async () => {
    const response = await api.get('/categories');
    return response.data;
  },
  getByType: async (type) => {
    const response = await api.get(`/categories?type=${type}`);
    return response.data;
  },
  create: async (category) => {
    const response = await api.post('/categories', category);
    return response.data;
  },
  update: async (id, category) => {
    const response = await api.put(`/categories/${id}`, category);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/categories/${id}`);
    return response.data;
  },
};

// Transactions API
export const transactionService = {
  getAll: async (filters = {}) => {
    const userId = getUserId();
    if (!userId) throw new Error('User not logged in');
    
    // Construct query parameters
    const params = new URLSearchParams();
    params.append('userId', userId);
    if (filters.type) params.append('type', filters.type);
    if (filters.categoryId) params.append('categoryId', filters.categoryId);
    if (filters.search) params.append('search', filters.search);
    
    const response = await api.get(`/transactions?${params.toString()}`);
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/transactions/${id}`);
    return response.data;
  },
  create: async (transactionData) => {
    const userId = getUserId();
    if (!userId) throw new Error('User not logged in');

    const transaction = {
      title: transactionData.title,
      amount: parseFloat(transactionData.amount),
      date: transactionData.date,
      description: transactionData.description,
      type: transactionData.type,
      user: { id: userId },
      category: { id: parseInt(transactionData.categoryId) },
    };
    
    const response = await api.post('/transactions', transaction);
    return response.data;
  },
  update: async (id, transactionData) => {
    const userId = getUserId();
    if (!userId) throw new Error('User not logged in');

    const transaction = {
      id: id,
      title: transactionData.title,
      amount: parseFloat(transactionData.amount),
      date: transactionData.date,
      description: transactionData.description,
      type: transactionData.type,
      user: { id: userId },
      category: { id: parseInt(transactionData.categoryId) },
    };

    const response = await api.put(`/transactions/${id}`, transaction);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/transactions/${id}`);
    return response.data;
  },
};

// Dashboard API
export const dashboardService = {
  getSummary: async () => {
    const userId = getUserId();
    if (!userId) throw new Error('User not logged in');
    
    const response = await api.get(`/dashboard/summary?userId=${userId}`);
    return response.data;
  },
};

export default api;
