import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { customerApi } from '@/services/api'

interface WishlistStore {
  ids: number[];
  setIds: (ids: number[]) => void;
  toggle: (product_id: number) => void;
  isWishlisted: (product_id: number) => boolean;
  clearWishlist: () => void;
  resetLocalWishlist: () => void;
  syncWithBackend: () => Promise<void>;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      ids: [],

      setIds: (ids) => {
        set({ ids });
      },

      syncWithBackend: async () => {
        const token = localStorage.getItem('pkl_token');
        if (!token) return;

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
        const wasWishlisted = get().ids.includes(product_id);

        set((state) => {
          return {
            ids: wasWishlisted
              ? state.ids.filter((id) => id !== product_id)
              : [...state.ids, product_id],
          };
        });

        // Background database sync if authenticated
        const token = localStorage.getItem('pkl_token');
        if (token) {
          customerApi
            .toggleWishlist(product_id)
            .then((res) => {
              if (res.success && Array.isArray(res.ids)) {
                set({ ids: res.ids });
              }
            })
            .catch((err) => console.error('Wishlist DB sync error:', err));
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
        } catch (e) {}
      },
    }),
    {
      name: 'protokeylabs_wishlist',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
