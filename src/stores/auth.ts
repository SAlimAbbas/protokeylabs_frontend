import { create } from 'zustand'
import { customerApi, adminApi } from '@/services/api'
import { useCartStore } from './cart'
import { useWishlistStore } from './wishlist'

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

interface AuthState {
  user: User | null
  admin: AdminUser | null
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
  verifyAdminMfa: (data: { mfa_token: string; code: string }) => Promise<void>
  logoutAdmin: () => Promise<void>
  fetchAdmin: () => Promise<void>
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  admin: null,
  isLoading: false,

  loginCustomer: async (data) => {
    set({ isLoading: true })
    try {
      const sessionCart = useCartStore.getState().items
      const sessionWishlist = useWishlistStore.getState().ids

      const res = await customerApi.login({
        ...data,
        session_cart: sessionCart,
        session_wishlist: sessionWishlist,
      })

      set({ user: res.user, isLoading: false })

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
      const sessionCart = useCartStore.getState().items
      const sessionWishlist = useWishlistStore.getState().ids

      const res = await customerApi.register({
        ...data,
        session_cart: sessionCart,
        session_wishlist: sessionWishlist,
      })

      set({ user: res.user, isLoading: false })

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

      set({ user: res.user, isLoading: false })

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
    set({ isLoading: true })
    try {
      const sessionCart = useCartStore.getState().items
      const sessionWishlist = useWishlistStore.getState().ids

      const res = await customerApi.exchangeGoogleCode({
        code,
        session_cart: sessionCart,
        session_wishlist: sessionWishlist,
      })

      if (res.user) {
        set({ user: res.user, isLoading: false })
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
    }
  },

  logoutCustomer: async () => {
    try {
      await customerApi.logout()
    } catch {
      // ignore
    }
    useCartStore.getState().resetLocalCart()
    useWishlistStore.getState().resetLocalWishlist()
    set({ user: null })
  },

  fetchCustomer: async () => {
    try {
      const res = await customerApi.getMe()
      if (res.user) {
        set({ user: res.user })
        if (res.cart_items && Array.isArray(res.cart_items) && res.cart_items.length > 0) {
          useCartStore.getState().setItems(res.cart_items)
        }
        if (res.wishlist_ids && Array.isArray(res.wishlist_ids) && res.wishlist_ids.length > 0) {
          useWishlistStore.getState().setIds(res.wishlist_ids)
        }
      }
    } catch {
      set({ user: null })
    }
  },

  loginAdmin: async (data) => {
    set({ isLoading: true })
    try {
      const res = await adminApi.login(data)
      if (res.mfa_required) {
        set({ isLoading: false })
        return { mfa_required: true, mfa_token: res.mfa_token }
      }
      set({ admin: res.admin, isLoading: false })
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
      set({ admin: res.admin, isLoading: false })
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
    set({ admin: null })
  },

  fetchAdmin: async () => {
    try {
      const res = await adminApi.getMe()
      if (res.admin) {
        set({ admin: res.admin })
      } else {
        set({ admin: null })
      }
    } catch {
      set({ admin: null })
    }
  },
}))
