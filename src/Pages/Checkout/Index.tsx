import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckoutLayout } from '@/Layouts/CheckoutLayout'
import { Button } from '@/Components/Button'
import { Input, Select } from '@/Components/Input'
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
import {
  CheckCircle2,
  Lock,
  CreditCard,
  Truck,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  DollarSign,
} from 'lucide-react'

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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Main Wizard Form Steps (7 cols) */}
          <div className="lg:col-span-7 bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sm:p-8 space-y-6">
            <AnimatePresence mode="wait">
              {/* STEP 1: CONTACT */}
              {step === 1 && (
                <motion.form
                  key="step1"
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  onSubmit={handleStep1Submit}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between pb-4 border-b border-[#2A2A34]">
                    <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">
                      1. CONTACT DETAILS
                    </h2>
                    {!user && (
                      <a href="/login" className="text-xs text-[#E8A03A] hover:underline">
                        Sign in for faster checkout
                      </a>
                    )}
                  </div>

                  <Input
                    label="Email Address (for order updates)"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="collector@example.com"
                  />

                  <Input
                    label="Phone Number (for delivery carrier SMS)"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/[^0-9+\-\s()]/g, ''))}
                    placeholder="+91 98765 43210"
                  />

                  <div className="pt-4 flex justify-end">
                    <Button type="submit" variant="primary" size="lg">
                      Continue to Shipping <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.form>
              )}

              {/* STEP 2: SHIPPING ADDRESS */}
              {step === 2 && (
                <motion.form
                  key="step2"
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  onSubmit={handleStep2Submit}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between pb-4 border-b border-[#2A2A34]">
                    <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">
                      2. SHIPPING ADDRESS
                    </h2>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-xs text-[#8A8794] hover:text-[#F4F2EE]"
                    >
                      ← Back
                    </button>
                  </div>

                  <Input
                    label="Full Recipient Name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Doe"
                  />

                  <Input
                    label="Street Address / House No."
                    required
                    value={addressLine1}
                    onChange={(e) => setAddressLine1(e.target.value)}
                    placeholder="123 Figure Collector Blvd, Apt 4B"
                  />

                  <Input
                    label="Apartment, Suite, Landmark (Optional)"
                    value={addressLine2}
                    onChange={(e) => setAddressLine2(e.target.value)}
                    placeholder="Near Central Park"
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="City"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Kanpur / New York"
                    />
                    <Input
                      label="State / Province"
                      required
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="Uttar Pradesh / NY"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Pincode / Postal Code"
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/[^0-9A-Za-z\s\-]/g, ''))}
                      placeholder="208001"
                    />
                    <Select
                      label="Country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                    >
                      <option value="India">India</option>
                      <option value="United States">United States</option>
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="Germany">Germany</option>
                      <option value="Canada">Canada</option>
                      <option value="Australia">Australia</option>
                      <option value="Japan">Japan</option>
                    </Select>
                  </div>

                  {/* Shipping Method Options */}
                  <div className="space-y-3 pt-4 border-t border-[#2A2A34]">
                    <span className="text-xs uppercase tracking-wider font-semibold text-[#8A8794]">
                      Select Delivery Speed
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div
                        onClick={() => setShippingMethod('standard')}
                        className={`p-4 rounded-xl border cursor-pointer transition-all ${
                          shippingMethod === 'standard'
                            ? 'bg-[#1E1E28] border-[#E8A03A]'
                            : 'bg-[#12121A] border-[#2A2A34]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold text-[#F4F2EE]">Standard Air</span>
                          <span className="font-mono text-xs font-bold text-[#E8A03A]">
                            {isFreeShipping ? 'FREE' : '$9.99'}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#8A8794]">7–21 Business Days</span>
                      </div>

                      <div
                        onClick={() => setShippingMethod('express')}
                        className={`p-4 rounded-xl border cursor-pointer transition-all ${
                          shippingMethod === 'express'
                            ? 'bg-[#1E1E28] border-[#E8A03A]'
                            : 'bg-[#12121A] border-[#2A2A34]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold text-[#F4F2EE]">Express Courier</span>
                          <span className="font-mono text-xs font-bold text-[#E8A03A]">$24.99</span>
                        </div>
                        <span className="text-[11px] text-[#8A8794]">3–7 Business Days</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-between">
                    <Button type="button" variant="ghost" onClick={() => setStep(1)}>
                      <ArrowLeft className="w-4 h-4" /> Back
                    </Button>
                    <Button type="submit" variant="primary" size="lg">
                      Continue to Payment <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.form>
              )}

              {/* STEP 3: PAYMENT */}
              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between pb-4 border-b border-[#2A2A34]">
                    <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">
                      3. PAYMENT METHOD
                    </h2>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-xs text-[#8A8794] hover:text-[#F4F2EE]"
                    >
                      ← Edit Address
                    </button>
                  </div>

                  {/* Payment Method Cards */}
                  <div className="space-y-3">
                    {/* Razorpay Option */}
                    <div
                      onClick={() => onlinePaymentEnabled && setPaymentMethod('razorpay')}
                      className={`p-5 rounded-xl border transition-all flex items-start gap-4 ${
                        !onlinePaymentEnabled
                          ? 'bg-[#12121A]/50 border-[#2A2A34]/60 opacity-50 cursor-not-allowed'
                          : paymentMethod === 'razorpay'
                            ? 'bg-[#1E1E28] border-[#E8A03A] shadow-[0_0_15px_rgba(232,160,58,0.2)] cursor-pointer'
                            : 'bg-[#12121A] border-[#2A2A34] cursor-pointer'
                      }`}
                    >
                      <div className="w-5 h-5 rounded-full border border-[#E8A03A] flex items-center justify-center mt-0.5 shrink-0">
                        {paymentMethod === 'razorpay' && onlinePaymentEnabled && (
                          <div className="w-2.5 h-2.5 rounded-full bg-[#E8A03A]" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-sm text-[#F4F2EE]">
                            Razorpay (Cards, UPI, NetBanking, International)
                          </span>
                          <CreditCard className="w-5 h-5 text-[#E8A03A]" />
                        </div>
                        <p className="text-xs text-[#8A8794] mt-1">
                          {onlinePaymentEnabled
                            ? 'Seamlessly pay using Visa, Mastercard, RuPay, UPI, or PayPal with 256-bit encryption.'
                            : 'Online payment is currently unavailable. Please choose Cash on Delivery.'}
                        </p>
                      </div>
                    </div>

                    {/* COD Option */}
                    {codEnabled && (
                      <div
                        onClick={() => setPaymentMethod('cod')}
                        className={`p-5 rounded-xl border cursor-pointer transition-all flex items-start gap-4 ${
                          paymentMethod === 'cod'
                            ? 'bg-[#1E1E28] border-[#E8A03A] shadow-[0_0_15px_rgba(232,160,58,0.2)]'
                            : 'bg-[#12121A] border-[#2A2A34]'
                        }`}
                      >
                        <div className="w-5 h-5 rounded-full border border-[#E8A03A] flex items-center justify-center mt-0.5 shrink-0">
                          {paymentMethod === 'cod' && (
                            <div className="w-2.5 h-2.5 rounded-full bg-[#E8A03A]" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-sm text-[#F4F2EE]">
                              Cash on Delivery (COD)
                            </span>
                            <DollarSign className="w-5 h-5 text-[#E8A03A]" />
                          </div>
                          <p className="text-xs text-[#8A8794] mt-1">
                            Pay upon package delivery. ₹150 / $2 COD handling fee applies.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Trust Signal */}
                  <div className="p-4 rounded-xl bg-[#12121A] border border-[#2A2A34] flex items-center gap-3 text-xs text-[#8A8794]">
                    <ShieldCheck className="w-5 h-5 text-[#4CAF7D] shrink-0" />
                    <span>
                      Your payment information is tokenized and never stored on our servers.
                    </span>
                  </div>

                  <div className="pt-4 flex items-center justify-between">
                    <Button type="button" variant="ghost" onClick={() => setStep(2)}>
                      <ArrowLeft className="w-4 h-4" /> Back
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="lg"
                      isLoading={isProcessing}
                      onClick={handleFinalPayment}
                    >
                      {paymentMethod === 'cod' ? 'Confirm COD Order' : 'Authorize & Pay'} $
                      {grandTotal.toFixed(2)}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Sticky Order Summary (5 cols) */}
          <div className="lg:col-span-5 bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sm:p-8 space-y-6 sticky top-24">
            <h3 className="label-upper text-[#E8A03A]">YOUR ORDER ({items.length} FIGURES)</h3>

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
