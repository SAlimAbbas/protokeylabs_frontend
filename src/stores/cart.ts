import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { CartItem, Coupon, ProductVariation } from '@/types'
import { customerApi } from '@/services/api'
import { useAuthStore } from './auth'

interface CartStore {
  items: CartItem[];
  coupon: Coupon | null;
  setItems: (items: CartItem[]) => void;
  addItem: (product: CartItem) => void;
  removeItem: (product_id: number, scale?: string, variation_id?: number) => void;
  updateQty: (product_id: number, qty: number, scale?: string, variation_id?: number) => void;
  assignVariation: (product_id: number, oldScale: string | undefined, variation: ProductVariation) => void;
  clearCart: () => void;
  resetLocalCart: () => void;
  applyCoupon: (coupon: Coupon) => void;
  removeCoupon: () => void;
  syncWithBackend: () => Promise<void>;
  itemCount: () => number;
  subtotal: () => number;
  discount: () => number;
  total: () => number;
}

const matchItem = (item: CartItem, product_id: number, scale?: string, variation_id?: number) => {
  if (item.product_id !== product_id) return false;
  if (variation_id !== undefined && item.variation_id !== undefined) {
    return item.variation_id === variation_id;
  }
  return (item.scale || '') === (scale || '');
};

const isAuthenticated = () => useAuthStore.getState().user !== null;

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,

      setItems: (items) => {
        set({ items });
      },

      syncWithBackend: async () => {
        if (!isAuthenticated()) return;

        try {
          const currentItems = get().items;
          const res = await customerApi.syncCart(currentItems);
          if (res.success && Array.isArray(res.items)) {
            set({ items: res.items });
          }
        } catch (err: any) {
          if (err?.response?.status === 422) {
            // Reconcile server cart if legacy localStorage item lacked variation_id
            try {
              const serverRes = await customerApi.getCart();
              if (serverRes.success && Array.isArray(serverRes.items)) {
                set({ items: serverRes.items });
                return;
              }
            } catch {
              // ignore nested recovery error
            }
          }
          console.error('Failed to sync cart with database:', err);
        }
      },

      addItem: (product) => {
        set((state) => {
          const existing = state.items.find((item) =>
            matchItem(item, product.product_id, product.scale, product.variation_id)
          );
          if (existing) {
            const newQty = Math.min(existing.qty + product.qty, product.stock_qty);
            return {
              items: state.items.map((item) =>
                matchItem(item, product.product_id, product.scale, product.variation_id)
                  ? { ...item, qty: newQty }
                  : item
              ),
            };
          }
          return { items: [...state.items, product] };
        });

        if (isAuthenticated()) {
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

      removeItem: (product_id, scale, variation_id) => {
        set((state) => ({
          items: state.items.filter((item) => !matchItem(item, product_id, scale, variation_id)),
        }));

        if (isAuthenticated()) {
          customerApi.removeFromCart(product_id, scale).catch((err) => console.error('Cart remove DB sync error:', err));
        }
      },

      updateQty: (product_id, qty, scale, variation_id) => {
        set((state) => ({
          items: state.items.map((item) =>
            matchItem(item, product_id, scale, variation_id)
              ? { ...item, qty: Math.max(1, Math.min(qty, item.stock_qty)) }
              : item
          ),
        }));

        if (isAuthenticated()) {
          customerApi.updateCartQty(product_id, { qty, scale }).catch((err) => console.error('Cart qty DB sync error:', err));
        }
      },

      assignVariation: (product_id, oldScale, variation) => {
        const target = get().items.find(
          (item) => item.product_id === product_id && (item.scale || '') === (oldScale || '') && !item.variation_id
        );
        if (!target) return;

        set((state) => ({
          items: state.items.map((item) =>
            item === target
              ? {
                  ...item,
                  variation_id: variation.id,
                  scale: variation.scale,
                  height_cm: variation.height_cm,
                  price: Number(variation.price),
                  compare_price: variation.compare_price ? Number(variation.compare_price) : item.compare_price,
                  stock_qty: variation.stock_qty,
                  qty: Math.min(item.qty, Math.max(1, variation.stock_qty)),
                }
              : item
          ),
        }));

        if (isAuthenticated() && variation.id) {
          customerApi
            .removeFromCart(product_id, oldScale)
            .catch(() => {})
            .finally(() => {
              customerApi
                .addToCart({
                  product_id,
                  variation_id: variation.id,
                  scale: variation.scale,
                  qty: target.qty,
                })
                .catch(() => {});
            });
        }
      },

      clearCart: () => {
        set({ items: [], coupon: null });

        if (isAuthenticated()) {
          customerApi.clearCart().catch((err) => console.error('Cart clear DB sync error:', err));
        }
      },

      resetLocalCart: () => {
        set({ items: [], coupon: null });
        try {
          localStorage.removeItem('protokeylabs_cart');
        } catch {}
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
        if (typeof coupon.discount === 'number') {
          return Math.min(coupon.discount, sub);
        }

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
