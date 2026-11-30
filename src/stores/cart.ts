import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { CartItem, Coupon } from '@/types'
import { customerApi } from '@/services/api'

interface CartStore {
  items: CartItem[];
  coupon: Coupon | null;
  setItems: (items: CartItem[]) => void;
  addItem: (product: CartItem) => void;
  removeItem: (product_id: number, scale?: string) => void;
  updateQty: (product_id: number, qty: number, scale?: string) => void;
  clearCart: () => void;
  resetLocalCart: () => void;
  applyCoupon: (coupon: Coupon) => void;
  removeCoupon: () => void;
  syncWithBackend: () => Promise<void>;
  // Computed
  itemCount: () => number;
  subtotal: () => number;
  discount: () => number;
  total: () => number;
}

const matchItem = (item: CartItem, product_id: number, scale?: string) => {
  return item.product_id === product_id && (item.scale || '') === (scale || '');
};

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,

      setItems: (items) => {
        set({ items });
      },

      syncWithBackend: async () => {
        const token = localStorage.getItem('pkl_token');
        if (!token) return;

        try {
          const currentItems = get().items;
          const res = await customerApi.syncCart(currentItems);
          if (res.success && Array.isArray(res.items)) {
            set({ items: res.items });
          }
        } catch (err) {
          console.error('Failed to sync cart with database:', err);
        }
      },

      addItem: (product) => {
        set((state) => {
          const existing = state.items.find((item) => matchItem(item, product.product_id, product.scale));
          if (existing) {
            const newQty = Math.min(existing.qty + product.qty, product.stock_qty);
            return {
              items: state.items.map((item) =>
                matchItem(item, product.product_id, product.scale) ? { ...item, qty: newQty } : item
              ),
            };
          }
          return { items: [...state.items, product] };
        });

        // Background database sync if authenticated
        const token = localStorage.getItem('pkl_token');
        if (token) {
          customerApi
            .addToCart({
              product_id: product.product_id,
              qty: product.qty,
              scale: product.scale,
              variation_id: product.variation_id,
            })
            .catch((err) => console.error('Cart add DB sync error:', err));
        }
      },

      removeItem: (product_id, scale) => {
        set((state) => ({
          items: state.items.filter((item) => !matchItem(item, product_id, scale)),
        }));

        // Background database sync if authenticated
        const token = localStorage.getItem('pkl_token');
        if (token) {
          customerApi.removeFromCart(product_id, scale).catch((err) => console.error('Cart remove DB sync error:', err));
        }
      },

      updateQty: (product_id, qty, scale) => {
        set((state) => ({
          items: state.items.map((item) =>
            matchItem(item, product_id, scale)
              ? { ...item, qty: Math.max(1, Math.min(qty, item.stock_qty)) }
              : item
          ),
        }));

        // Background database sync if authenticated
        const token = localStorage.getItem('pkl_token');
        if (token) {
          customerApi.updateCartQty(product_id, { qty, scale }).catch((err) => console.error('Cart qty DB sync error:', err));
        }
      },

      clearCart: () => {
        set({ items: [], coupon: null });

        const token = localStorage.getItem('pkl_token');
        if (token) {
          customerApi.clearCart().catch((err) => console.error('Cart clear DB sync error:', err));
        }
      },

      resetLocalCart: () => {
        set({ items: [], coupon: null });
        try {
          localStorage.removeItem('protokeylabs_cart');
        } catch (e) {}
      },

      applyCoupon: (coupon) => {
        set({ coupon });
      },

      removeCoupon: () => {
        set({ coupon: null });
      },

      itemCount: () => {
        return get().items.reduce((sum, item) => sum + item.qty, 0);
      },

      subtotal: () => {
        return get().items.reduce((sum, item) => sum + item.price * item.qty, 0);
      },

      discount: () => {
        const { coupon, subtotal } = get();
        if (!coupon) return 0;
        const sub = subtotal();
        if (coupon.min_order_value && sub < coupon.min_order_value) return 0;

        if (coupon.type === 'percent') {
          const raw = sub * (coupon.value / 100);
          return coupon.max_discount ? Math.min(raw, coupon.max_discount) : raw;
        }
        return Math.min(coupon.value, sub);
      },

      total: () => {
        const sub = get().subtotal();
        const disc = get().discount();
        return Math.max(0, sub - disc);
      },
    }),
    {
      name: 'protokeylabs_cart',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
