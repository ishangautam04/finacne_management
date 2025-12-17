import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const ML_API_BASE_URL = process.env.REACT_APP_ML_API_URL || 'http://localhost:8000';

// Create axios instances
const api = axios.create({
  baseURL: API_BASE_URL,
});

const mlApi = axios.create({
  baseURL: ML_API_BASE_URL,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Finance API calls
export const financeAPI = {
  // Add or update finance record
  saveRecord: async (recordData) => {
    const response = await api.post('/finance/record', recordData);
    return response.data;
  },

  // Get user's finance records
  getRecords: async (params = {}) => {
    const response = await api.get('/finance/records', { params });
    return response.data;
  },

  // Get specific record
  getRecord: async (year, month) => {
    const response = await api.get(`/finance/record/${year}/${month}`);
    return response.data;
  },

  // Delete record
  deleteRecord: async (year, month) => {
    const response = await api.delete(`/finance/record/${year}/${month}`);
    return response.data;
  },

  // Get spending analysis
  getAnalysis: async (year) => {
    const response = await api.get('/finance/analysis', { params: { year } });
    return response.data;
  },

  // Get ML predictions
  getPredictions: async (financeData) => {
    const response = await api.post('/finance/predict', financeData);
    return response.data;
  }
};

// User API calls
export const userAPI = {
  // Update user profile
  updateProfile: async (profileData) => {
    const response = await api.put('/users/profile', profileData);
    return response.data;
  },

  // Financial goals
  addGoal: async (goalData) => {
    const response = await api.post('/users/goals', goalData);
    return response.data;
  },

  updateGoal: async (goalId, goalData) => {
    const response = await api.put(`/users/goals/${goalId}`, goalData);
    return response.data;
  },

  deleteGoal: async (goalId) => {
    const response = await api.delete(`/users/goals/${goalId}`);
    return response.data;
  },

  getGoals: async () => {
    const response = await api.get('/users/goals');
    return response.data;
  }
};

// ML API calls (direct to FastAPI)
export const mlAPI = {
  // Analyze finance data
  analyzeFinance: async (financeData) => {
    const response = await mlApi.post('/analyze-finance', financeData);
    return response.data;
  },

  // Predict spending
  predictSpending: async (financeData) => {
    const response = await mlApi.post('/predict-spending', financeData);
    return response.data;
  },

  // Health check
  healthCheck: async () => {
    const response = await mlApi.get('/health');
    return response.data;
  }
};

// Utility functions
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatPercentage = (percentage) => {
  return `${percentage.toFixed(1)}%`;
};

export const getMonthName = (monthNumber) => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return months[monthNumber - 1];
};

export const getCurrentMonth = () => new Date().getMonth() + 1;
export const getCurrentYear = () => new Date().getFullYear();

// Error handler
export const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error status
    return error.response.data?.message || 'An error occurred';
  } else if (error.request) {
    // Request was made but no response received
    return 'Network error. Please check your connection.';
  } else {
    // Something else happened
    return error.message || 'An unexpected error occurred';
  }
};

export default api;
