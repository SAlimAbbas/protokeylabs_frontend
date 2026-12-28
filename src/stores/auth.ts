import { create } from 'zustand'
import { customerApi, adminApi, refreshCsrfCookie, registerUnauthenticatedHandler } from '@/services/api'
import { useCartStore } from './cart'
import { useWishlistStore } from './wishlist'

const CUSTOMER_SESSION_HINT = 'pkl_customer_session'
const inFlightExchangeByCode = new Map<string, Promise<void>>()
const completedExchangeCodes = new Set<string>()

function setSessionHint(key: string, active: boolean) {
  if (typeof window === 'undefined') return
  try {
    if (active) {
      window.localStorage.setItem(key, '1')
    } else {
      window.localStorage.removeItem(key)
    }
  } catch {
    // ignore storage restriction
  }
}

export function hasCustomerSessionHint(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(CUSTOMER_SESSION_HINT) === '1'
  } catch {
    return false
  }
}

export interface User {
  id: number
  name: string
  email: string
  phone?: string
  avatar?: string
  email_verified?: boolean
}

export interface AdminUser {
  id: number
  name: string
  email: string
  avatar?: string
  is_super_admin: boolean
  mfa_enabled?: boolean
}

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated'

interface AuthState {
  user: User | null
  admin: AdminUser | null
  customerAuthStatus: AuthStatus
  adminAuthStatus: AuthStatus
  isLoading: boolean

  // Customer actions
  loginCustomer: (data: Record<string, unknown>) => Promise<void>
  registerCustomer: (data: Record<string, unknown>) => Promise<void>
  loginGoogleCredential: (credential: string) => Promise<void>
  handleAuthCallbackCode: (code: string) => Promise<void>
  logoutCustomer: () => Promise<void>
  fetchCustomer: () => Promise<void>

  // Admin actions
  loginAdmin: (data: Record<string, unknown>) => Promise<{ mfa_required?: boolean; mfa_token?: string }>
  verifyAdminMfa: (data: { mfa_token: string; code: string; remember?: boolean; remember_device?: boolean }) => Promise<void>
  logoutAdmin: () => Promise<void>
  fetchAdmin: () => Promise<void>
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  admin: null,
  customerAuthStatus: 'idle',
  adminAuthStatus: 'idle',
  isLoading: false,

  loginCustomer: async (data) => {
    set({ isLoading: true })
    try {
      await refreshCsrfCookie()
      const sessionCart = useCartStore.getState().items
      const sessionWishlist = useWishlistStore.getState().ids

      const res = await customerApi.login({
        ...data,
        session_cart: sessionCart,
        session_wishlist: sessionWishlist,
      })

      set({ user: res.user, customerAuthStatus: 'authenticated', isLoading: false })
      setSessionHint(CUSTOMER_SESSION_HINT, true)
      await refreshCsrfCookie().catch(() => undefined)

      if (res.cart_items && Array.isArray(res.cart_items)) {
        useCartStore.getState().setItems(res.cart_items)
      }
      if (res.wishlist_ids && Array.isArray(res.wishlist_ids)) {
        useWishlistStore.getState().setIds(res.wishlist_ids)
      }
    } catch (err) {
      set({ isLoading: false })
      throw err
    }
  },

  registerCustomer: async (data) => {
    set({ isLoading: true })
    try {
      await refreshCsrfCookie()
      const sessionCart = useCartStore.getState().items
      const sessionWishlist = useWishlistStore.getState().ids

      const res = await customerApi.register({
        ...data,
        session_cart: sessionCart,
        session_wishlist: sessionWishlist,
      })

      set({ user: res.user, customerAuthStatus: 'authenticated', isLoading: false })
      setSessionHint(CUSTOMER_SESSION_HINT, true)
      await refreshCsrfCookie().catch(() => undefined)

      if (res.cart_items && Array.isArray(res.cart_items)) {
        useCartStore.getState().setItems(res.cart_items)
      }
      if (res.wishlist_ids && Array.isArray(res.wishlist_ids)) {
        useWishlistStore.getState().setIds(res.wishlist_ids)
      }
    } catch (err) {
      set({ isLoading: false })
      throw err
    }
  },

  loginGoogleCredential: async (credential: string) => {
    set({ isLoading: true })
    try {
      const sessionCart = useCartStore.getState().items
      const sessionWishlist = useWishlistStore.getState().ids

      const res = await customerApi.loginWithGoogle({
        credential,
        session_cart: sessionCart,
        session_wishlist: sessionWishlist,
      })

      set({ user: res.user, customerAuthStatus: 'authenticated', isLoading: false })
      setSessionHint(CUSTOMER_SESSION_HINT, true)

      if (res.cart_items && Array.isArray(res.cart_items)) {
        useCartStore.getState().setItems(res.cart_items)
      }
      if (res.wishlist_ids && Array.isArray(res.wishlist_ids)) {
        useWishlistStore.getState().setIds(res.wishlist_ids)
      }
    } catch (err) {
      set({ isLoading: false })
      throw err
    }
  },

