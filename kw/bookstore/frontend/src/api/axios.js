import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('bookstore_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('bookstore_token');
      localStorage.removeItem('bookstore_user');
      if (
        !window.location.pathname.includes('/login') &&
        !window.location.pathname.includes('/register')
      ) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
};

export const booksAPI = {
  /** Paginated catalog (Spring `Page` JSON). */
  getPage: (params) => api.get('/books', { params }),
  getById: (id) => api.get(`/books/${id}`),
  create: (data) => api.post('/admin/books', data),
  update: (id, data) => api.put(`/admin/books/${id}`, data),
  delete: (id) => api.delete(`/admin/books/${id}`),
};

export const categoriesAPI = {
  getAll: () => api.get('/categories'),
  create: (data) => api.post('/admin/categories', data),
  update: (id, data) => api.put(`/admin/categories/${id}`, data),
  delete: (id) => api.delete(`/admin/categories/${id}`),
};

export const ordersAPI = {
  create: (data) => api.post('/orders', data),
  getAll: () => api.get('/orders'),
  updateStatus: (id, status) => api.put(`/admin/orders/${id}/status`, { status }),
  getAllAdmin: (params) => api.get('/admin/orders', { params }),
};

export const paymentsAPI = {
  process: (data) => api.post('/payments', data),
};

export const reviewsAPI = {
  getForBook: (bookId) => api.get(`/books/${bookId}/reviews`),
  create: (bookId, data) => api.post(`/books/${bookId}/reviews`, data),
};

/** Избранное (та же сущность, что была wishlist на бэке). */
export const favoritesAPI = {
  getAll: () => api.get('/favorites'),
  add: (bookId) => api.post('/favorites', { bookId }),
  remove: (favoriteId) => api.delete(`/favorites/${favoriteId}`),
  removeByBook: (bookId) => api.delete(`/favorites/by-book/${bookId}`),
};

export const uploadAPI = {
  upload: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const token = localStorage.getItem('bookstore_token');
    return axios.post(`${API_BASE_URL}/admin/upload`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },
};

export const usersAPI = {
  getAll: () => api.get('/admin/users'),
};

export const getImageSrc = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  const baseUrl = API_BASE_URL.replace('/api', '');
  return `${baseUrl}${url}`;
};

export default api;
