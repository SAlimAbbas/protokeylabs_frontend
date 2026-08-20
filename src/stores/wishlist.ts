import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface WishlistStore {
  ids: number[];
  toggle: (product_id: number) => void;
  isWishlisted: (product_id: number) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      ids: [],

      toggle: (product_id) => {
        set((state) => {
          const exists = state.ids.includes(product_id);
          return {
            ids: exists
              ? state.ids.filter((id) => id !== product_id)
              : [...state.ids, product_id],
          };
        });
      },

      isWishlisted: (product_id) => {
        return get().ids.includes(product_id);
      },

      clearWishlist: () => {
        set({ ids: [] });
      },
    }),
    {
      name: 'protokeylabs_wishlist',
    }
  )
);
