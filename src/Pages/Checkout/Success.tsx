import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { CheckoutLayout } from '@/Layouts/CheckoutLayout'
import { Button } from '@/Components/Button'
import { useAuthStore } from '@/stores/auth'
import { CheckCircle2, Package, Home } from 'lucide-react'

export interface CheckoutSuccessProps {
  orderNumber?: string;
  customerEmail?: string;
}

interface StoredLastOrder {
  order_number?: string;
  email?: string;
  guest_order_url?: string;
}

export const CheckoutSuccess: React.FC<CheckoutSuccessProps> = ({
  orderNumber: propOrderNumber,
  customerEmail: propCustomerEmail,
}) => {
  const { user } = useAuthStore();
  const [resolvedOrderNumber, setResolvedOrderNumber] = useState<string>(propOrderNumber || '');
  const [resolvedEmail, setResolvedEmail] = useState<string>(propCustomerEmail || '');
  const [guestOrderUrl, setGuestOrderUrl] = useState<string>('');

  useEffect(() => {
    const queryOrder = new URLSearchParams(window.location.search).get('order') || '';
    let stored: StoredLastOrder | null = null;
    try {
      const raw = sessionStorage.getItem('last_order');
      if (raw) stored = JSON.parse(raw);
    } catch {
      stored = null;
    }

    const finalOrder = propOrderNumber || queryOrder || stored?.order_number || '';
    const matchesStored = !queryOrder || !stored?.order_number || stored.order_number === queryOrder;
    const finalEmail =
      propCustomerEmail || (matchesStored ? stored?.email : '') || user?.email || '';

    setResolvedOrderNumber(finalOrder);
    setResolvedEmail(finalEmail);
    if (matchesStored && stored?.guest_order_url) {
      setGuestOrderUrl(stored.guest_order_url);
    }

    // Confetti burst on confirmation
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#E8A03A', '#FFC773', '#FFFFFF', '#4CAF7D'],
      });
    } catch {
      // ignore
    }
  }, [propOrderNumber, propCustomerEmail, user?.email]);

  const getGuestFrontendPath = () => {
    if (!guestOrderUrl || !resolvedOrderNumber) return '/account/orders';
    try {
      const parsed = new URL(guestOrderUrl, window.location.origin);
      return `/orders/guest/${encodeURIComponent(resolvedOrderNumber)}${parsed.search}`;
    } catch {
      return '/account/orders';
    }
  };

  const statusTarget = resolvedOrderNumber
    ? user
      ? `/account/orders/${encodeURIComponent(resolvedOrderNumber)}`
      : guestOrderUrl
        ? getGuestFrontendPath()
        : '/account/orders'
    : '/account/orders';

  return (
    <CheckoutLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-20 text-center">
        {/* Animated Checkmark */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', damping: 15, stiffness: 200 }}
          className="w-20 h-20 rounded-full bg-[#E8A03A]/20 border-2 border-[#E8A03A] flex items-center justify-center mx-auto text-[#E8A03A] shadow-[0_0_30px_rgba(232,160,58,0.4)] mb-6"
        >
          <CheckCircle2 className="w-12 h-12" />
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="font-display text-4xl sm:text-6xl text-[#F4F2EE] uppercase tracking-wider mb-2"
        >
          ORDER CONFIRMED!
        </motion.h1>

        <p className="text-sm text-[#8A8794] max-w-md mx-auto mb-6 leading-relaxed">
          {resolvedEmail ? (
            <>
              Your figures are entering preparation at our studio. A confirmation receipt has been sent to{' '}
              <span className="text-[#F4F2EE] font-semibold">{resolvedEmail}</span>.
            </>
          ) : (
            'Your figures are entering preparation at our studio.'
          )}
        </p>

        {/* Order Number Badge */}
        {resolvedOrderNumber && (
          <div className="inline-flex items-center gap-2 bg-[#16161C] border border-[#2A2A34] px-5 py-2.5 rounded-full font-mono text-sm text-[#E8A03A] mb-12 shadow-md">
            <span>Order Ref:</span>
            <span className="font-bold tracking-wider">{resolvedOrderNumber}</span>
          </div>
        )}

        {/* Timeline "What's Next" */}
        <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sm:p-8 mb-10 text-left">
          <h3 className="label-upper text-[#E8A03A] mb-6">WHAT HAPPENS NEXT</h3>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 relative">
            {[
              { step: '1', title: 'Confirmed', desc: 'Order placed & verified', active: true },
              { step: '2', title: 'Preparing', desc: 'Inspection & protective foam packaging', active: false },
              { step: '3', title: 'Shipped', desc: 'Handed to global air carrier', active: false },
              { step: '4', title: 'Delivered', desc: 'Safely on your display shelf', active: false },
            ].map((t) => (
              <div key={t.step} className="flex flex-col gap-2 p-3 rounded-xl bg-[#12121A] border border-[#2A2A34]">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-6 h-6 rounded-full font-mono text-xs font-bold flex items-center justify-center ${
                      t.active
                        ? 'bg-[#E8A03A] text-[#0E0E12]'
                        : 'bg-[#1E1E28] text-[#8A8794]'
                    }`}
                  >
                    {t.step}
                  </div>
                  <span
                    className={`text-xs font-semibold uppercase ${
                      t.active ? 'text-[#E8A03A]' : 'text-[#8A8794]'
                    }`}
                  >
                    {t.title}
                  </span>
                </div>
                <p className="text-[11px] text-[#5C5A66] leading-relaxed">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Action CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Button
            variant="primary"
            size="lg"
            onClick={() => (window.location.href = statusTarget)}
          >
            <Package className="w-5 h-5" /> View Order Status
          </Button>

          <Button
            variant="ghost"
            size="lg"
            onClick={() => (window.location.href = '/shop')}
          >
            <Home className="w-5 h-5" /> Continue Browsing
          </Button>
        </div>
      </div>
    </CheckoutLayout>
  );
};
