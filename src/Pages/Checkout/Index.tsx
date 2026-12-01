import React, { useState, useEffect } from 'react'
import { CheckoutLayout } from '@/Layouts/CheckoutLayout'
import { Button } from '@/components/Button'
import { Input, Select } from '@/components/Input'
import { useCartStore } from '@/stores/cart'
import { useUIStore } from '@/stores/ui'
import { storefrontApi } from '@/services/api'
import { User, Address } from '@/types'

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export interface CheckoutIndexProps {
  user?: User | null;
  addresses?: Address[];
  codEnabled?: boolean;
  onlinePaymentEnabled?: boolean;
}

export const CheckoutIndex: React.FC<CheckoutIndexProps> = ({
  user,
  addresses = [],
  codEnabled: propCodEnabled = true,
  onlinePaymentEnabled: propOnlineEnabled = false,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isProcessing, setIsProcessing] = useState(false);

  // Storefront settings
  const [codEnabled, setCodEnabled] = useState<boolean>(propCodEnabled);
  const [onlinePaymentEnabled, setOnlinePaymentEnabled] = useState<boolean>(propOnlineEnabled);

  // Form State
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [name, setName] = useState(user?.name || '');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [country, setCountry] = useState('India');
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>(
    propOnlineEnabled ? 'razorpay' : 'cod'
  );

  const { items, coupon, removeCoupon, subtotal, discount, total, clearCart } = useCartStore();
  const { addToast } = useUIStore();

  // Item 14: Populate user fields cleanly after async fetchCustomer() completes on full reload
  useEffect(() => {
    if (!user) return;
    setEmail((prev) => prev || user.email || '');
    setPhone((prev) => prev || user.phone || '');
    setName((prev) => prev || user.name || '');
  }, [user]);

  const [serverQuote, setServerQuote] = useState<{
    subtotal: number;
    discount_amount: number;
    shipping_charge: number;
    cod_charge: number;
    total: number;
    free_shipping_threshold?: number;
  } | null>(null);
  const [quoteError, setQuoteError] = useState<string>('');

  useEffect(() => {
    storefrontApi
      .getHome()
      .then((res) => {
        if (res?.settings) {
          const online = Boolean(res.settings.online_payment_enabled);
          const cod = Boolean(res.settings.cod_enabled ?? true);
          setOnlinePaymentEnabled(online);
          setCodEnabled(cod);
          if (!online && cod) {
            setPaymentMethod('cod');
          }
        }
      })
      .catch(() => {});
  }, []);

  const itemsKey = JSON.stringify(
    items.map((i) => ({ product_id: i.product_id, variation_id: i.variation_id, qty: i.qty }))
  );
  const trimmedEmail = email.trim();
  const validQuoteEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) ? trimmedEmail : undefined;

  useEffect(() => {
    if (items.length === 0) return;

    const timer = window.setTimeout(() => {
      setQuoteError('');
      storefrontApi
        .getCheckoutQuote({
          items: items.map((i) => ({
            product_id: i.product_id,
            variation_id: i.variation_id,
            qty: i.qty,
          })),
          shipping_method: shippingMethod,
          payment_method: paymentMethod,
          coupon_code: coupon?.code || undefined,
          email: validQuoteEmail,
        })
        .then((res) => {
          if (res?.success && res.quote) {
            setServerQuote(res.quote);
            setQuoteError('');
          }
        })
        .catch((err) => {
          const couponErr = err?.response?.data?.errors?.coupon_code?.[0];
          const itemErr = err?.response?.data?.errors?.items?.[0];
          const msg = couponErr || itemErr || err?.response?.data?.message || 'Unable to verify order quote.';
          setServerQuote(null);
          setQuoteError(msg);
          if (couponErr && coupon) {
            removeCoupon();
            addToast({
              type: 'info',
              title: 'Coupon Removed',
              message: couponErr,
            });
          }
        });
    }, 500);

    return () => window.clearTimeout(timer);
  }, [itemsKey, shippingMethod, paymentMethod, coupon?.code, validQuoteEmail]);

  const currentSubtotal = serverQuote ? serverQuote.subtotal : subtotal();
  const currentDiscount = serverQuote ? serverQuote.discount_amount : discount();
  const isFreeShipping = currentSubtotal >= (serverQuote?.free_shipping_threshold ?? 75);
  const shippingCharge = serverQuote
    ? serverQuote.shipping_charge
    : shippingMethod === 'express'
      ? 24.99
      : isFreeShipping
        ? 0
        : 9.99;
  const codCharge = serverQuote ? serverQuote.cod_charge : paymentMethod === 'cod' ? 2.0 : 0;
  const grandTotal = serverQuote ? serverQuote.total : total() + shippingCharge + codCharge;

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !phone) return;
    setStep(2);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !addressLine1 || !city || !state || !pincode) return;
    setStep(3);
  };

  const handleFinalPayment = async () => {
    setIsProcessing(true);

    try {
      const orderPayload = {
        items: items.map((i) => ({
          product_id: i.product_id,
          variation_id: i.variation_id,
          scale: i.scale,
          qty: i.qty,
        })),
        coupon_code: coupon?.code || undefined,
        shipping_name: name,
        shipping_email: email,
        shipping_phone: phone,
        shipping_address_line1: addressLine1,
        shipping_address_line2: addressLine2 || '',
        shipping_city: city,
        shipping_state: state,
        shipping_pincode: pincode,
        shipping_country: country,
        shipping_method: shippingMethod,
        payment_method: paymentMethod,
      };

      const res = await storefrontApi.checkout(orderPayload);

      if (res.payment_type === 'cod') {
        sessionStorage.setItem(
          'last_order',
          JSON.stringify({
            order_number: res.order_number,
            email,
            guest_order_url: res.guest_order_url,
            shipping_name: name,
            shipping_address: `${addressLine1}, ${city}, ${state} ${pincode}`,
            total: res.order?.total ?? grandTotal,
            items,
            payment_method: 'Cash on Delivery',
          })
        );
        clearCart();
        window.location.href = `/checkout/success?order=${res.order_number}`;
        return;
      }

      if (res.payment_type === 'razorpay') {
        const razorpayKey = res.razorpay_key;
        if (!razorpayKey) {
          throw new Error('Online payment gateway is not configured.');
        }
        const options = {
          key: razorpayKey,
          amount: res.amount,
          currency: 'INR',
          name: 'ProtoKeyLabs Studio',
          description: `Collectible Statue Order #${res.order_number}`,
          order_id: res.razorpay_order_id,
          prefill: {
            name: name,
            email: email,
            contact: phone,
          },
          theme: {
            color: '#E8A03A',
          },
          handler: async function (response: any) {
            try {
              await storefrontApi.verifyPayment({
                order_number: res.order_number,
                razorpay_order_id: response.razorpay_order_id || res.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });

              sessionStorage.setItem(
                'last_order',
                JSON.stringify({
                  order_number: res.order_number,
                  email,
                  guest_order_url: res.guest_order_url,
                  shipping_name: name,
                  shipping_address: `${addressLine1}, ${city}, ${state} ${pincode}`,
                  total: res.order?.total ?? grandTotal,
                  items,
                  payment_method: 'Razorpay Online',
                })
              );
              clearCart();
              window.location.href = `/checkout/success?order=${res.order_number}`;
            } catch (err: any) {
              addToast({
                type: 'error',
                title: 'Verification Failed',
                message: 'Payment received but verification failed. Please contact studio support.',
              });
            }
          },
          modal: {
            ondismiss: function () {
              setIsProcessing(false);
              addToast({
                type: 'info',
                title: 'Payment Incomplete',
                message: 'You can retry Razorpay payment or choose Cash on Delivery.',
              });
            },
          },
        };

        const loaded = await loadRazorpayScript();
        const RazorpayCtor = (window as unknown as { Razorpay?: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay;
        if (loaded && RazorpayCtor) {
          const rzp = new RazorpayCtor(options);
          rzp.open();
        } else {
          setIsProcessing(false);
          addToast({
            type: 'error',
            title: 'Payment Script Unavailable',
            message: 'Online payment popup failed to initialize. Your order is saved as pending; please refresh or choose Cash on Delivery.',
          });
        }
      }
    } catch (err: any) {
      setIsProcessing(false);
      addToast({
        type: 'error',
        title: 'Checkout Failed',
        message: err?.response?.data?.message || 'Could not place order. Please check all fields.',
      });
    }
  };

  if (items.length === 0) {
    return (
      <CheckoutLayout>
        <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
          <h2 className="font-display text-4xl text-[#F4F2EE]">YOUR SHELF IS EMPTY</h2>
          <p className="text-sm text-[#8A8794]">Add figures to your shelf before checking out.</p>
          <Button variant="primary" size="lg" onClick={() => (window.location.href = '/shop')}>
            Browse Figures
          </Button>
        </div>
      </CheckoutLayout>
    );
  }

  return (
    <CheckoutLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Step Progress Bar */}
        <div className="mb-10 max-w-2xl mx-auto">
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-[#2A2A34] -z-0" />
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] bg-[#E8A03A] -z-0 transition-all duration-300"
              style={{
                width: step === 1 ? '0%' : step === 2 ? '50%' : '100%',
              }}
            />

            {[
              { num: 1, label: 'Contact' },
              { num: 2, label: 'Shipping' },
              { num: 3, label: 'Payment' },
            ].map((s) => {
              const isPassed = step > s.num;
              const isCurrent = step === s.num;
              return (
                <div key={s.num} className="flex flex-col items-center gap-1.5 z-10">
                  <div
                    className={`w-8 h-8 rounded-full font-mono text-xs font-bold flex items-center justify-center transition-all ${
                      isPassed
                        ? 'bg-[#4CAF7D] text-[#0E0E12]'
                        : isCurrent
                        ? 'bg-[#E8A03A] text-[#0E0E12] ring-4 ring-[#E8A03A]/20'
                        : 'bg-[#16161C] border border-[#2A2A34] text-[#8A8794]'
                    }`}
                  >
                    {isPassed ? '✓' : s.num}
                  </div>
                  <span
                    className={`text-[11px] font-semibold uppercase tracking-wider ${
                      isCurrent ? 'text-[#E8A03A]' : 'text-[#8A8794]'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-[#121212] border border-[#262626] rounded-[10px] p-6 sm:p-8 space-y-6">
              {step === 1 && (
                <form onSubmit={handleStep1Submit} className="space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-[#262626]">
                    <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">
                      1. Contact details
                    </h2>
                    {!user && (
                      <a href="/login" className="text-sm text-[#E8A03A] hover:underline">
                        Sign in for faster checkout
                      </a>
                    )}
                  </div>

                  <Input
                    label="Email address"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />

                  <Input
                    label="Phone number"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/[^0-9+\-\s()]/g, ''))}
                    placeholder="+91 98765 43210"
                  />

                  <div className="pt-2 flex justify-end">
                    <Button type="submit" variant="primary" size="lg">
                      Continue to shipping
                    </Button>
                  </div>
                </form>
              )}

              {step === 2 && (
                <form onSubmit={handleStep2Submit} className="space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-[#262626]">
                    <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">
                      2. Shipping address
                    </h2>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-sm text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
                    >
                      Back
                    </button>
                  </div>

                  <Input label="Recipient name" required value={name} onChange={(e) => setName(e.target.value)} />
                  <Input label="Street address" required value={addressLine1} onChange={(e) => setAddressLine1(e.target.value)} />
                  <Input label="Apartment or landmark (optional)" value={addressLine2} onChange={(e) => setAddressLine2(e.target.value)} />

                  <div className="grid grid-cols-2 gap-4">
                    <Input label="City" required value={city} onChange={(e) => setCity(e.target.value)} />
                    <Input label="State" required value={state} onChange={(e) => setState(e.target.value)} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Pincode / Postal code"
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/[^0-9A-Za-z\s\-]/g, ''))}
                    />
                    <Select label="Country" value={country} onChange={(e) => setCountry(e.target.value)}>
                      <option value="India">India</option>
                      <option value="United States">United States</option>
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="Germany">Germany</option>
                      <option value="Canada">Canada</option>
                      <option value="Australia">Australia</option>
                      <option value="Japan">Japan</option>
                    </Select>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-[#262626]">
                    <span className="text-sm font-medium text-[#A09FA8] block">Delivery method</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setShippingMethod('standard')}
                        className={`p-4 rounded-[6px] border text-left cursor-pointer ${
                          shippingMethod === 'standard' ? 'bg-[#181818] border-[#E8A03A]' : 'bg-[#0A0A0A] border-[#262626]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-semibold text-[#F4F2EE]">Standard</span>
                          <span className="font-mono text-sm font-semibold text-[#E8A03A]">
                            {isFreeShipping ? 'Free' : '$9.99'}
                          </span>
                        </div>
                        <span className="text-xs text-[#A09FA8]">7-21 business days</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShippingMethod('express')}
                        className={`p-4 rounded-[6px] border text-left cursor-pointer ${
                          shippingMethod === 'express' ? 'bg-[#181818] border-[#E8A03A]' : 'bg-[#0A0A0A] border-[#262626]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-semibold text-[#F4F2EE]">Express</span>
                          <span className="font-mono text-sm font-semibold text-[#E8A03A]">$24.99</span>
                        </div>
                        <span className="text-xs text-[#A09FA8]">3-7 business days</span>
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    <Button type="button" variant="ghost" onClick={() => setStep(1)}>
                      Back
                    </Button>
                    <Button type="submit" variant="primary" size="lg">
                      Continue to payment
                    </Button>
                  </div>
                </form>
              )}

              {step === 3 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-[#262626]">
                    <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">
                      3. Payment method
                    </h2>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-sm text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
                    >
                      Edit address
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div
                      onClick={() => onlinePaymentEnabled && setPaymentMethod('razorpay')}
                      className={`p-5 rounded-[6px] border flex items-start gap-4 ${
                        !onlinePaymentEnabled
                          ? 'bg-[#0A0A0A] border-[#262626] opacity-50 cursor-not-allowed'
                          : paymentMethod === 'razorpay'
                            ? 'bg-[#181818] border-[#E8A03A] cursor-pointer'
                            : 'bg-[#0A0A0A] border-[#262626] cursor-pointer'
                      }`}
                    >
                      <div className="flex-1">
                        <span className="font-semibold text-base text-[#F4F2EE]">
                          Online payment (Razorpay)
                        </span>
                        <p className="text-sm text-[#A09FA8] mt-1">
                          {onlinePaymentEnabled
                            ? 'Pay using cards, UPI, or net banking.'
                            : 'Online payment is disabled. Choose Cash on Delivery below.'}
                        </p>
                      </div>
                    </div>

                    {codEnabled && (
                      <div
                        onClick={() => setPaymentMethod('cod')}
                        className={`p-5 rounded-[6px] border cursor-pointer flex items-start gap-4 ${
                          paymentMethod === 'cod'
                            ? 'bg-[#181818] border-[#E8A03A]'
                            : 'bg-[#0A0A0A] border-[#262626]'
                        }`}
                      >
                        <div className="flex-1">
                          <span className="font-semibold text-base text-[#F4F2EE]">
                            Cash on delivery
                          </span>
                          <p className="text-sm text-[#A09FA8] mt-1">
                            Pay upon package delivery. Handling fee applies.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-4 rounded-[6px] bg-[#181818] border border-[#262626] text-sm text-[#A09FA8]">
                    Payment credentials are encrypted and never stored on this server.
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    <Button type="button" variant="ghost" onClick={() => setStep(2)}>
                      Back
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="lg"
                      isLoading={isProcessing}
                      onClick={handleFinalPayment}
                    >
                      {paymentMethod === 'cod' ? 'Place COD order' : 'Pay'} ${grandTotal.toFixed(2)}
                    </Button>
                  </div>
                </div>
              )}
          </div>

          <div className="lg:col-span-5 bg-[#121212] border border-[#262626] rounded-[10px] p-6 sm:p-8 space-y-6 sticky top-24">
            <h3 className="text-base font-semibold text-[#F4F2EE]">Order summary ({items.length})</h3>

            {quoteError && (
              <div className="p-3.5 rounded-xl bg-[#C94040]/15 border border-[#C94040]/30 text-xs text-[#FF7A7A] space-y-1.5">
                <p>{quoteError}</p>
                <a href="/cart" className="underline font-mono text-[11px] text-[#E8A03A] inline-block">
                  Review cart / scale selections →
                </a>
              </div>
            )}

            <div className="max-h-60 overflow-y-auto space-y-3 pr-1">
              {items.map((it) => (
                <div key={`${it.product_id}-${it.variation_id || it.scale || 'base'}`} className="flex items-center gap-3">
                  <div className="w-12 h-14 bg-[#12121A] rounded-lg overflow-hidden shrink-0 border border-[#2A2A34] p-1 flex items-center justify-center">
                    <img src={it.image} alt={it.name} className="w-full h-full object-contain" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h5 className="text-xs font-semibold text-[#F4F2EE] truncate">
                      {it.name}
                    </h5>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-[#8A8794]">
                      <span>Qty: {it.qty}</span>
                      {it.scale && (
                        <span className="font-mono text-[#E8A03A]">
                          • {it.scale} Scale
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#E8A03A]">
                    ${(it.price * it.qty).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-[#2A2A34] pt-4 space-y-2 text-xs text-[#8A8794]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono font-bold text-[#F4F2EE]">
                  ${currentSubtotal.toFixed(2)}
                </span>
              </div>
              {currentDiscount > 0 && (
                <div className="flex justify-between text-[#4CAF7D]">
                  <span>Discount</span>
                  <span className="font-mono font-bold">-${currentDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping ({shippingMethod})</span>
                <span className="font-mono font-bold text-[#F4F2EE]">
                  {shippingCharge === 0 ? 'FREE' : `$${shippingCharge.toFixed(2)}`}
                </span>
              </div>
              {codCharge > 0 && (
                <div className="flex justify-between text-[#E8A03A]">
                  <span>COD Handling</span>
                  <span className="font-mono font-bold">${codCharge.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-semibold text-[#F4F2EE] pt-3 border-t border-[#2A2A34]">
                <span>Grand Total</span>
                <span className="font-mono text-xl font-bold text-[#E8A03A]">
                  ${grandTotal.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </CheckoutLayout>
  );
};
