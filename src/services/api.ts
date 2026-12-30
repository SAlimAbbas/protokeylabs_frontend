import axios, { AxiosRequestConfig } from 'axios'

const API_ROOT = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
export const API_BASE_URL = `${API_ROOT}/api`

export function resolveApiMediaUrl(url?: string | null): string {
  if (!url) return ''
  if (API_ROOT && url.startsWith('/api/')) {
    return `${API_ROOT}${url}`
  }
  return url
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
  withXSRFToken: true,
})

let csrfPromise: Promise<void> | null = null
let unauthenticatedHandler: (() => void) | null = null

export function registerUnauthenticatedHandler(handler: () => void): void {
  unauthenticatedHandler = handler
}

export async function refreshCsrfCookie(): Promise<void> {
  if (!csrfPromise) {
    csrfPromise = axios
      .get(`${API_ROOT}/sanctum/csrf-cookie`, { withCredentials: true })
      .then(() => undefined)
      .finally(() => {
        csrfPromise = null
      })
  }
  return csrfPromise
}

async function ensureCsrfCookie(): Promise<void> {
  if (typeof document !== 'undefined' && document.cookie.includes('XSRF-TOKEN=')) {
    return
  }
  return refreshCsrfCookie()
}

apiClient.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase()
  if (['post', 'put', 'patch', 'delete'].includes(method)) {
    await ensureCsrfCookie()
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status
    const config = (error?.config || {}) as AxiosRequestConfig & { _csrfRetried?: boolean }

    if (status === 419 && !config._csrfRetried) {
      config._csrfRetried = true
      try {
        await refreshCsrfCookie()
        return await apiClient.request(config)
      } catch (retryErr) {
        return Promise.reject(retryErr)
      }
    }

    const reqUrl = String(config?.url || '')
    if (
      status === 401 &&
      unauthenticatedHandler &&
      (reqUrl.includes('/account/') || reqUrl.includes('/auth/me'))
    ) {
      unauthenticatedHandler()
    }

    return Promise.reject(error)
  }
)

export const storefrontApi = {
  getHome: async () => (await apiClient.get('/home')).data,
  getProducts: async (params?: Record<string, unknown>) => (await apiClient.get('/products', { params })).data,
  getProduct: async (slug: string) => (await apiClient.get(`/products/${slug}`)).data,
  recordProductView: async (slug: string) => (await apiClient.post(`/products/${slug}/view`)).data,
  getSeries: async () => (await apiClient.get('/series')).data,
  getCategories: async () => (await apiClient.get('/categories')).data,
  getCollection: async (slug: string, params?: Record<string, unknown>) =>
    (await apiClient.get(`/collections/${encodeURIComponent(slug)}`, { params })).data,
  getGeoCountries: async () => (await apiClient.get('/geo/countries')).data,
  getShippingCountries: async () => (await apiClient.get('/shipping/countries')).data,
  getGeoStates: async (iso2: string) =>
    (await apiClient.get(`/geo/countries/${encodeURIComponent(iso2)}/states`)).data,
  detectGeoCountry: async () => (await apiClient.get('/geo/detect')).data,
  getCurrencyRates: async () => (await apiClient.get('/currency/rates')).data,
  validateCoupon: async (code: string, subtotal: number, email?: string) =>
    (await apiClient.post('/coupons/validate', { code, subtotal, email })).data,
  getCheckoutQuote: async (data: Record<string, unknown>) =>
    (await apiClient.post('/checkout/quote', data)).data,
  checkout: async (data: Record<string, unknown>) => (await apiClient.post('/checkout', data)).data,
  verifyPayment: async (data: Record<string, unknown>) => (await apiClient.post('/payment/verify', data)).data,
  getGuestOrder: async (orderNumber: string, search = '') =>
    (await apiClient.get(`/orders/guest/${encodeURIComponent(orderNumber)}${search}`)).data,
  submitCustomOrder: async (formData: FormData) =>
    (await apiClient.post('/custom-orders', formData, { headers: { 'Content-Type': 'multipart/form-data' } })).data,
  submitContact: async (data: Record<string, unknown>) => (await apiClient.post('/contact', data)).data,
  getCaptchaChallenge: async () => (await apiClient.get('/captcha/challenge')).data,
  verifyCaptcha: async (captchaId: string, captchaCode: string) =>
    (await apiClient.post('/captcha/verify', { captcha_id: captchaId, captcha_code: captchaCode })).data,
}

