import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Trash2, ArrowRight, ShoppingBag, AlertTriangle } from 'lucide-react'
import { useCartStore } from '@/stores/cart'
import { useUIStore } from '@/stores/ui'
import { storefrontApi } from '@/services/api'
import { ProductVariation } from '@/types'
import { Button } from '@/Components/Button'
import { QuantityStepper } from '@/Components/QuantityStepper'

export const CartDrawer: React.FC = () => {
  const { cartDrawerOpen, closeCartDrawer } = useUIStore();
  const { items, updateQty, removeItem, subtotal, total, itemCount } = useCartStore();
  const [variantRequiredIds, setVariantRequiredIds] = useState<Record<number, ProductVariation[]>>({});

  const missingVarIds = Array.from(new Set(items.filter((i) => !i.variation_id).map((i) => i.product_id))).join(',');

  useEffect(() => {
    if (!cartDrawerOpen || !missingVarIds) return;
    storefrontApi
      .getProducts({ ids: missingVarIds, per_page: 50 })
      .then((res) => {
        const list = res.products?.data || res.products || [];
        const map: Record<number, ProductVariation[]> = {};
        list.forEach((p: any) => {
          if (Array.isArray(p.variations) && p.variations.length > 0) {
            map[p.id] = p.variations;
          }
        });
        setVariantRequiredIds(map);
      })
      .catch(() => {});
  }, [cartDrawerOpen, missingVarIds]);

  const hasMissingVariants = items.some(
    (i) => !i.variation_id && (variantRequiredIds[i.product_id]?.length || 0) > 0
  );

  const freeShippingThreshold = 75;
  const currentSubtotal = subtotal();
  const progressToFreeShipping = Math.min(100, (currentSubtotal / freeShippingThreshold) * 100);
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - currentSubtotal);

  return (
    <AnimatePresence>
      {cartDrawerOpen && (
        <div className="fixed inset-0 z-[150] overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCartDrawer}
            className="absolute inset-0 bg-[#0E0E12]/80 backdrop-blur-sm"
          />

          {/* Drawer Slide */}
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="w-screen max-w-md bg-[#16161C] border-l border-[#2A2A34] shadow-2xl flex flex-col justify-between"
            >
              {/* Header */}
              <div className="p-6 border-b border-[#2A2A34] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-[#E8A03A]" />
                  <h3 className="font-display text-2xl text-[#F4F2EE] tracking-wider uppercase leading-none">
                    YOUR SHELF ({itemCount()})
                  </h3>
                </div>
                <button
                  onClick={closeCartDrawer}
                  className="p-1.5 rounded-lg text-[#8A8794] hover:text-[#F4F2EE] hover:bg-[#1E1E28] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Free Shipping Progress */}
              <div className="px-6 py-3 bg-[#12121A] border-b border-[#2A2A34]">
                <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                  {remainingForFreeShipping > 0 ? (
                    <span className="text-[#8A8794]">
                      Add <span className="text-[#E8A03A] font-mono">${remainingForFreeShipping.toFixed(2)}</span> more for Free Shipping
                    </span>
                  ) : (
                    <span className="text-[#4CAF7D]">🎉 You unlocked FREE Worldwide Shipping!</span>
                  )}
                  <span className="font-mono text-[11px] text-[#8A8794]">
                    {Math.round(progressToFreeShipping)}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#2A2A34] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressToFreeShipping}%` }}
                    transition={{ duration: 0.5 }}
                    className="h-full bg-gradient-to-r from-[#E8A03A] to-[#FFC773] rounded-full"
                  />
                </div>
              </div>

              {/* Cart Item List */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {items.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <div className="w-16 h-16 rounded-2xl bg-[#1E1E28] border border-[#2A2A34] flex items-center justify-center text-[#8A8794] mb-4">
                      <ShoppingBag className="w-8 h-8 text-[#E8A03A]" />
                    </div>
                    <h4 className="font-display text-2xl text-[#F4F2EE] uppercase">SHELF IS EMPTY</h4>
                    <p className="text-xs text-[#8A8794] max-w-xs mt-1 mb-6">
                      Explore our hand-painted collectible figures and start your collection.
                    </p>
                    <Button variant="primary" size="sm" onClick={() => { closeCartDrawer(); window.location.href = '/shop'; }}>
                      Browse Figures
                    </Button>
                  </div>
                ) : (
                  items.map((item, idx) => (
                    <motion.div
                      key={`${item.product_id}-${item.variation_id || item.scale || idx}`}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="flex gap-4 p-3 bg-[#12121A] border border-[#2A2A34] rounded-xl relative group"
                    >
                      {/* Thumbnail */}
                      <div className="w-16 h-20 bg-[#16161C] rounded-lg overflow-hidden shrink-0 border border-[#2A2A34] p-1 flex items-center justify-center">
                        <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-1">
                            <h5 className="text-xs font-semibold text-[#F4F2EE] truncate pr-4">
                              {item.name}
                            </h5>
                            <button
                              onClick={() => removeItem(item.product_id, item.scale, item.variation_id)}
                              className="text-[#8A8794] hover:text-[#FF7A7A] transition-colors p-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] text-[#E8A03A] font-semibold uppercase tracking-wider">
                              {item.series}
                            </span>
                            {item.scale && (
                              <span className="text-[9px] font-mono bg-[#E8A03A]/15 text-[#E8A03A] border border-[#E8A03A]/30 px-1.5 py-0.2 rounded">
                                {item.scale} Scale
                              </span>
                            )}
                          </div>
                          {!item.variation_id && (variantRequiredIds[item.product_id]?.length || 0) > 0 && (
                            <a
                              href="/cart"
                              onClick={closeCartDrawer}
                              className="mt-1 inline-flex items-center gap-1 text-[10px] font-mono text-[#E8A03A] underline"
                            >
                              <AlertTriangle className="w-3 h-3" /> Scale selection required →
                            </a>
                          )}
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          <QuantityStepper
                            size="sm"
                            qty={item.qty}
                            max={item.stock_qty}
                            onChange={(q) => updateQty(item.product_id, q, item.scale, item.variation_id)}
                          />
                          <span className="font-mono text-sm font-bold text-[#E8A03A]">
                            ${(item.price * item.qty).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              {/* Bottom Footer */}
              {items.length > 0 && (
                <div className="p-6 bg-[#12121A] border-t border-[#2A2A34] space-y-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between text-[#8A8794]">
                      <span>Subtotal</span>
                      <span className="font-mono font-bold text-[#F4F2EE]">${currentSubtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between text-base font-semibold">
                      <span className="text-[#F4F2EE]">Total</span>
                      <span className="font-mono text-xl font-bold text-[#E8A03A]">${total().toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 pt-2">
                    {hasMissingVariants ? (
                      <a
                        href="/cart"
                        onClick={closeCartDrawer}
                        className="w-full py-3.5 rounded-xl bg-[#E8A03A] hover:bg-[#C4821E] text-[#0E0E12] font-semibold text-center flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        Select Scale in Cart <ArrowRight className="w-4 h-4" />
                      </a>
                    ) : (
                      <a
                        href="/checkout"
                        onClick={closeCartDrawer}
                        className="w-full py-3.5 rounded-xl bg-[#E8A03A] hover:bg-[#C4821E] text-[#0E0E12] font-semibold text-center flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(232,160,58,0.4)] transition-all cursor-pointer"
                      >
                        Proceed to Checkout <ArrowRight className="w-4 h-4" />
                      </a>
                    )}
                    <a
                      href="/cart"
                      onClick={closeCartDrawer}
                      className="w-full py-2.5 rounded-xl bg-transparent border border-[#2A2A34] hover:border-[#E8A03A] text-xs uppercase tracking-wider font-semibold text-[#8A8794] hover:text-[#F4F2EE] text-center transition-all cursor-pointer"
                    >
                      View Full Cart
                    </a>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
