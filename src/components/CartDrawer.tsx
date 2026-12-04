import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartStore } from '@/stores/cart'
import { useUIStore } from '@/stores/ui'
import { storefrontApi } from '@/services/api'
import { ProductVariation } from '@/types'
import { Button } from '@/components/Button'
import { QuantityStepper } from '@/components/QuantityStepper'
import { FALLBACK_IMAGE } from '@/lib/images'
import { useMoney } from '@/lib/money'

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const { cartDrawerOpen, closeCartDrawer } = useUIStore();
  const { items, updateQty, removeItem, subtotal, total, itemCount } = useCartStore();
  const money = useMoney();
  const [variantRequiredIds, setVariantRequiredIds] = useState<Record<number, ProductVariation[]>>({});

  const missingVarIds = Array.from(
    new Set(items.filter((i) => !i.variation_id).map((i) => i.product_id))
  ).join(',');

  useEffect(() => {
    if (!cartDrawerOpen || !missingVarIds) return;
    storefrontApi
      .getProducts({ ids: missingVarIds, per_page: 48 })
      .then((res) => {
        const list = res.products?.data || res.products || [];
        const map: Record<number, ProductVariation[]> = {};
        list.forEach((p: { id: number; variations?: ProductVariation[] }) => {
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

  if (!cartDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] overflow-hidden">
      <div onClick={closeCartDrawer} className="absolute inset-0 bg-black/80" />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6">
        <div className="w-screen max-w-md bg-[#121212] border-l border-[#262626] flex flex-col justify-between">
          <div className="p-6 border-b border-[#262626] flex items-center justify-between">
            <h3 className="font-display text-2xl text-[#F4F2EE] tracking-wide uppercase">
              Cart ({itemCount()})
            </h3>
            <button
              type="button"
              onClick={closeCartDrawer}
              className="px-3 py-1 rounded-[6px] border border-[#262626] text-sm text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
            >
              Close
            </button>
          </div>

          <div className="px-6 py-3 bg-[#181818] border-b border-[#262626]">
            <div className="flex items-center justify-between text-sm mb-1.5">
              {remainingForFreeShipping > 0 ? (
                <span className="text-[#A09FA8]">
                  Add <span className="text-[#E8A03A] font-mono tabular-nums">{money.format(remainingForFreeShipping)}</span> for free shipping
                </span>
              ) : (
                <span className="text-[#4CAF7D] font-medium">Free shipping unlocked</span>
              )}
              <span className="font-mono text-xs text-[#A09FA8]">
                {Math.round(progressToFreeShipping)}%
              </span>
            </div>
            <div className="w-full h-1.5 bg-[#262626] rounded-[6px] overflow-hidden">
              <div
                className="h-full bg-[#E8A03A]"
                style={{ width: `${progressToFreeShipping}%` }}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                <h4 className="font-display text-2xl text-[#F4F2EE] uppercase">Your cart is empty</h4>
                <p className="text-base text-[#A09FA8] max-w-xs">
                  Browse the catalog to add hand-painted figures.
                </p>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    closeCartDrawer();
                    navigate('/shop');
                  }}
                >
                  Browse catalog
                </Button>
              </div>
            ) : (
              items.map((item, idx) => (
                <div
                  key={`${item.product_id}-${item.variation_id || item.scale || idx}`}
                  className="flex gap-4 p-3 bg-[#181818] border border-[#262626] rounded-[10px]"
                >
                  <div className="w-16 h-20 bg-[#121212] rounded-[6px] overflow-hidden shrink-0 border border-[#262626] p-1 flex items-center justify-center">
                    <img
                      src={item.image || FALLBACK_IMAGE}
                      alt={item.name}
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h5 className="text-base font-medium text-[#F4F2EE] truncate">
                          {item.name}
                        </h5>
                        <button
                          type="button"
                          onClick={() => removeItem(item.product_id, item.scale, item.variation_id)}
                          className="text-xs text-[#A09FA8] hover:text-[#E5605A] cursor-pointer shrink-0"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-[#E8A03A]">{item.series}</span>
                        {item.scale && (
                          <span className="text-xs font-mono text-[#A09FA8]">
                            {item.scale}
                          </span>
                        )}
                      </div>
                      {!item.variation_id && (variantRequiredIds[item.product_id]?.length || 0) > 0 && (
                        <a
                          href="/cart"
                          onClick={closeCartDrawer}
                          className="mt-1 inline-block text-xs font-mono text-[#E8A03A] underline"
                        >
                          Select scale in cart
                        </a>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <QuantityStepper
                        size="sm"
                        qty={item.qty}
                        max={item.stock_qty}
                        onChange={(q) => updateQty(item.product_id, q, item.scale, item.variation_id)}
                      />
                      <span className="font-mono tabular-nums text-base font-semibold text-[#F4F2EE]" title={money.rateTitle}>
                        {money.format(item.price * item.qty)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {items.length > 0 && (
            <div className="p-6 bg-[#181818] border-t border-[#262626] space-y-4">
              <div className="space-y-2 text-base">
                <div className="flex items-center justify-between text-[#A09FA8]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums text-[#F4F2EE]" title={money.rateTitle}>{money.format(currentSubtotal)}</span>
                </div>
                <div className="flex items-center justify-between font-semibold">
                  <span className="text-[#F4F2EE]">Total</span>
                  <span className="font-mono tabular-nums text-lg text-[#E8A03A]" title={money.rateTitle}>{money.format(total())}</span>
                </div>
                {money.currency !== 'USD' && (
                  <p className="text-xs text-[#A09FA8]">
                    Charged as {money.formatUsd(total())} USD; approximate local total {money.format(total())}.
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                {hasMissingVariants ? (
                  <a
                    href="/cart"
                    onClick={closeCartDrawer}
                    className="w-full py-2.5 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-center"
                  >
                    Select scale in cart
                  </a>
                ) : (
                  <a
                    href="/checkout"
                    onClick={closeCartDrawer}
                    className="w-full py-2.5 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-center"
                  >
                    Proceed to checkout
                  </a>
                )}
                <a
                  href="/cart"
                  onClick={closeCartDrawer}
                  className="w-full py-2 rounded-[6px] bg-[#121212] border border-[#262626] hover:border-[#E8A03A] text-sm text-[#F4F2EE] text-center"
                >
                  View cart
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
