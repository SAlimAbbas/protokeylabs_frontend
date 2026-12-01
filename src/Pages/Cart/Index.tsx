import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AppLayout } from '@/Layouts/AppLayout'
import { Breadcrumb } from '@/Components/Breadcrumb'
import { Button } from '@/Components/Button'
import { QuantityStepper } from '@/Components/QuantityStepper'
import { Badge } from '@/Components/Badge'
import { useCartStore } from '@/stores/cart'
import { useUIStore } from '@/stores/ui'
import { storefrontApi } from '@/services/api'
import { ShoppingBag, Trash2, ArrowRight, ArrowLeft, Tag, ShieldCheck, Check, X, AlertTriangle } from 'lucide-react'
import { ProductVariation, User } from '@/types'

export const CartIndex: React.FC<{ user?: User | null }> = ({ user }) => {
  const {
    items,
    updateQty,
    removeItem,
    assignVariation,
    clearCart,
    subtotal,
    discount,
    total,
    itemCount,
    coupon,
    applyCoupon,
    removeCoupon,
  } = useCartStore();

  const { addToast } = useUIStore();
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [isApplying, setIsApplying] = useState(false);
  const [productVariationsMap, setProductVariationsMap] = useState<Record<number, ProductVariation[]>>({});

  const missingVarProductIds = Array.from(
    new Set(items.filter((i) => !i.variation_id).map((i) => i.product_id))
  );
  const missingVarKey = missingVarProductIds.join(',');

  useEffect(() => {
    if (!missingVarKey) return;
    storefrontApi
      .getProducts({ ids: missingVarKey, per_page: 50 })
      .then((res) => {
        const list = res.products?.data || res.products || [];
        const map: Record<number, ProductVariation[]> = {};
        list.forEach((p: any) => {
          if (Array.isArray(p.variations) && p.variations.length > 0) {
            map[p.id] = p.variations;
          }
        });
        setProductVariationsMap(map);
      })
      .catch(() => {});
  }, [missingVarKey]);

  const unresolvedVariantItems = items.filter(
    (i) => !i.variation_id && (productVariationsMap[i.product_id]?.length || 0) > 0
  );
  const hasUnresolvedVariants = unresolvedVariantItems.length > 0;

  const freeShippingThreshold = 75;
  const currentSubtotal = subtotal();
  const currentDiscount = discount();
  const currentTotal = total();
  const progressToFreeShipping = Math.min(100, (currentSubtotal / freeShippingThreshold) * 100);
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - currentSubtotal);
  const isFreeShipping = currentSubtotal >= freeShippingThreshold;
  const shippingCost = isFreeShipping ? 0 : 9.99;
  const grandTotal = currentTotal + shippingCost;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    if (!couponInput.trim()) return;

    const code = couponInput.trim().toUpperCase();
    setIsApplying(true);
    try {
      const res = await storefrontApi.validateCoupon(code, currentSubtotal, user?.email);
      if (res.success && res.coupon) {
        applyCoupon({
          code: res.coupon.code,
          type: res.coupon.type,
          value: Number(res.coupon.value),
          discount: Number(res.coupon.discount_amount),
        });
        addToast({
          type: 'success',
          title: 'Coupon Applied',
          message: res.message || `Coupon ${res.coupon.code} applied to your order.`,
        });
        setCouponInput('');
      }
    } catch (err: any) {
      setCouponError(err?.response?.data?.message || 'Invalid or expired coupon code.');
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <AppLayout user={user} currentPath="/cart">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Your Shelf (Cart)' }]} />
          <h1 className="font-display text-4xl sm:text-6xl text-[#F4F2EE] uppercase tracking-wider mt-3">
            YOUR SHELF ({itemCount()})
          </h1>
        </div>

        {items.length === 0 ? (
          /* Empty Cart View */
          <div className="bg-[#16161C] border border-[#2A2A34] rounded-3xl p-12 sm:p-20 text-center max-w-2xl mx-auto my-12 space-y-6">
            <div className="w-20 h-20 rounded-full bg-[#1E1E28] border border-[#2A2A34] flex items-center justify-center mx-auto text-[#8A8794]">
              <ShoppingBag className="w-10 h-10 text-[#E8A03A]" />
            </div>
            <h2 className="font-display text-4xl text-[#F4F2EE] uppercase">YOUR SHELF IS EMPTY</h2>
            <p className="text-sm text-[#8A8794] leading-relaxed max-w-md mx-auto">
              You haven't added any figures to your collection yet. Browse our limited-run hand-painted statues.
            </p>
            <div className="pt-2">
              <Button
                variant="primary"
                size="lg"
                onClick={() => (window.location.href = '/shop')}
              >
                Browse Figures <ArrowRight className="w-5 h-5" />
              </Button>
            </div>
          </div>
        ) : (
          /* Cart Content 2-Column Grid (60/40) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mt-8">
            {/* Left Column: Items List (7 cols / 60%) */}
            <div className="lg:col-span-7 space-y-4">
              {hasUnresolvedVariants && (
                <div className="p-4 rounded-2xl bg-[#E8A03A]/15 border border-[#E8A03A]/40 text-xs text-[#F4F2EE] flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-[#E8A03A] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#E8A03A]">Scale selection required for saved cart items</p>
                    <p className="text-[#A09FA8] mt-0.5">
                      One or more figures in your cart require a scale variation before checkout. Select a scale below or open the product page to re-add it.
                    </p>
                  </div>
                </div>
              )}

              <AnimatePresence>
                {items.map((item) => {
                  const availableVars = !item.variation_id ? (productVariationsMap[item.product_id] || []) : [];
                  const needsVariationSelection = availableVars.length > 0;
                  return (
                  <motion.div
                    key={`${item.product_id}-${item.variation_id || item.scale || ''}`}
                    layout
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                    className={`bg-[#16161C] border rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 group transition-colors ${
                      needsVariationSelection
                        ? 'border-[#E8A03A]/70'
                        : 'border-[#2A2A34] hover:border-[#E8A03A]/40'
                    }`}
                  >
                    {/* Thumbnail & Info */}
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="w-16 h-20 sm:w-20 sm:h-24 bg-[#12121A] rounded-xl overflow-hidden shrink-0 border border-[#2A2A34] p-1.5 flex items-center justify-center">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0 pr-2">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="series" series={item.series} className="text-[10px]" />
                          {item.scale && (
                            <span className="bg-[#E8A03A]/15 border border-[#E8A03A]/30 text-[#E8A03A] text-[10px] font-mono font-bold px-2 py-0.5 rounded-full">
                              {item.scale} Scale
                            </span>
                          )}
                        </div>
                        <h3 className="font-semibold text-sm sm:text-base text-[#F4F2EE] truncate">
                          <a href={`/shop/${item.slug}`} className="hover:text-[#E8A03A] transition-colors">
                            {item.name}
                          </a>
                        </h3>
                        <span className="font-mono text-xs text-[#8A8794] block mt-1">
                          Unit: ${Number(item.price).toFixed(2)} {item.height_cm ? `(~${item.height_cm} cm)` : ''}
                        </span>
                        {needsVariationSelection && (
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <select
                              aria-label={`Select scale for ${item.name}`}
                              defaultValue=""
                              onChange={(e) => {
                                const selectedId = Number(e.target.value);
                                const found = availableVars.find((v) => v.id === selectedId);
                                if (found) {
                                  assignVariation(item.product_id, item.scale, found);
                                  addToast({
                                    type: 'success',
                                    title: 'Scale Updated',
                                    message: `${item.name} updated to ${found.scale} Scale.`,
                                  });
                                }
                              }}
                              className="bg-[#0E0E12] border border-[#E8A03A]/60 text-xs text-[#F4F2EE] rounded-lg px-2.5 py-1.5 font-mono focus:outline-none focus:border-[#E8A03A]"
                            >
                              <option value="" disabled>
                                Select required scale...
                              </option>
                              {availableVars.map((v) => (
                                <option key={v.id} value={v.id} disabled={v.stock_qty <= 0}>
                                  {v.scale} Scale — ${Number(v.price).toFixed(2)} ({v.stock_qty > 0 ? `${v.stock_qty} in stock` : 'Sold out'})
                                </option>
                              ))}
                            </select>
                            <a
                              href={`/shop/${item.slug}`}
                              className="text-[11px] font-mono text-[#E8A03A] underline"
                            >
                              View product page
                            </a>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Stepper, Line Total, & Delete */}
                    <div className="flex items-center justify-between md:justify-end gap-4 w-full md:w-auto shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-[#2A2A34]">
                      <QuantityStepper
                        qty={item.qty}
                        max={item.stock_qty}
                        onChange={(newQ) => updateQty(item.product_id, newQ, item.scale, item.variation_id)}
                      />

                      <span className="font-mono text-base font-bold text-[#E8A03A] whitespace-nowrap text-right min-w-[75px]">
                        ${(item.price * item.qty).toFixed(2)}
                      </span>

                      <button
                        type="button"
                        onClick={() => removeItem(item.product_id, item.scale, item.variation_id)}
                        className="p-2 rounded-lg text-[#8A8794] hover:text-[#FF7A7A] hover:bg-[#C94040]/10 transition-colors cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                );
                })}
              </AnimatePresence>

              {/* Bottom Actions */}
              <div className="flex items-center justify-between pt-4">
                <a
                  href="/shop"
                  className="text-xs uppercase tracking-wider font-semibold text-[#8A8794] hover:text-[#E8A03A] flex items-center gap-1.5 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" /> Continue Shopping
                </a>

                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Clear all figures from your cart?')) clearCart();
                  }}
                  className="text-xs uppercase tracking-wider font-semibold text-[#FF7A7A] hover:underline cursor-pointer"
                >
                  Clear Shelf
                </button>
              </div>
            </div>

            {/* Right Column: Order Summary Card (5 cols / 40%) */}
            <div className="lg:col-span-5 bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sm:p-8 space-y-6 sticky top-24">
              <h3 className="label-upper text-[#E8A03A]">ORDER SUMMARY</h3>

              {/* Free Shipping Meter */}
              <div className="bg-[#12121A] border border-[#2A2A34] rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  {remainingForFreeShipping > 0 ? (
                    <span className="text-[#8A8794]">
                      Add <span className="text-[#E8A03A] font-mono">${remainingForFreeShipping.toFixed(2)}</span> for Free Shipping
                    </span>
                  ) : (
                    <span className="text-[#4CAF7D]">🎉 Unlocked FREE Worldwide Shipping!</span>
                  )}
                  <span className="font-mono text-xs text-[#8A8794]">
                    {Math.round(progressToFreeShipping)}%
                  </span>
                </div>
                <div className="w-full h-2 bg-[#2A2A34] rounded-full overflow-hidden">
                  <div
                    style={{ width: `${progressToFreeShipping}%` }}
                    className="h-full bg-gradient-to-r from-[#E8A03A] to-[#FFC773] rounded-full transition-all duration-500"
                  />
                </div>
              </div>

              {/* Summary Line Items */}
              <div className="space-y-3 text-sm border-b border-[#2A2A34] pb-6">
                <div className="flex items-center justify-between text-[#8A8794]">
                  <span>Subtotal</span>
                  <span className="font-mono font-bold text-[#F4F2EE]">
                    ${currentSubtotal.toFixed(2)}
                  </span>
                </div>

                {currentDiscount > 0 && (
                  <div className="flex items-center justify-between text-[#4CAF7D]">
                    <span className="flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5" /> Coupon ({coupon?.code})
                    </span>
                    <span className="font-mono font-bold">-${currentDiscount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-[#8A8794]">
                  <span>Estimated Shipping</span>
                  <span className="font-mono font-bold text-[#F4F2EE]">
                    {isFreeShipping ? (
                      <span className="text-[#4CAF7D]">Free</span>
                    ) : (
                      `$${shippingCost.toFixed(2)}`
                    )}
                  </span>
                </div>

                <div className="flex items-center justify-between text-base font-semibold pt-3 border-t border-[#2A2A34]/60">
                  <span className="text-[#F4F2EE]">Total</span>
                  <span className="font-mono text-2xl font-bold text-[#E8A03A]">
                    ${grandTotal.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Coupon Form */}
              <div className="space-y-2">
                {coupon ? (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-[#4CAF7D]/10 border border-[#4CAF7D]/30 text-xs text-[#4CAF7D]">
                    <span className="flex items-center gap-1.5 font-mono font-bold">
                      <Check className="w-4 h-4" /> Code {coupon.code} active
                    </span>
                    <button
                      onClick={removeCoupon}
                      className="text-[#8A8794] hover:text-[#FF7A7A] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="space-y-1">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Coupon code (try PROTO10)"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        className="flex-1 bg-[#12121A] text-[#F4F2EE] placeholder-[#5C5A66] text-xs font-mono uppercase rounded-xl border border-[#2A2A34] focus:border-[#E8A03A] px-3.5 py-3 outline-none"
                      />
                      <Button
                        type="submit"
                        variant="ghost"
                        size="md"
                        isLoading={isApplying}
                      >
                        Apply
                      </Button>
                    </div>
                    {couponError && <p className="text-xs text-[#FF7A7A]">{couponError}</p>}
                  </form>
                )}
              </div>

              {/* Checkout CTA */}
              <div className="space-y-4 pt-2">
                <Button
                  variant="primary"
                  size="lg"
                  disabled={hasUnresolvedVariants}
                  className="w-full text-base py-4"
                  onClick={() => (window.location.href = '/checkout')}
                >
                  {hasUnresolvedVariants ? 'Select Scale Above to Checkout' : 'Proceed to Checkout'}{' '}
                  <ArrowRight className="w-5 h-5" />
                </Button>

                <div className="flex items-center justify-center gap-2 text-xs text-[#8A8794]">
                  <ShieldCheck className="w-4 h-4 text-[#4CAF7D]" />
                  <span>256-bit SSL encrypted · Razorpay secure payment</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};
