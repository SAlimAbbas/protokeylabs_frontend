import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/Layouts/AppLayout";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Button } from "@/components/Button";
import { QuantityStepper } from "@/components/QuantityStepper";
import { Badge } from "@/components/Badge";
import { useCartStore } from "@/stores/cart";
import { useUIStore } from "@/stores/ui";
import { useCurrencyStore } from "@/stores/currency";
import { storefrontApi } from "@/services/api";
import { ProductVariation, User } from "@/types";
import { FALLBACK_IMAGE } from "@/lib/images";
import { formatConvertedAmount, useMoney } from "@/lib/money";
import { Trash2Icon } from "@/components/icons";

export const CartIndex: React.FC<{ user?: User | null }> = ({ user }) => {
  const navigate = useNavigate();
  const {
    items,
    updateQty,
    removeItem,
    assignVariation,
    clearCart,
    subtotal,
    inrSubtotal,
    discount,
    total,
    itemCount,
    coupon,
    applyCoupon,
    removeCoupon,
  } = useCartStore();

  const { addToast } = useUIStore();
  const gatewayCurrency = useCurrencyStore((s) => s.gatewayCurrency);
  const currencyRates = useCurrencyStore((s) => s.rates);
  const money = useMoney();
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [isApplying, setIsApplying] = useState(false);
  const [productVariationsMap, setProductVariationsMap] = useState<
    Record<number, ProductVariation[]>
  >({});

  const missingVarProductIds = Array.from(
    new Set(items.filter((i) => !i.variation_id).map((i) => i.product_id)),
  );
  const missingVarKey = missingVarProductIds.join(",");

  useEffect(() => {
    if (!missingVarKey) return;
    storefrontApi
      .getProducts({ ids: missingVarKey, per_page: 48 })
      .then((res) => {
        const list = res.products?.data || res.products || [];
        const map: Record<number, ProductVariation[]> = {};
        list.forEach((p: { id: number; variations?: ProductVariation[] }) => {
          if (Array.isArray(p.variations) && p.variations.length > 0) {
            map[p.id] = p.variations;
          }
        });
        setProductVariationsMap(map);
      })
      .catch(() => {});
  }, [missingVarKey]);

  const unresolvedVariantItems = items.filter(
    (i) =>
      !i.variation_id && (productVariationsMap[i.product_id]?.length || 0) > 0,
  );
  const hasUnresolvedVariants = unresolvedVariantItems.length > 0;

  const currentSubtotal = subtotal();
  const exactInrSubtotal = inrSubtotal();
  const currentDiscount = discount();
  const currentTotal = total();
  const exactInrTotal = exactInrSubtotal !== null && currentDiscount === 0 ? exactInrSubtotal : null;
  const gatewayConvertedTotal =
    gatewayCurrency === "INR" && exactInrTotal !== null
      ? exactInrTotal
      : currentTotal * (currencyRates[gatewayCurrency] || 1);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    if (!couponInput.trim()) return;

    const code = couponInput.trim().toUpperCase();
    setIsApplying(true);
    try {
      const res = await storefrontApi.validateCoupon(
        code,
        currentSubtotal,
        user?.email,
      );
      if (res.success && res.coupon) {
        applyCoupon({
          code: res.coupon.code,
          type: res.coupon.type,
          value: Number(res.coupon.value),
          discount: Number(res.coupon.discount_amount),
        });
        addToast({
          type: "success",
          title: "Coupon applied",
          message: res.message || `Coupon ${res.coupon.code} applied.`,
        });
        setCouponInput("");
      }
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      setCouponError(apiMsg || "Invalid or expired coupon code.");
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <AppLayout user={user} currentPath="/cart">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-6">
          <Breadcrumb
            items={[{ label: "Home", href: "/" }, { label: "Cart" }]}
          />
          <h1 className="font-display text-4xl sm:text-5xl text-[#F4F2EE] uppercase tracking-wide mt-3">
            Cart ({itemCount()})
          </h1>
        </div>

        {items.length === 0 ? (
          <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-12 sm:p-16 text-center max-w-2xl mx-auto my-12 space-y-5">
            <h2 className="font-display text-3xl text-[#F4F2EE] uppercase">
              Your cart is empty
            </h2>
            <p className="text-base text-[#A09FA8] max-w-md mx-auto">
              Browse the catalog to add hand-painted statues to your order.
            </p>
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate("/shop")}
            >
              Browse catalog
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mt-8">
            <div className="lg:col-span-7 space-y-4">
              {hasUnresolvedVariants && (
                <div className="p-4 rounded-[10px] bg-[#181818] border border-[#E8A03A] text-sm text-[#F4F2EE]">
                  <p className="font-semibold text-[#E8A03A]">
                    Scale selection required
                  </p>
                  <p className="text-[#A09FA8] mt-1">
                    Select a scale variation for the highlighted item below
                    before proceeding to checkout.
                  </p>
                </div>
              )}

              {items.map((item) => {
                const availableVars = !item.variation_id
                  ? productVariationsMap[item.product_id] || []
                  : [];
                const needsVariationSelection = availableVars.length > 0;
                return (
                  <div
                    key={`${item.product_id}-${item.variation_id || item.scale || ""}`}
                    className={`bg-[#121212] border rounded-[10px] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                      needsVariationSelection
                        ? "border-[#E8A03A]"
                        : "border-[#262626]"
                    }`}
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="w-16 h-20 sm:w-20 sm:h-24 bg-[#181818] rounded-[6px] overflow-hidden shrink-0 border border-[#262626] flex items-center justify-center">
                        <img
                          src={item.image || FALLBACK_IMAGE}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0 pr-2">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <Badge variant="series" series={item.series} />
                          {item.scale && item.has_scales !== false && item.scale !== "Standard" && (
                            <span className="font-mono text-xs text-[#E8A03A]">
                              {item.scale}
                            </span>
                          )}
                          {item.version && (
                            <span className="font-mono text-xs text-[#A09FA8]">
                              · {item.version}
                            </span>
                          )}
                        </div>
                        <h3 className="font-semibold text-base text-[#F4F2EE] truncate">
                          <a
                            href={`/shop/${item.slug}`}
                            className="hover:text-[#E8A03A]"
                          >
                            {item.name}
                          </a>
                        </h3>
                        <span
                          className="font-mono tabular-nums text-sm text-[#A09FA8] block mt-1"
                          title={money.rateTitle}
                        >
                          {money.format(
                            item.price,
                            item.price_inr != null ? Number(item.price_inr) : null,
                          )}{" "}
                          {item.height_cm ? `(${item.height_cm} cm)` : ""}
                        </span>
                        {needsVariationSelection && (
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <select
                              aria-label={`Select scale for ${item.name}`}
                              defaultValue=""
                              onChange={(e) => {
                                const selectedId = Number(e.target.value);
                                const found = availableVars.find(
                                  (v) => v.id === selectedId,
                                );
                                if (found) {
                                  assignVariation(
                                    item.product_id,
                                    item.scale,
                                    found,
                                  );
                                  addToast({
                                    type: "success",
                                    title: "Scale updated",
                                    message: `${item.name} updated to ${found.scale}.`,
                                  });
                                }
                              }}
                              className="bg-[#181818] border border-[#E8A03A] text-sm text-[#F4F2EE] rounded-[6px] px-2.5 py-1.5 font-mono"
                            >
                              <option value="" disabled>
                                Select scale...
                              </option>
                              {availableVars.map((v) => (
                                <option
                                  key={v.id}
                                  value={v.id}
                                  disabled={v.stock_qty <= 0}
                                >
                                  {v.scale && v.scale !== "Standard" ? `${v.scale}${v.version ? ` · ${v.version}` : ""} - ` : v.version ? `${v.version} - ` : ""}{money.format(v.price, v.price_inr)} (
                                  {v.stock_qty > 0
                                    ? `${v.stock_qty} in stock`
                                    : "Out of stock"}
                                  )
                                </option>
                              ))}
                            </select>
                            <a
                              href={`/shop/${item.slug}`}
                              className="text-xs font-mono text-[#E8A03A] underline"
                            >
                              View product
                            </a>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-4 w-full md:w-auto shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-[#262626]">
                      <QuantityStepper
                        qty={item.qty}
                        max={item.stock_qty}
                        onChange={(newQ) =>
                          updateQty(
                            item.product_id,
                            newQ,
                            item.scale,
                            item.variation_id,
                          )
                        }
                      />

                      <span
                        className="font-mono tabular-nums text-base font-semibold text-[#E8A03A] whitespace-nowrap text-right min-w-[75px]"
                        title={money.rateTitle}
                      >
                        {money.format(
                          item.price * item.qty,
                          item.price_inr != null ? Number(item.price_inr) * item.qty : null,
                        )}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          removeItem(
                            item.product_id,
                            item.scale,
                            item.variation_id,
                          )
                        }
                        className="px-2.5 py-1 rounded-[6px] text-xs text-[#E5605A] hover:border-[#E5605A] cursor-pointer"
                      >
                        <Trash2Icon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              <div className="flex items-center justify-between pt-4">
                <a
                  href="/shop"
                  className="text-sm font-medium text-[#A09FA8] hover:text-[#E8A03A]"
                >
                  Continue shopping
                </a>

                <button
                  type="button"
                  onClick={() => {
                    if (confirm("Clear all items from your cart?")) clearCart();
                  }}
                  className="text-sm font-medium text-[#E5605A] hover:underline cursor-pointer"
                >
                  Clear cart
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#121212] border border-[#262626] rounded-[10px] p-6 sm:p-8 space-y-6 sticky top-24">
              <h2 className="text-lg font-semibold text-[#F4F2EE]">
                Order summary
              </h2>

              <div className="space-y-3 text-base border-b border-[#262626] pb-6">
                <div className="flex items-center justify-between text-[#A09FA8]">
                  <span>Subtotal</span>
                  <span
                    className="font-mono tabular-nums text-[#F4F2EE]"
                    title={money.rateTitle}
                  >
                    {money.format(currentSubtotal, exactInrSubtotal)}
                  </span>
                </div>

                {currentDiscount > 0 && (
                  <div className="flex items-center justify-between text-[#4CAF7D]">
                    <span>Coupon ({coupon?.code})</span>
                    <span
                      className="font-mono tabular-nums"
                      title={money.rateTitle}
                    >
                      -{money.format(currentDiscount)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between text-sm text-[#A09FA8]">
                  <span>Shipping</span>
                  <span>Calculated at checkout</span>
                </div>

                <div className="flex items-center justify-between text-base font-semibold pt-3 border-t border-[#262626]">
                  <span className="text-[#F4F2EE]">Total</span>
                  <span
                    className="font-mono tabular-nums text-2xl text-[#E8A03A]"
                    title={money.rateTitle}
                  >
                    {money.format(currentTotal, exactInrTotal)}
                  </span>
                </div>
                {gatewayCurrency !== "USD" &&
                currencyRates[gatewayCurrency] > 0 ? (
                  <p className="text-xs text-[#A09FA8]">
                    Online checkout processes in {gatewayCurrency} (
                    {formatConvertedAmount(
                      gatewayConvertedTotal,
                      gatewayCurrency,
                    )}
                    ; catalog base {money.formatUsd(currentTotal)} USD).
                  </p>
                ) : (
                  money.currency !== "USD" && (
                    <p className="text-xs text-[#A09FA8]">
                      Charged as {money.formatUsd(currentTotal)} USD;
                      approximate local price {money.format(currentTotal, exactInrTotal)}.
                    </p>
                  )
                )}
              </div>

              <div className="space-y-2">
                {coupon ? (
                  <div className="flex items-center justify-between p-3 rounded-[6px] bg-[#181818] border border-[#4CAF7D] text-sm text-[#4CAF7D]">
                    <span className="font-mono font-semibold">
                      Coupon {coupon.code} applied
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-xs text-[#E5605A] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="space-y-1">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Coupon code"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        className="flex-1 bg-[#181818] text-[#F4F2EE] placeholder-[#A09FA8] text-sm font-mono uppercase rounded-[6px] border border-[#262626] focus:border-[#E8A03A] px-3.5 py-2.5 outline-none"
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
                    {couponError && (
                      <p className="text-sm text-[#E5605A]">{couponError}</p>
                    )}
                  </form>
                )}
              </div>

              <Button
                variant="primary"
                size="lg"
                disabled={hasUnresolvedVariants}
                className="w-full"
                onClick={() => navigate("/checkout")}
              >
                {hasUnresolvedVariants
                  ? "Select scale above"
                  : "Proceed to checkout"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};
