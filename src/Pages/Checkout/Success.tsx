import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckoutLayout } from '@/Layouts/CheckoutLayout'
import { Button } from '@/components/Button'
import { useAuthStore } from '@/stores/auth'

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
  const navigate = useNavigate();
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
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 text-center space-y-6">
        <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-8 sm:p-10 space-y-6">
          <h1 className="font-display text-4xl sm:text-5xl text-[#4CAF7D] uppercase tracking-wide">
            Order confirmed
          </h1>

          <p className="text-base text-[#A09FA8] max-w-md mx-auto leading-relaxed">
            {resolvedEmail ? (
              <>
                Your order is confirmed. A confirmation receipt has been sent to{' '}
                <span className="text-[#F4F2EE] font-medium">{resolvedEmail}</span>.
              </>
            ) : (
              'Your order is confirmed and entering production.'
            )}
          </p>

          {resolvedOrderNumber && (
            <div className="inline-flex items-center gap-2 bg-[#181818] border border-[#262626] px-4 py-2 rounded-[6px] font-mono text-sm text-[#E8A03A]">
              <span>Order reference:</span>
              <span className="font-bold">{resolvedOrderNumber}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-left pt-4 border-t border-[#262626]">
            {[
              { step: '1', title: 'Confirmed', desc: 'Order recorded', active: true },
              { step: '2', title: 'Preparing', desc: 'Inspection & packing', active: false },
              { step: '3', title: 'Shipped', desc: 'Courier dispatch', active: false },
              { step: '4', title: 'Delivered', desc: 'Package received', active: false },
            ].map((t) => (
              <div
                key={t.step}
                className={`p-3 rounded-[6px] border ${
                  t.active ? 'bg-[#181818] border-[#E8A03A]' : 'bg-[#0A0A0A] border-[#262626]'
                }`}
              >
                <div className="text-xs font-mono text-[#E8A03A]">Step {t.step}</div>
                <div className="text-sm font-semibold text-[#F4F2EE] mt-0.5">{t.title}</div>
                <div className="text-xs text-[#A09FA8] mt-0.5">{t.desc}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button variant="primary" size="lg" onClick={() => navigate(statusTarget)}>
              View order status
            </Button>
            <Button variant="ghost" size="lg" onClick={() => navigate('/shop')}>
              Continue shopping
            </Button>
          </div>
        </div>
      </div>
    </CheckoutLayout>
  );
};
