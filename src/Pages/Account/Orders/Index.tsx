import React, { useState } from 'react'
import { AccountLayout } from '@/Layouts/AccountLayout'
import { Badge } from '@/Components/Badge'
import { Button } from '@/Components/Button'
import { Package, ExternalLink, ArrowRight } from 'lucide-react'
import { Order, User } from '@/types'

export interface OrdersIndexProps {
  orders?: Order[];
  user: User;
}

export const OrdersIndex: React.FC<OrdersIndexProps> = ({
  orders = [],
  user = { id: 1, name: 'Collector Alim', email: 'collector@example.com' },
}) => {
  const [filter, setFilter] = useState<string>('all');

  const defaultOrders: Order[] = orders.length > 0 ? orders : [
    {
      id: 1,
      order_number: 'PKL-20250810-0042',
      status: 'shipped',
      payment_status: 'paid',
      payment_method: 'razorpay',
      subtotal: 89.99,
      discount_amount: 0,
      shipping_charge: 0,
      tax_amount: 0,
      total: 89.99,
      shipping_name: user.name,
      shipping_phone: '+91 98765 43210',
      shipping_address_line1: '123 Collectors Ave',
      shipping_city: 'Kanpur',
      shipping_state: 'UP',
      shipping_pincode: '208001',
      shipping_country: 'India',
      shipping_method: 'standard',
      tracking_number: 'TRACK-IND-9948271',
      tracking_url: 'https://carrier.example.com/track/TRACK-IND-9948271',
      shipping_carrier: 'Global Express Air',
      created_at: '2025-08-10',
      items: [
        {
          id: 1,
          order_id: 1,
          product_name: 'Tanjiro Kamado — Hinokami Kagura',
          product_image:
            'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80',
          product_series: 'Demon Slayer',
          price: 89.99,
          qty: 1,
          subtotal: 89.99,
        },
      ],
    },
    {
      id: 2,
      order_number: 'PKL-20250720-0019',
      status: 'delivered',
      payment_status: 'paid',
      payment_method: 'razorpay',
      subtotal: 79.99,
      discount_amount: 10,
      shipping_charge: 0,
      tax_amount: 0,
      total: 69.99,
      shipping_name: user.name,
      shipping_phone: '+91 98765 43210',
      shipping_address_line1: '123 Collectors Ave',
      shipping_city: 'Kanpur',
      shipping_state: 'UP',
      shipping_pincode: '208001',
      shipping_country: 'India',
      shipping_method: 'standard',
      created_at: '2025-07-20',
      items: [
        {
          id: 2,
          order_id: 2,
          product_name: 'Jett — Tailwind Operator',
          product_image:
            'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
          product_series: 'Valorant',
          price: 79.99,
          qty: 1,
          subtotal: 79.99,
        },
      ],
    },
  ];

  const filteredOrders =
    filter === 'all' ? defaultOrders : defaultOrders.filter((o) => o.status === filter);

  return (
    <AccountLayout user={user} currentTab="orders">
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-4xl text-[#F4F2EE] uppercase tracking-wider">
            MY ORDERS ({defaultOrders.length})
          </h1>
          <p className="text-xs text-[#8A8794]">
            Track delivery progress and review completed statue orders.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 border-b border-[#2A2A34] pb-3 overflow-x-auto scrollbar-none">
          {[
            { id: 'all', label: 'All Orders' },
            { id: 'pending', label: 'Pending' },
            { id: 'processing', label: 'Processing' },
            { id: 'shipped', label: 'Shipped' },
            { id: 'delivered', label: 'Delivered' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#E8A03A] text-[#0E0E12]'
                  : 'bg-[#16161C] border border-[#2A2A34] text-[#8A8794] hover:text-[#F4F2EE]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Orders List */}
        {filteredOrders.length > 0 ? (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const firstItem = order.items?.[0];
              const remainingCount = (order.items?.length || 1) - 1;

              return (
                <div
                  key={order.id}
                  className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 hover:border-[#E8A03A]/40 transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
                >
                  {/* Left: Thumbnail & Info */}
                  <div className="flex items-center gap-4">
                    {firstItem && (
                      <div className="w-16 h-20 bg-[#12121A] rounded-xl overflow-hidden shrink-0 border border-[#2A2A34] p-1 flex items-center justify-center">
                        <img
                          src={firstItem.product_image}
                          alt={firstItem.product_name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs font-bold text-[#E8A03A]">
                          {order.order_number}
                        </span>
                        <Badge variant="status" status={order.status} className="text-[10px]" />
                      </div>
                      <h4 className="font-semibold text-sm text-[#F4F2EE]">
                        {firstItem?.product_name}
                        {remainingCount > 0 && ` +${remainingCount} more`}
                      </h4>
                      <span className="text-xs text-[#8A8794] block mt-0.5">
                        Placed on {order.created_at} · Payment: {order.payment_status.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Right: Total & Action Button */}
                  <div className="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-[#2A2A34]">
                    <div className="text-right">
                      <span className="text-[10px] text-[#8A8794] uppercase tracking-wider block">
                        Total Amount
                      </span>
                      <span className="font-mono text-lg font-bold text-[#E8A03A]">
                        ${Number(order.total).toFixed(2)}
                      </span>
                    </div>

                    <a
                      href={`/account/orders/${order.order_number}`}
                      className="px-4 py-2.5 rounded-xl bg-[#1E1E28] hover:bg-[#E8A03A] hover:text-[#0E0E12] border border-[#2A2A34] text-xs font-semibold uppercase tracking-wider text-[#F4F2EE] transition-all flex items-center gap-1.5"
                    >
                      View Order <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-12 text-center space-y-4">
            <Package className="w-12 h-12 text-[#8A8794] mx-auto" />
            <h3 className="font-display text-2xl text-[#F4F2EE]">NO ORDERS FOUND</h3>
            <p className="text-xs text-[#8A8794]">You don't have any orders matching this filter.</p>
            <Button variant="primary" size="md" onClick={() => (window.location.href = '/shop')}>
              Explore Figures
            </Button>
          </div>
        )}
      </div>
    </AccountLayout>
  );
};
