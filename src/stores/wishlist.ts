import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { customerApi } from '@/services/api'
import { useAuthStore } from './auth'
import { useUIStore } from './ui'

interface WishlistStore {
  ids: number[];
  setIds: (ids: number[]) => void;
  toggle: (product_id: number) => void;
  isWishlisted: (product_id: number) => boolean;
  clearWishlist: () => void;
  resetLocalWishlist: () => void;
  syncWithBackend: () => Promise<void>;
}

const isAuthenticated = () => useAuthStore.getState().user !== null;

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      ids: [],

      setIds: (ids) => {
        set({ ids });
      },

      syncWithBackend: async () => {
        if (!isAuthenticated()) return;

        try {
          const currentIds = get().ids;
          const res = await customerApi.syncWishlist(currentIds);
          if (res.success && Array.isArray(res.ids)) {
            set({ ids: res.ids });
          }
        } catch (err) {
          console.error('Failed to sync wishlist with database:', err);
        }
      },

      toggle: (product_id) => {
        const prevIds = get().ids;
        const wasWishlisted = prevIds.includes(product_id);

        set({
          ids: wasWishlisted
            ? prevIds.filter((id) => id !== product_id)
            : [...prevIds, product_id],
        });

        if (isAuthenticated()) {
          customerApi
            .toggleWishlist(product_id)
            .then((res) => {
              if (res.success && Array.isArray(res.ids)) {
                set({ ids: res.ids });
              }
            })
            .catch(() => {
              set({ ids: prevIds });
              useUIStore.getState().addToast({
                type: 'error',
                title: 'Wishlist Sync Failed',
                message: 'Could not update your saved list. Please try again.',
              });
            });
        }
      },

      isWishlisted: (product_id) => {
        return get().ids.includes(product_id);
      },

      clearWishlist: () => {
        set({ ids: [] });
      },

      resetLocalWishlist: () => {
        set({ ids: [] });
        try {
          localStorage.removeItem('protokeylabs_wishlist');
        } catch {}
      },
    }),
    {
      name: 'protokeylabs_wishlist',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
