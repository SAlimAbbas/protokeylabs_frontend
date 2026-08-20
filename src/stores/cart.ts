import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CartItem, Coupon } from '@/types'

interface CartStore {
  items: CartItem[];
  coupon: Coupon | null;
  addItem: (product: CartItem) => void;
  removeItem: (product_id: number) => void;
  updateQty: (product_id: number, qty: number) => void;
  clearCart: () => void;
  applyCoupon: (coupon: Coupon) => void;
  removeCoupon: () => void;
  // Computed
  itemCount: () => number;
  subtotal: () => number;
  discount: () => number;
  total: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,

      addItem: (product) => {
        set((state) => {
          const existing = state.items.find((item) => item.product_id === product.product_id);
          if (existing) {
            const newQty = Math.min(existing.qty + product.qty, product.stock_qty);
            return {
              items: state.items.map((item) =>
                item.product_id === product.product_id ? { ...item, qty: newQty } : item
              ),
            };
          }
          return { items: [...state.items, product] };
        });
      },

      removeItem: (product_id) => {
        set((state) => ({
          items: state.items.filter((item) => item.product_id !== product_id),
        }));
      },

      updateQty: (product_id, qty) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.product_id === product_id
              ? { ...item, qty: Math.max(1, Math.min(qty, item.stock_qty)) }
              : item
          ),
        }));
      },

      clearCart: () => {
        set({ items: [], coupon: null });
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
    }
  )
);
