import axios from 'axios'

export const API_BASE_URL = 'http://localhost:8000/api'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
})

// Attach customer and admin tokens dynamically
apiClient.interceptors.request.use((config) => {
  const customerToken = localStorage.getItem('pkl_token')
  const adminToken = localStorage.getItem('pkl_admin_token')

  if (config.url?.startsWith('/admin') && adminToken) {
    config.headers['Authorization'] = `Bearer ${adminToken}`
    config.headers['X-Admin-Token'] = adminToken
  } else if (customerToken) {
    config.headers['Authorization'] = `Bearer ${customerToken}`
    config.headers['X-Auth-Token'] = customerToken
  }

  return config
})

// Response handler
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error)
  }
)

export const storefrontApi = {
  getHome: async () => (await apiClient.get('/home')).data,
  getProducts: async (params?: Record<string, any>) => (await apiClient.get('/products', { params })).data,
  getProduct: async (slug: string) => (await apiClient.get(`/products/${slug}`)).data,
  getSeries: async () => (await apiClient.get('/series')).data,
  getCategories: async () => (await apiClient.get('/categories')).data,
  validateCoupon: async (code: string, subtotal: number) =>
    (await apiClient.post('/coupons/validate', { code, subtotal })).data,
  checkout: async (data: any) => (await apiClient.post('/checkout', data)).data,
  verifyPayment: async (data: any) => (await apiClient.post('/payment/verify', data)).data,
  submitCustomOrder: async (formData: FormData) =>
    (await apiClient.post('/custom-orders', formData, { headers: { 'Content-Type': 'multipart/form-data' } })).data,
  submitContact: async (data: any) => (await apiClient.post('/contact', data)).data,
}

export const customerApi = {
  register: async (data: any) => (await apiClient.post('/auth/register', data)).data,
  login: async (data: any) => (await apiClient.post('/auth/login', data)).data,
  logout: async () => (await apiClient.post('/auth/logout')).data,
  getMe: async () => (await apiClient.get('/auth/me')).data,
  getOrders: async () => (await apiClient.get('/account/orders')).data,
  getOrder: async (orderNumber: string) => (await apiClient.get(`/account/orders/${orderNumber}`)).data,
  cancelOrder: async (orderNumber: string, reason?: string) =>
    (await apiClient.post(`/account/orders/${orderNumber}/cancel`, { reason })).data,
  getWishlist: async () => (await apiClient.get('/account/wishlist')).data,
  toggleWishlist: async (productId: number) => (await apiClient.post('/account/wishlist/toggle', { product_id: productId })).data,
  updateProfile: async (data: any) => (await apiClient.put('/account/profile', data)).data,
  changePassword: async (data: any) => (await apiClient.put('/account/password', data)).data,
  getAddresses: async () => (await apiClient.get('/account/addresses')).data,
  storeAddress: async (data: any) => (await apiClient.post('/account/addresses', data)).data,
  deleteAddress: async (id: number) => (await apiClient.delete(`/account/addresses/${id}`)).data,
  setDefaultAddress: async (id: number) => (await apiClient.patch(`/account/addresses/${id}/default`)).data,
  submitReview: async (productId: number, data: any) =>
    (await apiClient.post(`/products/${productId}/reviews`, data)).data,
}

export const adminApi = {
  login: async (data: any) => (await apiClient.post('/admin/auth/login', data)).data,
  getMe: async () => (await apiClient.get('/admin/auth/me')).data,
  logout: async () => (await apiClient.post('/admin/auth/logout')).data,
  getStats: async () => (await apiClient.get('/admin/stats')).data,
  uploadMedia: async (formData: FormData) =>
    (await apiClient.post('/admin/media/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })).data,

  getProducts: async () => (await apiClient.get('/admin/products')).data,
  createProduct: async (data: any) => (await apiClient.post('/admin/products', data)).data,
  updateProduct: async (id: number, data: any) => (await apiClient.put(`/admin/products/${id}`, data)).data,
  deleteProduct: async (id: number) => (await apiClient.delete(`/admin/products/${id}`)).data,

  getOrders: async () => (await apiClient.get('/admin/orders')).data,
  updateOrderStatus: async (id: number, status: string, note?: string) =>
    (await apiClient.put(`/admin/orders/${id}/status`, { status, note })).data,
  updateOrderTracking: async (id: number, carrier: string, trackingNumber: string, url?: string) =>
    (await apiClient.put(`/admin/orders/${id}/tracking`, { shipping_carrier: carrier, tracking_number: trackingNumber, tracking_url: url })).data,

  getCustomers: async () => (await apiClient.get('/admin/customers')).data,
  toggleCustomerActive: async (id: number) => (await apiClient.patch(`/admin/customers/${id}/toggle-active`)).data,

  getCoupons: async () => (await apiClient.get('/admin/coupons')).data,
  createCoupon: async (data: any) => (await apiClient.post('/admin/coupons', data)).data,
  deleteCoupon: async (id: number) => (await apiClient.delete(`/admin/coupons/${id}`)).data,

  getReviews: async () => (await apiClient.get('/admin/reviews')).data,
  toggleReviewApproved: async (id: number) => (await apiClient.patch(`/admin/reviews/${id}/toggle-approved`)).data,
  replyReview: async (id: number, reply: string) => (await apiClient.post(`/admin/reviews/${id}/reply`, { admin_reply: reply })).data,
  deleteReview: async (id: number) => (await apiClient.delete(`/admin/reviews/${id}`)).data,

  getCustomOrders: async () => (await apiClient.get('/admin/custom-orders')).data,
  updateCustomOrder: async (id: number, data: any) => (await apiClient.put(`/admin/custom-orders/${id}`, data)).data,

  getSeries: async () => (await apiClient.get('/admin/series')).data,
  createSeries: async (data: any) => (await apiClient.post('/admin/series', data)).data,
  deleteSeries: async (id: number) => (await apiClient.delete(`/admin/series/${id}`)).data,

  getCategories: async () => (await apiClient.get('/admin/categories')).data,
  createCategory: async (data: any) => (await apiClient.post('/admin/categories', data)).data,
  deleteCategory: async (id: number) => (await apiClient.delete(`/admin/categories/${id}`)).data,

  getSettings: async () => (await apiClient.get('/admin/settings')).data,
  updateSettings: async (data: any) => (await apiClient.post('/admin/settings', data)).data,
  getCloudinarySignature: async (params: any) => (await apiClient.post('/admin/media/cloudinary-signature', { params })).data,
}
