import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { customerApi, adminApi } from '@/services/api'
import { useCartStore } from './cart'
import { useWishlistStore } from './wishlist'

export interface User {
  id: number
  name: string
  email: string
  phone?: string
  avatar?: string
}

export interface AdminUser {
  id: number
  name: string
  email: string
  avatar?: string
  is_super_admin: boolean
}

interface AuthState {
  user: User | null
  token: string | null
  admin: AdminUser | null
  adminToken: string | null
  isLoading: boolean

  // Customer actions
  loginCustomer: (data: any) => Promise<void>
  registerCustomer: (data: any) => Promise<void>
  loginGoogleCredential: (credential: string) => Promise<void>
  loginGoogleDemo: () => Promise<void>
  handleAuthCallbackToken: (token: string) => Promise<void>
  logoutCustomer: () => Promise<void>
  fetchCustomer: () => Promise<void>

  // Admin actions
  loginAdmin: (data: any) => Promise<void>
  logoutAdmin: () => Promise<void>
  fetchAdmin: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      admin: null,
      adminToken: null,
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

          localStorage.setItem('pkl_token', res.token)
          set({ user: res.user, token: res.token, isLoading: false })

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

          localStorage.setItem('pkl_token', res.token)
          set({ user: res.user, token: res.token, isLoading: false })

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

          localStorage.setItem('pkl_token', res.token)
          set({ user: res.user, token: res.token, isLoading: false })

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

      loginGoogleDemo: async () => {
        set({ isLoading: true })
        try {
          const sessionCart = useCartStore.getState().items
          const sessionWishlist = useWishlistStore.getState().ids

          const res = await customerApi.loginWithGoogle({
            is_demo: true,
            session_cart: sessionCart,
            session_wishlist: sessionWishlist,
          })

          localStorage.setItem('pkl_token', res.token)
          set({ user: res.user, token: res.token, isLoading: false })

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

      handleAuthCallbackToken: async (token: string) => {
        set({ isLoading: true, token })
        localStorage.setItem('pkl_token', token)
        try {
          const res = await customerApi.getMe()
          if (res.user) {
            set({ user: res.user, isLoading: false })
            if (res.cart_items && Array.isArray(res.cart_items)) {
              useCartStore.getState().setItems(res.cart_items)
            }
            if (res.wishlist_ids && Array.isArray(res.wishlist_ids)) {
              useWishlistStore.getState().setIds(res.wishlist_ids)
            }
          }
        } catch (err) {
          set({ isLoading: false })
          throw err
        }
      },

      logoutCustomer: async () => {
        try {
          await customerApi.logout()
        } catch (e) {
          // ignore
        }
        localStorage.removeItem('pkl_token')
        // Reset client cart and wishlist state so new logins do not inherit previous session items
        useCartStore.getState().resetLocalCart()
        useWishlistStore.getState().resetLocalWishlist()
        set({ user: null, token: null })
      },

      fetchCustomer: async () => {
        const token = localStorage.getItem('pkl_token')
        if (!token) return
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
        } catch (e) {
          localStorage.removeItem('pkl_token')
          set({ user: null, token: null })
        }
      },

      loginAdmin: async (data) => {
        set({ isLoading: true })
        try {
          const res = await adminApi.login(data)
          localStorage.setItem('pkl_admin_token', res.token)
          set({ admin: res.admin, adminToken: res.token, isLoading: false })
        } catch (err) {
          set({ isLoading: false })
          throw err
        }
      },

      logoutAdmin: async () => {
        try {
          await adminApi.logout()
        } catch (e) {
          // ignore
        }
        localStorage.removeItem('pkl_admin_token')
        set({ admin: null, adminToken: null })
      },

      fetchAdmin: async () => {
        const token = localStorage.getItem('pkl_admin_token')
        if (!token) return
        try {
          const res = await adminApi.getMe()
          if (res.admin) set({ admin: res.admin })
        } catch (e) {
          localStorage.removeItem('pkl_admin_token')
          set({ admin: null, adminToken: null })
        }
      },
    }),
    {
      name: 'pkl-auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        admin: state.admin,
        adminToken: state.adminToken,
      }),
    }
  )
)