export const customerApi = {
  register: async (data: Record<string, unknown>) => (await apiClient.post('/auth/register', data)).data,
  login: async (data: Record<string, unknown>) => (await apiClient.post('/auth/login', data)).data,
  logout: async () => (await apiClient.post('/auth/logout')).data,
  getMe: async () => (await apiClient.get('/auth/me')).data,
  getGoogleAuthUrl: async (params?: { redirect?: string }) =>
    (await apiClient.get('/auth/google/url', { params })).data,
  exchangeGoogleCode: async (data: { code: string; session_cart?: unknown[]; session_wishlist?: number[] }) =>
    (await apiClient.post('/auth/google/exchange', data)).data,
  loginWithGoogle: async (data: { credential: string; session_cart?: unknown[]; session_wishlist?: number[] }) =>
    (await apiClient.post('/auth/google', data)).data,
  forgotPassword: async (data: {
    email: string;
    _honey?: string;
    turnstile_token?: string;
    captcha_id?: string;
    captcha_code?: string;
    captcha_token?: string;
  }) => (await apiClient.post('/auth/forgot-password', data)).data,
  resetPassword: async (data: { token: string; email: string; password: string; password_confirmation: string }) =>
    (await apiClient.post('/auth/reset-password', data)).data,
  resendVerificationEmail: async () =>
    (await apiClient.post('/auth/email/verification-notification')).data,
  // Cart
  getCart: async () => (await apiClient.get('/account/cart')).data,
  syncCart: async (items: unknown[]) => (await apiClient.post('/account/cart/sync', { items })).data,
  addToCart: async (data: { product_id: number; qty?: number; scale?: string; variation_id?: number }) =>
    (await apiClient.post('/account/cart/add', data)).data,
  updateCartQty: async (productId: number, data: { qty: number; scale?: string; variation_id?: number }) =>
    (await apiClient.put(`/account/cart/${productId}`, data)).data,
  removeFromCart: async (productId: number, scale?: string, variation_id?: number) =>
    (await apiClient.delete(`/account/cart/${productId}`, { params: { scale, variation_id } })).data,
  clearCart: async () => (await apiClient.delete('/account/cart')).data,
  // Orders
  getOrders: async () => (await apiClient.get('/account/orders')).data,
  getOrder: async (orderNumber: string) => (await apiClient.get(`/account/orders/${orderNumber}`)).data,
  cancelOrder: async (orderNumber: string, reason?: string) =>
    (await apiClient.post(`/account/orders/${orderNumber}/cancel`, { reason })).data,
  // Wishlist
  getWishlist: async () => (await apiClient.get('/account/wishlist')).data,
  toggleWishlist: async (productId: number) =>
    (await apiClient.post('/account/wishlist/toggle', { product_id: productId })).data,
  syncWishlist: async (productIds: number[]) =>
    (await apiClient.post('/account/wishlist/sync', { product_ids: productIds })).data,
  // Profile & Addresses
  updateProfile: async (data: Record<string, unknown>) => (await apiClient.put('/account/profile', data)).data,
  changePassword: async (data: Record<string, unknown>) => (await apiClient.put('/account/password', data)).data,
  getAddresses: async () => (await apiClient.get('/account/addresses')).data,
  storeAddress: async (data: Record<string, unknown>) => (await apiClient.post('/account/addresses', data)).data,
  deleteAddress: async (id: number) => (await apiClient.delete(`/account/addresses/${id}`)).data,
  setDefaultAddress: async (id: number) => (await apiClient.patch(`/account/addresses/${id}/default`)).data,
  getReviewEligibility: async (productId: number) =>
    (await apiClient.get(`/products/${productId}/review-eligibility`)).data,
  submitReview: async (productId: number, data: FormData | Record<string, unknown>) =>
    (
      await apiClient.post(
        `/products/${productId}/reviews`,
        data,
        data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
      )
    ).data,
  // Notifications
  getNotifications: async (page = 1) =>
    (await apiClient.get('/account/notifications', { params: { page } })).data,
  markNotificationRead: async (id: number) =>
    (await apiClient.post(`/account/notifications/${id}/read`)).data,
  markAllNotificationsRead: async () =>
    (await apiClient.post('/account/notifications/read-all')).data,
}

