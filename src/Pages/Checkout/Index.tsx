import React, { useState, useEffect } from "react";
import { CheckoutLayout } from "@/Layouts/CheckoutLayout";
import { Button } from "@/components/Button";
import { CaptchaField } from "@/components/CaptchaField";
import { Input } from "@/components/Input";
import { GeoAddressFields } from "@/components/GeoAddressFields";
import { useCartStore } from "@/stores/cart";
import { useUIStore } from "@/stores/ui";
import { useCurrencyStore } from "@/stores/currency";
import {
  formatConvertedAmount,
  formatFxRate,
  formatUsd,
  formatUsdNumber,
  useMoney,
} from "@/lib/money";
import { customerApi, storefrontApi } from "@/services/api";
import { User, Address } from "@/types";

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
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
  const [onlinePaymentEnabled, setOnlinePaymentEnabled] =
    useState<boolean>(propOnlineEnabled);

  // Form State
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [name, setName] = useState(user?.name || "");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [stateCode, setStateCode] = useState("");
  const [pincode, setPincode] = useState("");
  const [country, setCountry] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">(
    "standard",
  );
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">(
    propOnlineEnabled ? "razorpay" : "cod",
  );
  const [captchaId, setCaptchaId] = useState("");
  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaResetKey, setCaptchaResetKey] = useState(0);

  const { items, coupon, removeCoupon, subtotal, inrSubtotal, discount, clearCart } =
    useCartStore();
  const { addToast } = useUIStore();
  const storeGatewayCurrency = useCurrencyStore((s) => s.gatewayCurrency);
  const currencyRates = useCurrencyStore((s) => s.rates);
  const money = useMoney();
  const [gatewayCurrency, setGatewayCurrency] = useState<string>(
    storeGatewayCurrency || "USD",
  );

  useEffect(() => {
    if (storeGatewayCurrency) {
      setGatewayCurrency((prev) => prev || storeGatewayCurrency);
    }
  }, [storeGatewayCurrency]);

  // Populate user & default address fields cleanly after async fetchCustomer() completes
  useEffect(() => {
    if (!user) return;
    setEmail((prev) => prev || user.email || "");
    setPhone((prev) => prev || user.phone || "");
    setName((prev) => prev || user.name || "");

    if (!country && !countryCode && addresses.length === 0) {
      customerApi
        .getAddresses()
        .then((res) => {
          const list: Address[] = res?.addresses || [];
          const def = list.find((a) => a.is_default) || list[0];
          if (def) {
            setName((p) => p || def.name || "");
            setPhone((p) => p || def.phone || "");
            setAddressLine1((p) => p || def.address_line1 || "");
            setAddressLine2((p) => p || def.address_line2 || "");
            setCity((p) => p || def.city || "");
            setState((p) => p || def.state || "");
            setStateCode((p) => p || def.state_code || "");
            setPincode((p) => p || def.pincode || "");
            setCountry((p) => p || def.country || "");
            setCountryCode((p) => p || def.country_code || "");
          }
        })
        .catch(() => {});
    }
  }, [user, addresses.length]);

  const [serverQuote, setServerQuote] = useState<{
    subtotal: number;
    subtotal_inr?: number | null;
    discount_amount: number;
    shipping_required?: boolean;
    shipping_charge: number | null;
    cod_charge: number;
    total: number;
    display_currency?: string;
    fx_rate?: number;
    display_total?: number;
    gateway_currency?: string;
    gateway_fx_rate?: number | null;
    gateway_total?: number | null;
    free_shipping_threshold?: number | null;
    shipping_options?: Array<{
      method: "standard" | "express";
      label: string;
      rate_usd: number;
    }>;
    estimated_days_min?: number | null;
    estimated_days_max?: number | null;
    estimated_weeks_min?: number | null;
    estimated_weeks_max?: number | null;
    product_estimated_weeks_min?: number | null;
    product_estimated_weeks_max?: number | null;
    cod_allowed?: boolean | null;
    zone_name?: string | null;
    shipping_method?: "standard" | "express";
  } | null>(null);
  const [quoteError, setQuoteError] = useState<string>("");
  const [quoteLoading, setQuoteLoading] = useState<boolean>(false);

  useEffect(() => {
    storefrontApi
      .getHome()
      .then((res) => {
        if (res?.settings) {
          const online = Boolean(res.settings.online_payment_enabled);
          const cod = Boolean(res.settings.cod_enabled ?? true);
          if (res.settings.currency) {
            setGatewayCurrency(String(res.settings.currency).toUpperCase());
          }
          setOnlinePaymentEnabled(online);
          setCodEnabled(cod);
          if (!online && cod) {
            setPaymentMethod("cod");
          }
        }
      })
      .catch(() => {});
  }, []);

  const itemsKey = JSON.stringify(
    items.map((i) => ({
      product_id: i.product_id,
      variation_id: i.variation_id,
      qty: i.qty,
    })),
  );
  const trimmedEmail = email.trim();
  const validQuoteEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
    ? trimmedEmail
    : undefined;

  useEffect(() => {
    if (items.length === 0) return;

    const timer = window.setTimeout(() => {
      setQuoteError("");
      setQuoteLoading(true);
      storefrontApi
        .getCheckoutQuote({
          items: items.map((i) => ({
            product_id: i.product_id,
            variation_id: i.variation_id,
            qty: i.qty,
          })),
          shipping_country: countryCode || country || undefined,
          shipping_country_code: countryCode || undefined,
          shipping_state: state || undefined,
          shipping_method: shippingMethod,
          payment_method: paymentMethod,
          coupon_code: coupon?.code || undefined,
          email: validQuoteEmail,
          display_currency: money.currency,
        })
        .then((res) => {
          if (res?.success && res.quote) {
            setServerQuote(res.quote);
            setQuoteError("");
            if (
              res.quote.shipping_method &&
              res.quote.shipping_method !== shippingMethod
            ) {
              setShippingMethod(res.quote.shipping_method);
            }
            if (
              res.quote.cod_allowed === false &&
              paymentMethod === "cod" &&
              onlinePaymentEnabled
            ) {
              setPaymentMethod("razorpay");
            }
          }
        })
        .catch((err) => {
          const countryErr = err?.response?.data?.errors?.shipping_country?.[0];
          const couponErr = err?.response?.data?.errors?.coupon_code?.[0];
          const itemErr = err?.response?.data?.errors?.items?.[0];
          const msg =
            countryErr ||
            couponErr ||
            itemErr ||
            err?.response?.data?.message ||
            "Unable to verify order quote.";
          setServerQuote(null);
          setQuoteError(msg);
          if (couponErr && coupon) {
            removeCoupon();
            addToast({
              type: "info",
              title: "Coupon Removed",
              message: couponErr,
            });
          }
        })
        .finally(() => setQuoteLoading(false));
    }, 350);

    return () => window.clearTimeout(timer);
  }, [
    itemsKey,
    country,
    countryCode,
    state,
    shippingMethod,
    paymentMethod,
    coupon?.code,
    validQuoteEmail,
    money.currency,
    onlinePaymentEnabled,
  ]);

  const hasCountrySelected = Boolean(countryCode.trim() || country.trim());
  const quoteHasShipping = Boolean(
    hasCountrySelected &&
    serverQuote &&
    !serverQuote.shipping_required &&
    serverQuote.shipping_charge !== null,
  );
  const codAvailable =
    hasCountrySelected &&
    codEnabled &&
    (serverQuote ? serverQuote.cod_allowed !== false : false);
  const currentSubtotal = serverQuote ? serverQuote.subtotal : subtotal();
  const currentSubtotalInr =
    serverQuote?.subtotal_inr !== undefined
      ? serverQuote.subtotal_inr
      : inrSubtotal();
  const currentDiscount = serverQuote
    ? serverQuote.discount_amount
    : discount();
  const shippingCharge: number | null = quoteHasShipping
    ? serverQuote!.shipping_charge
    : null;
  const codCharge = quoteHasShipping ? serverQuote!.cod_charge : 0;
  const grandTotal = quoteHasShipping
    ? serverQuote!.total
    : Math.max(0, currentSubtotal - currentDiscount);
  const grandTotalInr =
    serverQuote?.display_currency === "INR" && serverQuote?.display_total != null
      ? serverQuote.display_total
      : !serverQuote && currentDiscount === 0 && currentSubtotalInr != null
        ? currentSubtotalInr
        : null;
  const displayCollectibleTotal =
    quoteHasShipping &&
    serverQuote?.display_currency === money.currency &&
    serverQuote?.display_total != null
      ? serverQuote.display_total
      : grandTotal * (money.currency === "USD" ? 1 : money.rate);
  const effectiveGatewayCurrency = (
    serverQuote?.gateway_currency ||
    gatewayCurrency ||
    "USD"
  ).toUpperCase();
  const gatewayRate =
    effectiveGatewayCurrency === "USD"
      ? 1
      : serverQuote?.gateway_currency === effectiveGatewayCurrency &&
          serverQuote?.gateway_fx_rate
        ? serverQuote.gateway_fx_rate
        : currencyRates[effectiveGatewayCurrency] > 0
          ? currencyRates[effectiveGatewayCurrency]
          : 0;
  const gatewayTotal =
    quoteHasShipping &&
    serverQuote?.gateway_currency === effectiveGatewayCurrency &&
    serverQuote?.gateway_total != null
      ? serverQuote.gateway_total
      : effectiveGatewayCurrency === "USD"
        ? grandTotal
        : gatewayRate > 0
          ? grandTotal * gatewayRate
          : grandTotal;
  const hasGatewayConvertedAmount =
    effectiveGatewayCurrency === "USD" ||
    gatewayRate > 0 ||
    serverQuote?.gateway_total != null;

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !phone) return;
    setStep(2);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !name ||
      !addressLine1 ||
      !city ||
      !state ||
      !pincode ||
      !hasCountrySelected ||
      quoteError ||
      !quoteHasShipping
    )
      return;
    setStep(3);
  };

  const handleFinalPayment = async () => {
    if (quoteError) return;
    if (!user && !captchaCode.trim() && !captchaToken) {
      addToast({
        type: "error",
        title: "Security verification required",
        message:
          "Please enter the security verification code before placing a guest order.",
      });
      return;
    }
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
        shipping_address_line2: addressLine2 || "",
        shipping_city: city,
        shipping_state: state,
        shipping_state_code: stateCode || undefined,
        shipping_pincode: pincode,
        shipping_country: country || countryCode,
        shipping_country_code: countryCode || undefined,
        shipping_method: shippingMethod,
        payment_method: paymentMethod,
        display_currency: money.currency,
        ...(!user
          ? {
              captcha_id: captchaId,
              captcha_code: captchaCode.trim(),
              ...(captchaToken ? { captcha_token: captchaToken } : {}),
            }
          : {}),
      };

      const res = await storefrontApi.checkout(orderPayload);

      if (res.payment_type === "cod") {
        sessionStorage.setItem(
          "last_order",
          JSON.stringify({
            order_number: res.order_number,
            email,
            guest_order_url: res.guest_order_url,
            shipping_name: name,
            shipping_address: `${addressLine1}, ${city}, ${state} ${pincode}`,
            total: res.order?.total ?? grandTotal,
            items,
            payment_method: "Cash on Delivery",
          }),
        );
        clearCart();
        window.location.href = `/checkout/success?order=${res.order_number}`;
        return;
      }

      if (res.payment_type === "razorpay") {
        const razorpayKey = res.razorpay_key;
        if (!razorpayKey) {
          throw new Error("Online payment gateway is not configured.");
        }
        const options = {
          key: razorpayKey,
          amount: res.amount,
          currency: res.currency || effectiveGatewayCurrency || "INR",
          name: "ProtoKeyLabs Studio",
          description: `Collectible Statue Order #${res.order_number}`,
          order_id: res.razorpay_order_id,
          prefill: {
            name: name,
            email: email,
            contact: phone,
          },
          theme: {
            color: "#E8A03A",
          },
          handler: async function (response: any) {
            try {
              await storefrontApi.verifyPayment({
                order_number: res.order_number,
                razorpay_order_id:
                  response.razorpay_order_id || res.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });

              sessionStorage.setItem(
                "last_order",
                JSON.stringify({
                  order_number: res.order_number,
                  email,
                  guest_order_url: res.guest_order_url,
                  shipping_name: name,
                  shipping_address: `${addressLine1}, ${city}, ${state} ${pincode}`,
                  total: res.order?.total ?? grandTotal,
                  items,
                  payment_method: "Razorpay Online",
                }),
              );
              clearCart();
              window.location.href = `/checkout/success?order=${res.order_number}`;
            } catch (err: any) {
              addToast({
                type: "error",
                title: "Verification Failed",
                message:
                  "Payment received but verification failed. Please contact studio support.",
              });
            }
          },
          modal: {
            ondismiss: function () {
              setIsProcessing(false);
              addToast({
                type: "info",
                title: "Payment Incomplete",
                message:
                  "You can retry Razorpay payment or choose Cash on Delivery.",
              });
            },
          },
        };

        const loaded = await loadRazorpayScript();
        const RazorpayCtor = (
          window as unknown as {
            Razorpay?: new (opts: Record<string, unknown>) => {
              open: () => void;
            };
          }
        ).Razorpay;
        if (loaded && RazorpayCtor) {
          const rzp = new RazorpayCtor(options);
          rzp.open();
        } else {
          setIsProcessing(false);
          addToast({
            type: "error",
            title: "Payment Script Unavailable",
            message:
              "Online payment popup failed to initialize. Your order is saved as pending; please refresh or choose Cash on Delivery.",
          });
        }
      }
    } catch (err: any) {
      setIsProcessing(false);
      if (!user) {
        setCaptchaResetKey((k) => k + 1);
      }
      addToast({
        type: "error",
        title: "Checkout Failed",
        message:
          err?.response?.data?.message ||
          "Could not place order. Please check all fields.",
      });
    }
  };

  if (items.length === 0) {
    return (
      <CheckoutLayout>
        <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
          <h2 className="font-display text-4xl text-[#F4F2EE] uppercase">
            Your cart is empty
          </h2>
          <p className="text-base text-[#A09FA8]">
            Add figures to your cart before checking out.
          </p>
          <Button
            variant="primary"
            size="lg"
            onClick={() => (window.location.href = "/shop")}
          >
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
          <div className="flex items-start justify-between">
            {[
              { num: 1, label: "Contact" },
              { num: 2, label: "Shipping" },
              { num: 3, label: "Payment" },
            ].map((s, idx) => {
              const isPassed = step > s.num;
              const isCurrent = step === s.num;
              const lineActive = step > s.num;
              return (
                <React.Fragment key={s.num}>
                  <div className="flex flex-col items-center gap-2 shrink-0 min-w-[64px]">
                    <div
                      className={`w-8 h-8 rounded-[6px] font-mono text-xs font-bold flex items-center justify-center border ${
                        isPassed
                          ? "bg-[#4CAF7D] text-[#0A0A0A] border-[#4CAF7D]"
                          : isCurrent
                            ? "bg-[#E8A03A] text-[#0A0A0A] border-[#E8A03A]"
                            : "bg-[#121212] border-[#262626] text-[#A09FA8]"
                      }`}
                    >
                      {s.num}
                    </div>
                    <span
                      className={`text-sm font-medium ${
                        isCurrent
                          ? "text-[#E8A03A]"
                          : isPassed
                            ? "text-[#4CAF7D]"
                            : "text-[#A09FA8]"
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                  {idx < 2 && (
                    <div
                      aria-hidden="true"
                      className={`flex-1 h-[2px] mt-4 mx-2 sm:mx-4 rounded-full transition-colors ${
                        lineActive ? "bg-[#E8A03A]" : "bg-[#262626]"
                      }`}
                    />
                  )}
                </React.Fragment>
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
                    <a
                      href="/login"
                      className="text-sm text-[#E8A03A] hover:underline"
                    >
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
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/[^0-9+\-\s()]/g, ""))
                  }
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

                <Input
                  label="Recipient name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <Input
                  label="Street address"
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                />
                <Input
                  label="Apartment or landmark (optional)"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                />
                <Input
                  label="City"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />

                <GeoAddressFields
                  country={country}
                  countryCode={countryCode}
                  stateValue={state}
                  stateCode={stateCode}
                  postalCode={pincode}
                  countryError={
                    quoteError && quoteError.toLowerCase().includes("ship")
                      ? quoteError
                      : undefined
                  }
                  onCountryChange={(countryName, iso2, phonePrefix) => {
                    setCountry(countryName);
                    setCountryCode(iso2);
                    if (!phone.trim() && phonePrefix) {
                      setPhone(`${phonePrefix} `);
                    }
                  }}
                  onStateChange={(nameVal, codeVal) => {
                    setState(nameVal);
                    setStateCode(codeVal);
                  }}
                  onPostalCodeChange={setPincode}
                />

                <div className="space-y-3 pt-4 border-t border-[#262626]">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[#A09FA8]">
                      Delivery method
                    </span>
                    {quoteHasShipping &&
                      (serverQuote?.estimated_weeks_min || serverQuote?.estimated_days_min) &&
                      (serverQuote?.estimated_weeks_max || serverQuote?.estimated_days_max) &&
                      !quoteError && (
                        <span className="text-xs font-mono text-[#A09FA8]">
                          Est.{" "}
                          {serverQuote.estimated_weeks_min ??
                            Math.max(1, Math.ceil((serverQuote.estimated_days_min || 7) / 7))}
                          -
                          {serverQuote.estimated_weeks_max ??
                            Math.max(1, Math.ceil((serverQuote.estimated_days_max || 14) / 7))}{" "}
                          weeks
                        </span>
                      )}
                  </div>

                  {!hasCountrySelected ? (
                    <div className="p-3.5 rounded-[6px] bg-[#181818] border border-[#262626] text-sm text-[#A09FA8]">
                      Shipping calculated after you choose a country.
                    </div>
                  ) : quoteError ? (
                    <div className="p-3.5 rounded-[6px] bg-[#181818] border border-[#E5605A] text-sm text-[#E5605A]">
                      {quoteError}
                    </div>
                  ) : quoteLoading && !quoteHasShipping ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="h-[78px] rounded-[6px] bg-[#181818] border border-[#262626] animate-pulse" />
                      <div className="h-[78px] rounded-[6px] bg-[#181818] border border-[#262626] animate-pulse" />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(serverQuote?.shipping_options || []).map((opt) => (
                        <button
                          key={opt.method}
                          type="button"
                          onClick={() => setShippingMethod(opt.method)}
                          className={`p-4 rounded-[6px] border text-left cursor-pointer ${
                            shippingMethod === opt.method
                              ? "bg-[#181818] border-[#E8A03A]"
                              : "bg-[#0A0A0A] border-[#262626]"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-semibold text-[#F4F2EE]">
                              {opt.label}
                            </span>
                            <span
                              className="font-mono tabular-nums text-sm font-semibold text-[#E8A03A]"
                              title={money.rateTitle}
                            >
                              {opt.rate_usd === 0
                                ? "Free"
                                : money.format(opt.rate_usd)}
                            </span>
                          </div>
                          {(serverQuote?.estimated_weeks_min || serverQuote?.estimated_days_min) &&
                            (serverQuote?.estimated_weeks_max || serverQuote?.estimated_days_max) && (
                              <span className="text-xs text-[#A09FA8]">
                                {serverQuote.estimated_weeks_min ??
                                  Math.max(1, Math.ceil((serverQuote.estimated_days_min || 7) / 7))}
                                -
                                {serverQuote.estimated_weeks_max ??
                                  Math.max(1, Math.ceil((serverQuote.estimated_days_max || 14) / 7))}{" "}
                                weeks
                              </span>
                            )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setStep(1)}
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={
                      !hasCountrySelected ||
                      Boolean(quoteError) ||
                      quoteLoading ||
                      !quoteHasShipping
                    }
                  >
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
                    onClick={() =>
                      onlinePaymentEnabled && setPaymentMethod("razorpay")
                    }
                    className={`p-5 rounded-[6px] border flex items-start gap-4 ${
                      !onlinePaymentEnabled
                        ? "bg-[#0A0A0A] border-[#262626] opacity-50 cursor-not-allowed"
                        : paymentMethod === "razorpay"
                          ? "bg-[#181818] border-[#E8A03A] cursor-pointer"
                          : "bg-[#0A0A0A] border-[#262626] cursor-pointer"
                    }`}
                  >
                    <div className="flex-1">
                      <span className="font-semibold text-base text-[#F4F2EE]">
                        Online payment (Razorpay)
                      </span>
                      <p className="text-sm text-[#A09FA8] mt-1">
                        {onlinePaymentEnabled
                          ? "Pay using cards, UPI, or net banking."
                          : "Online payment is disabled. Choose Cash on Delivery below."}
                      </p>
                    </div>
                  </div>

                  {codAvailable && (
                    <div
                      onClick={() => setPaymentMethod("cod")}
                      className={`p-5 rounded-[6px] border cursor-pointer flex items-start gap-4 ${
                        paymentMethod === "cod"
                          ? "bg-[#181818] border-[#E8A03A]"
                          : "bg-[#0A0A0A] border-[#262626]"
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
                  {!codAvailable && (
                    <div className="p-3.5 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#A09FA8]">
                      Cash on delivery is not available for the selected
                      destination.
                    </div>
                  )}
                </div>

                {!user && (
                  <CaptchaField
                    captchaId={captchaId}
                    captchaCode={captchaCode}
                    onCaptchaIdChange={setCaptchaId}
                    onCaptchaCodeChange={setCaptchaCode}
                    onCaptchaTokenChange={setCaptchaToken}
                    resetKey={captchaResetKey}
                    idPrefix="guest-checkout"
                  />
                )}

                <div className="p-4 rounded-[6px] bg-[#181818] border border-[#262626] text-sm text-[#A09FA8]">
                  Payment credentials are encrypted and never stored on this
                  server.
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setStep(2)}
                  >
                    Back
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="lg"
                    disabled={
                      Boolean(quoteError) ||
                      !quoteHasShipping ||
                      (!codAvailable && !onlinePaymentEnabled)
                    }
                    isLoading={isProcessing}
                    onClick={handleFinalPayment}
                  >
                    {paymentMethod === "cod"
                      ? `Place COD order ${money.format(grandTotal, grandTotalInr)}`
                      : hasGatewayConvertedAmount
                        ? money.currency === effectiveGatewayCurrency
                          ? `Pay ${formatConvertedAmount(gatewayTotal, effectiveGatewayCurrency)}`
                          : `Pay ${formatConvertedAmount(gatewayTotal, effectiveGatewayCurrency)} (${money.format(grandTotal, grandTotalInr)})`
                        : `Pay ${formatUsd(grandTotal)} USD`}
                  </Button>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-[#121212] border border-[#262626] rounded-[10px] p-6 sm:p-8 space-y-6 sticky top-24">
            <h3 className="text-base font-semibold text-[#F4F2EE]">
              Order summary ({items.length})
            </h3>

            {quoteError && (
              <div className="p-3.5 rounded-[6px] bg-[#181818] border border-[#E5605A] text-sm text-[#E5605A] space-y-1.5">
                <p>{quoteError}</p>
                <a
                  href="/cart"
                  className="underline text-sm text-[#E8A03A] inline-block"
                >
                  Review cart and scale selections
                </a>
              </div>
            )}

            <div className="max-h-60 overflow-y-auto space-y-3 pr-1">
              {items.map((it) => (
                <div
                  key={`${it.product_id}-${it.variation_id || it.scale || "base"}`}
                  className="flex items-center gap-3"
                >
                  <div className="w-12 h-14 bg-[#181818] rounded-[6px] overflow-hidden shrink-0 border border-[#262626] flex items-center justify-center">
                    <img
                      src={it.image}
                      alt={it.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h5 className="text-sm font-medium text-[#F4F2EE] truncate">
                      {it.name}
                    </h5>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-[#A09FA8]">
                      <span>Qty: {it.qty}</span>
                      {it.scale && it.has_scales !== false && it.scale !== "Standard" && (
                        <span className="font-mono text-[#E8A03A]">
                          Scale: {it.scale}
                        </span>
                      )}
                      {it.version && (
                        <span className="font-mono text-[#A09FA8]">
                          · {it.version}
                        </span>
                      )}
                    </div>
                  </div>
                  <span
                    className="font-mono tabular-nums text-xs font-bold text-[#E8A03A]"
                    title={money.rateTitle}
                  >
                    {money.format(
                      it.price * it.qty,
                      it.price_inr != null ? Number(it.price_inr) * it.qty : null,
                    )}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-[#2A2A34] pt-4 space-y-2 text-xs text-[#8A8794]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span
                  className="font-mono tabular-nums font-bold text-[#F4F2EE]"
                  title={money.rateTitle}
                >
                  {money.format(currentSubtotal, currentSubtotalInr)}
                </span>
              </div>
              {currentDiscount > 0 && (
                <div className="flex justify-between text-[#4CAF7D]">
                  <span>Discount</span>
                  <span className="font-mono tabular-nums font-bold">
                    -{money.format(currentDiscount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <span>
                  Shipping{quoteHasShipping ? ` (${shippingMethod})` : ""}
                </span>
                <span
                  className="font-mono tabular-nums font-bold text-[#F4F2EE] text-right"
                  title={money.rateTitle}
                >
                  {quoteError
                    ? "Unavailable"
                    : !hasCountrySelected
                      ? "Shipping calculated after you choose a country"
                      : shippingCharge === null
                        ? "Calculating..."
                        : shippingCharge === 0
                          ? "FREE"
                          : money.format(shippingCharge)}
                </span>
              </div>
              {quoteHasShipping && codCharge > 0 && (
                <div className="flex justify-between text-[#E8A03A]">
                  <span>COD Handling</span>
                  <span className="font-mono tabular-nums font-bold">
                    {money.format(codCharge)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-base font-semibold text-[#F4F2EE] pt-3 border-t border-[#2A2A34]">
                <span>Grand Total</span>
                <span
                  className="font-mono tabular-nums text-xl font-bold text-[#E8A03A]"
                  title={money.rateTitle}
                >
                  {quoteError ? "—" : money.format(grandTotal, grandTotalInr)}
                </span>
              </div>
              {!quoteError && (
                <div className="space-y-1 pt-1 text-xs text-[#A09FA8]">
                  {paymentMethod === "razorpay" ? (
                    effectiveGatewayCurrency === "USD" ? (
                      money.currency !== "USD" && (
                        <p>
                          Charged as {formatUsd(grandTotal)} USD; approximate
                          local price {money.format(grandTotal, grandTotalInr)}.
                        </p>
                      )
                    ) : hasGatewayConvertedAmount ? (
                      <p>
                        Charged via Razorpay in {effectiveGatewayCurrency}:{" "}
                        {formatConvertedAmount(
                          gatewayTotal,
                          effectiveGatewayCurrency,
                        )}{" "}
                        (catalog base {formatUsd(grandTotal)} USD
                        {gatewayRate > 0
                          ? ` at FX ${formatFxRate(gatewayRate)}`
                          : ""}
                        ).
                      </p>
                    ) : (
                      <p>
                        Online payment is charged in {effectiveGatewayCurrency}{" "}
                        (catalog base {formatUsd(grandTotal)} USD).
                      </p>
                    )
                  ) : (
                    money.currency !== "USD" && (
                      <p>
                        Charged as {formatUsd(grandTotal)} USD; approximate
                        local price {money.format(grandTotal, grandTotalInr)}.
                      </p>
                    )
                  )}
                  {quoteHasShipping && paymentMethod === "cod" && (
                    <div className="p-2.5 rounded-[6px] bg-[#181818] border border-[#262626] space-y-0.5 text-[#F4F2EE]">
                      <p className="font-mono">
                        Order total {formatUsdNumber(grandTotal)} USD
                      </p>
                      <p className="font-mono text-[#E8A03A]">
                        Cash to pay on delivery:{" "}
                        {money.currency !== "USD"
                          ? `${formatConvertedAmount(displayCollectibleTotal, money.currency)} (rate ${formatFxRate(money.rate)}, fixed at order time)`
                          : `${formatUsdNumber(grandTotal)} USD`}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </CheckoutLayout>
  );
};
