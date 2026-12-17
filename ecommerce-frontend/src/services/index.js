/**
 * services/index.js — Tous les services API de l'application
 * Chaque service regroupe les appels relatifs à une ressource.
 */
import api from './api'

/* 🔐 AUTH SERVICE */
export const authService = {
  login: (credentials) => api.post('/api/auth/login', credentials),
  register: (userData) => api.post('/api/auth/register', userData),
  getProfile: () => api.get('/api/auth/me'),
  updateProfile: (data) => api.put('/api/auth/me', data),
  changePassword: (data) => api.put('/api/auth/change-password', data),
}


/* 🗂️ CATEGORY SERVICE */
export const categoryService = {
  getAll:    ()           => api.get('/api/categories'),
  getById:   (id)         => api.get(`/api/categories/${id}`),
  create:    (data)       => api.post('/api/categories', data),
  update:    (id, data)   => api.put(`/api/categories/${id}`, data),
  delete:    (id)         => api.delete(`/api/categories/${id}`),
}

/* 📦 PRODUCT SERVICE */
export const productService = {
  getAll:    (params = {}) => api.get('/api/products', { params }),
  getById:   (id)          => api.get(`/api/products/${id}`),
  create:    (data)        => api.post('/api/products', data),
  update:    (id, data)    => api.put(`/api/products/${id}`, data),
  delete:    (id)          => api.delete(`/api/products/${id}`),
  uploadImage: (id, formData) =>
    api.post(`/api/products/${id}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
}

/* 🛒 CART SERVICE */
export const cartService = {
  get:           ()               => api.get('/api/cart'),
  addItem:       (productId, qty) => api.post('/api/cart/items', { productId, quantity: qty }),
  updateItem:    (itemId, qty)    => api.put(`/api/cart/items/${itemId}`, { quantity: qty }),
  removeItem:    (itemId)         => api.delete(`/api/cart/items/${itemId}`),
  clear:         ()               => api.delete('/api/cart'),
  merge:         (items)          => api.post('/api/cart/merge', { items }),
}

/* 🧾 ORDER SERVICE */
export const orderService = {
  create:      (data)        => api.post('/api/orders', data),
  getMyOrders: (params = {}) => api.get('/api/orders/my', { params }),
  getById:     (id)          => api.get(`/api/orders/${id}`),
  cancel:      (id)          => api.put(`/api/orders/${id}/cancel`),
}

/* 🛡️ ADMIN SERVICE */
export const adminService = {
  getStats:       ()            => api.get('/api/admin/stats'),
  getSalesChart:  (period)      => api.get('/api/admin/stats/sales', { params: { period } }),
  getAllOrders:   (params = {}) => api.get('/api/admin/orders', { params }),
  getOrderById:   (id)          => api.get(`/api/admin/orders/${id}`),
  updateOrderStatus: (id, status) => api.put(`/api/admin/orders/${id}/status`, { status }),
  getAllUsers:    (params = {}) => api.get('/api/admin/users', { params }),
  getUserById:    (id)          => api.get(`/api/admin/users/${id}`),
  updateUser:     (id, data)    => api.put(`/api/admin/users/${id}`, data),
  deleteUser:     (id)          => api.delete(`/api/admin/users/${id}`),
  toggleRole:     (id)          => api.put(`/api/admin/users/${id}/toggle-role`),
}