export const adminApi = {
  login: async (data: Record<string, unknown>) => (await apiClient.post('/admin/auth/login', data)).data,
  verifyMfa: async (data: { mfa_token: string; code: string; remember?: boolean; remember_device?: boolean }) =>
    (await apiClient.post('/admin/auth/mfa/verify', data)).data,
  mfaSetup: async (data: { current_password: string; current_code?: string }) =>
    (await apiClient.post('/admin/auth/mfa/setup', data)).data,
  mfaEnable: async (data: { code: string; current_password: string }) =>
    (await apiClient.post('/admin/auth/mfa/enable', data)).data,
  mfaDisable: async (data: { password: string; code: string }) =>
    (await apiClient.post('/admin/auth/mfa/disable', data)).data,
  getMe: async () => (await apiClient.get('/admin/auth/me')).data,
  logout: async () => (await apiClient.post('/admin/auth/logout')).data,
  getStats: async () => (await apiClient.get('/admin/stats')).data,
  uploadMedia: async (formData: FormData) =>
    (await apiClient.post('/admin/media/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })).data,
  uploadWatermarkLogo: async (formData: FormData) =>
    (await apiClient.post('/admin/media/watermark-logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })).data,
  uploadSeoAsset: async (formData: FormData) =>
    (await apiClient.post('/admin/media/seo-asset', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })).data,
  uploadShortVideo: async (formData: FormData) =>
    (await apiClient.post('/admin/media/short-video', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })).data,

  getProducts: async (page = 1, perPage = 24) =>
    (await apiClient.get('/admin/products', { params: { page, per_page: perPage } })).data,
  createProduct: async (data: Record<string, unknown>) => (await apiClient.post('/admin/products', data)).data,
  updateProduct: async (id: number, data: Record<string, unknown>) => (await apiClient.put(`/admin/products/${id}`, data)).data,
  deleteProduct: async (id: number) => (await apiClient.delete(`/admin/products/${id}`)).data,

  getOrders: async (page = 1) => (await apiClient.get('/admin/orders', { params: { page } })).data,
  updateOrderStatus: async (id: number, status: string, note?: string) =>
    (await apiClient.put(`/admin/orders/${id}/status`, { status, note })).data,
  retryOrderRefund: async (id: number) => (await apiClient.post(`/admin/orders/${id}/refund-retry`)).data,
  updateOrderTracking: async (id: number, carrier: string, trackingNumber: string, url?: string) =>
    (await apiClient.put(`/admin/orders/${id}/tracking`, { shipping_carrier: carrier, tracking_number: trackingNumber, tracking_url: url })).data,

  getCustomers: async (page = 1) => (await apiClient.get('/admin/customers', { params: { page } })).data,
  toggleCustomerActive: async (id: number) => (await apiClient.patch(`/admin/customers/${id}/toggle-active`)).data,

  getCoupons: async (page = 1) => (await apiClient.get('/admin/coupons', { params: { page } })).data,
  createCoupon: async (data: Record<string, unknown>) => (await apiClient.post('/admin/coupons', data)).data,
  deleteCoupon: async (id: number) => (await apiClient.delete(`/admin/coupons/${id}`)).data,

  getReviews: async (page = 1) => (await apiClient.get('/admin/reviews', { params: { page } })).data,
  createReview: async (formData: FormData) =>
    (await apiClient.post('/admin/reviews', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })).data,
  toggleReviewApproved: async (id: number) => (await apiClient.patch(`/admin/reviews/${id}/toggle-approved`)).data,
  replyReview: async (id: number, reply: string) => (await apiClient.post(`/admin/reviews/${id}/reply`, { admin_reply: reply })).data,
  deleteReview: async (id: number) => (await apiClient.delete(`/admin/reviews/${id}`)).data,

  getCustomOrders: async (page = 1) => (await apiClient.get('/admin/custom-orders', { params: { page } })).data,
  updateCustomOrder: async (id: number, data: Record<string, unknown>) => (await apiClient.put(`/admin/custom-orders/${id}`, data)).data,
  getCustomOrderAttachmentUrl: (id: number, index: number) => `${API_BASE_URL}/admin/custom-orders/${id}/attachments/${index}`,
  getContactMessages: async (page = 1, unreadOnly = false) =>
    (await apiClient.get('/admin/contact-messages', { params: { page, unread_only: unreadOnly ? 1 : undefined } })).data,
  markContactMessageRead: async (id: number) =>
    (await apiClient.patch(`/admin/contact-messages/${id}/read`)).data,
  deleteContactMessage: async (id: number) =>
    (await apiClient.delete(`/admin/contact-messages/${id}`)).data,

  // Notifications
  getNotifications: async (page = 1, unreadOnly = false, type?: string) =>
    (
      await apiClient.get('/admin/notifications', {
        params: { page, unread_only: unreadOnly ? 1 : undefined, type: type || undefined },
      })
    ).data,
  markNotificationRead: async (id: number) =>
    (await apiClient.post(`/admin/notifications/${id}/read`)).data,
  markAllNotificationsRead: async () =>
    (await apiClient.post('/admin/notifications/read-all')).data,

  getSeries: async () => (await apiClient.get('/admin/series')).data,
  createSeries: async (data: Record<string, unknown>) => (await apiClient.post('/admin/series', data)).data,
  updateSeries: async (id: number, data: Record<string, unknown>) => (await apiClient.put(`/admin/series/${id}`, data)).data,
  deleteSeries: async (id: number) => (await apiClient.delete(`/admin/series/${id}`)).data,

  getCategories: async () => (await apiClient.get('/admin/categories')).data,
  createCategory: async (data: Record<string, unknown>) => (await apiClient.post('/admin/categories', data)).data,
  deleteCategory: async (id: number) => (await apiClient.delete(`/admin/categories/${id}`)).data,

  getSettings: async () => (await apiClient.get('/admin/settings')).data,
  updateSettings: async (data: Record<string, unknown>) => (await apiClient.post('/admin/settings', data)).data,
  getCloudinarySignature: async (params: Record<string, unknown>) =>
    (await apiClient.post('/admin/media/cloudinary-signature', { params })).data,

  // Banners
  getBanners: async () => (await apiClient.get('/admin/banners')).data,
  uploadBannerImage: async (formData: FormData) =>
    (await apiClient.post('/admin/banners/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })).data,
  createBanner: async (data: Record<string, unknown>) => (await apiClient.post('/admin/banners', data)).data,
  updateBanner: async (id: number, data: Record<string, unknown>) => (await apiClient.put(`/admin/banners/${id}`, data)).data,
  deleteBanner: async (id: number) => (await apiClient.delete(`/admin/banners/${id}`)).data,
  reorderBanners: async (orderedIds: number[]) => (await apiClient.post('/admin/banners/reorder', { ordered_ids: orderedIds })).data,

  // Collections
  getCollections: async () => (await apiClient.get('/admin/collections')).data,
  getCollection: async (id: number) => (await apiClient.get(`/admin/collections/${id}`)).data,
  createCollection: async (data: Record<string, unknown>) => (await apiClient.post('/admin/collections', data)).data,
  updateCollection: async (id: number, data: Record<string, unknown>) => (await apiClient.put(`/admin/collections/${id}`, data)).data,
  deleteCollection: async (id: number) => (await apiClient.delete(`/admin/collections/${id}`)).data,

  // Home Sections & FAQs
  getHomeSections: async () => (await apiClient.get('/admin/home-sections')).data,
  createHomeSection: async (data: Record<string, unknown>) => (await apiClient.post('/admin/home-sections', data)).data,
  updateHomeSection: async (id: number, data: Record<string, unknown>) => (await apiClient.put(`/admin/home-sections/${id}`, data)).data,
  deleteHomeSection: async (id: number) => (await apiClient.delete(`/admin/home-sections/${id}`)).data,
  reorderHomeSections: async (orderedIds: number[]) => (await apiClient.post('/admin/home-sections/reorder', { ordered_ids: orderedIds })).data,

  getFaqs: async () => (await apiClient.get('/admin/faqs')).data,
  createFaq: async (data: Record<string, unknown>) => (await apiClient.post('/admin/faqs', data)).data,
  updateFaq: async (id: number, data: Record<string, unknown>) => (await apiClient.put(`/admin/faqs/${id}`, data)).data,
  deleteFaq: async (id: number) => (await apiClient.delete(`/admin/faqs/${id}`)).data,

  // Shipping Zones & Currency Rates
  getShippingZones: async () => (await apiClient.get('/admin/shipping-zones')).data,
  createShippingZone: async (data: Record<string, unknown>) => (await apiClient.post('/admin/shipping-zones', data)).data,
  updateShippingZone: async (id: number, data: Record<string, unknown>) => (await apiClient.put(`/admin/shipping-zones/${id}`, data)).data,
  deleteShippingZone: async (id: number) => (await apiClient.delete(`/admin/shipping-zones/${id}`)).data,
  updateShippingSettings: async (data: { ship_to_unlisted_countries: boolean }) =>
    (await apiClient.post('/admin/shipping-settings', data)).data,
  refreshCurrencyRates: async () => (await apiClient.post('/admin/currency-rates/refresh')).data,
}
