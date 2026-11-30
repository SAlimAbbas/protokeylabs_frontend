import React, { useState } from 'react'
import { AccountLayout } from '@/Layouts/AccountLayout'
import { Badge } from '@/Components/Badge'
import { Button } from '@/Components/Button'
import { Modal } from '@/Components/Modal'
import { useUIStore } from '@/stores/ui'
import { Order, User } from '@/types'
import {
  ArrowLeft,
  Truck,
  Download,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Clock,
  AlertTriangle,
} from 'lucide-react'

export interface OrderShowProps {
  order?: Order;
  user?: User | null;
}

export const OrderShow: React.FC<OrderShowProps> = ({
  order,
  user = null,
}) => {
  const safeUser: User = user || { id: 1, name: 'Collector', email: 'collector@example.com' };
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [isCancelled, setIsCancelled] = useState(order?.status === 'cancelled');
  const { addToast } = useUIStore();

  const currentOrder: Order = order || {
    id: 1,
    order_number: 'PKL-20250810-0042',
    status: isCancelled ? 'cancelled' : 'shipped',
    payment_status: 'paid',
    payment_method: 'razorpay',
    subtotal: 89.99,
    discount_amount: 0,
    shipping_charge: 0,
    tax_amount: 0,
    total: 89.99,
    shipping_name: safeUser.name,
    shipping_phone: '+91 98765 43210',
    shipping_address_line1: '123 Collectors Ave',
    shipping_city: 'Kanpur',
    shipping_state: 'UP',
    shipping_pincode: '208001',
    shipping_country: 'India',
    shipping_method: 'standard',
    tracking_number: 'TRACK-IND-9948271',
    tracking_url: 'https://carrier.example.com/track/TRACK-IND-9948271',
    shipping_carrier: 'Global Air Cargo',
    created_at: '2025-08-10',
    items: [
      {
        id: 1,
        order_id: 1,
        product_name: 'Tanjiro Kamado — Hinokami Kagura',
        product_sku: 'DS-TAN-01',
        product_image:
          'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80',
        product_series: 'Demon Slayer',
        price: 89.99,
        qty: 1,
        subtotal: 89.99,
      },
    ],
    status_histories: [
      { id: 1, order_id: 1, to_status: 'pending', note: 'Order placed by customer', created_at: '2025-08-10 10:30 AM' },
      { id: 2, order_id: 1, to_status: 'confirmed', note: 'Payment verified via Razorpay', created_at: '2025-08-10 10:32 AM' },
      { id: 3, order_id: 1, to_status: 'shipped', note: 'Dispatched via Global Air Cargo', created_at: '2025-08-12 02:15 PM' },
    ],
  };

  const handleConfirmCancel = () => {
    setIsCancelled(true);
    setCancelModalOpen(false);
    addToast({
      type: 'info',
      title: 'Order Cancelled',
      message: `Order #${currentOrder.order_number} has been cancelled. Refunds process within 24 hours.`,
    });
  };

  const isCancellable = ['pending', 'confirmed'].includes(currentOrder.status) && !isCancelled;

  return (
    <AccountLayout user={safeUser} currentTab="orders">
      <div className="space-y-8">
        {/* Back Link */}
        <a
          href="/account/orders"
          className="inline-flex items-center gap-2 text-xs uppercase font-semibold tracking-wider text-[#8A8794] hover:text-[#E8A03A] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My Orders
        </a>

        {/* Order Header Card */}
        <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="font-mono text-2xl sm:text-3xl font-bold text-[#E8A03A]">
                {currentOrder.order_number}
              </h1>
              <Badge variant="status" status={currentOrder.status} />
            </div>
            <p className="text-xs text-[#8A8794]">
              Placed on {currentOrder.created_at} · Payment method:{' '}
              {currentOrder.payment_method.toUpperCase()} ({currentOrder.payment_status})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Download Invoice PDF */}
            <a
              href={`/account/orders/${currentOrder.order_number}/invoice`}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 rounded-xl bg-[#1E1E28] hover:bg-[#2A2A34] text-xs uppercase tracking-wider font-semibold text-[#F4F2EE] border border-[#2A2A34] flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#E8A03A]" /> Download Invoice
            </a>

            {/* Cancel Button if applicable */}
            {isCancellable && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setCancelModalOpen(true)}
              >
                Cancel Order
              </Button>
            )}
          </div>
        </div>

        {/* Timeline Strip */}
        <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sm:p-8 space-y-4">
          <h3 className="label-upper text-[#E8A03A]">DELIVERY TIMELINE</h3>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {[
              { step: '1', title: 'Placed', date: 'Aug 10', done: true },
              { step: '2', title: 'Confirmed', date: 'Aug 10', done: true },
              { step: '3', title: 'Shipped', date: 'Aug 12', done: currentOrder.status === 'shipped' || currentOrder.status === 'delivered' },
              { step: '4', title: 'Delivered', date: 'Est. Aug 18', done: currentOrder.status === 'delivered' },
            ].map((t) => (
              <div
                key={t.step}
                className={`p-4 rounded-xl border flex items-center gap-3 ${
                  t.done
                    ? 'bg-[#12121A] border-[#E8A03A]/40 text-[#F4F2EE]'
                    : 'bg-[#12121A]/50 border-[#2A2A34] text-[#5C5A66]'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full text-xs font-bold font-mono flex items-center justify-center ${
                    t.done ? 'bg-[#E8A03A] text-[#0E0E12]' : 'bg-[#2A2A34] text-[#8A8794]'
                  }`}
                >
                  {t.done ? '✓' : t.step}
                </div>
                <div>
                  <h4 className="text-xs font-semibold uppercase">{t.title}</h4>
                  <span className="text-[10px] text-[#8A8794] block">{t.date}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Tracking Carrier Card */}
          {currentOrder.tracking_number && (
            <div className="mt-4 p-4 rounded-xl bg-[#12121A] border border-[#2A2A34] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Truck className="w-6 h-6 text-[#E8A03A]" />
                <div>
                  <span className="text-xs font-semibold text-[#F4F2EE] block">
                    {currentOrder.shipping_carrier || 'Global Express'}
                  </span>
                  <span className="font-mono text-xs text-[#8A8794]">
                    Tracking: {currentOrder.tracking_number}
                  </span>
                </div>
              </div>

              <a
                href={currentOrder.tracking_url || '#'}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E8A03A] text-[#0E0E12] text-xs font-semibold uppercase tracking-wider rounded-lg shadow-md hover:bg-[#C4821E] transition-colors cursor-pointer"
              >
                Track Package <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>

        {/* 2-Column: Items Table & Shipping Address */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Order Items (8 cols) */}
          <div className="lg:col-span-8 bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sm:p-8 space-y-4">
            <h3 className="label-upper text-[#E8A03A]">ORDERED FIGURES</h3>

            <div className="space-y-3">
              {currentOrder.items?.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#12121A] border border-[#2A2A34]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-16 bg-[#16161C] rounded-lg overflow-hidden shrink-0 border border-[#2A2A34] p-1 flex items-center justify-center">
                      <img src={item.product_image} alt={item.product_name} className="w-full h-full object-contain" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-[#F4F2EE]">{item.product_name}</h4>
                      <span className="text-[11px] text-[#8A8794]">
                        {item.product_series} · Qty: {item.qty} × ${Number(item.price).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <span className="font-mono text-sm font-bold text-[#E8A03A]">
                    ${(item.price * item.qty).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Financial Summary */}
            <div className="border-t border-[#2A2A34] pt-4 space-y-2 text-xs text-[#8A8794]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono font-bold text-[#F4F2EE]">
                  ${Number(currentOrder.subtotal).toFixed(2)}
                </span>
              </div>
              {currentOrder.discount_amount > 0 && (
                <div className="flex justify-between text-[#4CAF7D]">
                  <span>Discount</span>
                  <span className="font-mono font-bold">
                    -${Number(currentOrder.discount_amount).toFixed(2)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-mono font-bold text-[#F4F2EE]">
                  {currentOrder.shipping_charge === 0
                    ? 'FREE'
                    : `$${Number(currentOrder.shipping_charge).toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#F4F2EE] pt-3 border-t border-[#2A2A34]">
                <span>Total</span>
                <span className="font-mono text-xl font-bold text-[#E8A03A]">
                  ${Number(currentOrder.total).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Shipping Details (4 cols) */}
          <div className="lg:col-span-4 bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sm:p-8 space-y-4">
            <h3 className="label-upper text-[#E8A03A]">SHIPPING DESTINATION</h3>
            <div className="space-y-2 text-xs text-[#8A8794]">
              <p className="font-semibold text-[#F4F2EE] text-sm">{currentOrder.shipping_name}</p>
              <p>{currentOrder.shipping_address_line1}</p>
              {currentOrder.shipping_address_line2 && <p>{currentOrder.shipping_address_line2}</p>}
              <p>
                {currentOrder.shipping_city}, {currentOrder.shipping_state}{' '}
                {currentOrder.shipping_pincode}
              </p>
              <p>{currentOrder.shipping_country}</p>
              <p className="pt-2 text-[11px] font-mono text-[#5C5A66]">
                Phone: {currentOrder.shipping_phone}
              </p>
            </div>
          </div>
        </div>

        {/* Cancel Confirmation Modal */}
        <Modal
          isOpen={cancelModalOpen}
          onClose={() => setCancelModalOpen(false)}
          title="CANCEL ORDER?"
          description="Are you sure you wish to cancel this order? Cancellations are processed within 24 hours and funds are refunded to original payment method."
        >
          <div className="flex items-center justify-end gap-3 pt-4">
            <Button variant="ghost" onClick={() => setCancelModalOpen(false)}>
              Keep Order
            </Button>
            <Button variant="destructive" onClick={handleConfirmCancel}>
              Confirm Cancellation
            </Button>
          </div>
        </Modal>
      </div>
    </AccountLayout>
  );
};