  handleAuthCallbackCode: async (code: string) => {
    if (completedExchangeCodes.has(code)) {
      return
    }
    const existingPromise = inFlightExchangeByCode.get(code)
    if (existingPromise) {
      return existingPromise
    }

    const runExchange = (async () => {
      set({ isLoading: true })
      try {
        await refreshCsrfCookie()
        const sessionCart = useCartStore.getState().items
        const sessionWishlist = useWishlistStore.getState().ids

        const res = await customerApi.exchangeGoogleCode({
          code,
          session_cart: sessionCart,
          session_wishlist: sessionWishlist,
        })

        if (res.user) {
          completedExchangeCodes.add(code)
          set({ user: res.user, customerAuthStatus: 'authenticated', isLoading: false })
          setSessionHint(CUSTOMER_SESSION_HINT, true)
          await refreshCsrfCookie().catch(() => undefined)
          if (res.cart_items && Array.isArray(res.cart_items)) {
            useCartStore.getState().setItems(res.cart_items)
          }
          if (res.wishlist_ids && Array.isArray(res.wishlist_ids)) {
            useWishlistStore.getState().setIds(res.wishlist_ids)
          }
        } else {
          set({ isLoading: false })
        }
      } catch (err) {
        set({ isLoading: false })
        throw err
      } finally {
        inFlightExchangeByCode.delete(code)
      }
    })()

    inFlightExchangeByCode.set(code, runExchange)
    return runExchange
  },

  logoutCustomer: async () => {
    try {
      await customerApi.logout()
    } catch {
      // ignore
    }
    useCartStore.getState().resetLocalCart()
    useWishlistStore.getState().resetLocalWishlist()
    setSessionHint(CUSTOMER_SESSION_HINT, false)
    set({ user: null, customerAuthStatus: 'unauthenticated' })
  },

  fetchCustomer: async () => {
    set({ customerAuthStatus: 'loading' })
    try {
      const res = await customerApi.getMe()
      if (res.user) {
        setSessionHint(CUSTOMER_SESSION_HINT, true)
        set({ user: res.user, customerAuthStatus: 'authenticated' })
        if (res.cart_items && Array.isArray(res.cart_items) && res.cart_items.length > 0) {
          useCartStore.getState().setItems(res.cart_items)
        }
        if (res.wishlist_ids && Array.isArray(res.wishlist_ids) && res.wishlist_ids.length > 0) {
          useWishlistStore.getState().setIds(res.wishlist_ids)
        }
      } else {
        setSessionHint(CUSTOMER_SESSION_HINT, false)
        set({ user: null, customerAuthStatus: 'unauthenticated' })
      }
    } catch {
      setSessionHint(CUSTOMER_SESSION_HINT, false)
      set({ user: null, customerAuthStatus: 'unauthenticated' })
    }
  },

  loginAdmin: async (data) => {
    set({ isLoading: true })
    try {
      await refreshCsrfCookie().catch(() => undefined)
      const res = await adminApi.login(data)
      if (res.mfa_required) {
        set({ isLoading: false })
        return { mfa_required: true, mfa_token: res.mfa_token }
      }
      set({ admin: res.admin, adminAuthStatus: 'authenticated', isLoading: false })
      await refreshCsrfCookie().catch(() => undefined)
      return { mfa_required: false }
    } catch (err) {
      set({ isLoading: false })
      throw err
    }
  },

  verifyAdminMfa: async (data) => {
    set({ isLoading: true })
    try {
      const res = await adminApi.verifyMfa(data)
      set({ admin: res.admin, adminAuthStatus: 'authenticated', isLoading: false })
      await refreshCsrfCookie().catch(() => undefined)
    } catch (err) {
      set({ isLoading: false })
      throw err
    }
  },

  logoutAdmin: async () => {
    try {
      await adminApi.logout()
    } catch {
      // ignore
    }
    set({ admin: null, adminAuthStatus: 'unauthenticated' })
  },

  fetchAdmin: async () => {
    set({ adminAuthStatus: 'loading' })
    try {
      const res = await adminApi.getMe()
      if (res.admin) {
        set({ admin: res.admin, adminAuthStatus: 'authenticated' })
      } else {
        set({ admin: null, adminAuthStatus: 'unauthenticated' })
      }
    } catch {
      set({ admin: null, adminAuthStatus: 'unauthenticated' })
    }
  },
}))

registerUnauthenticatedHandler(() => {
  setSessionHint(CUSTOMER_SESSION_HINT, false)
  useAuthStore.setState({ user: null, customerAuthStatus: 'unauthenticated' })
})
