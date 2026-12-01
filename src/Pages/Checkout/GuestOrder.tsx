import React, { useEffect, useState } from 'react'
import { CheckoutLayout } from '@/Layouts/CheckoutLayout'
import { Badge } from '@/Components/Badge'
import { storefrontApi } from '@/services/api'
import { Order } from '@/types'
import { ArrowLeft, Truck, ExternalLink, AlertTriangle } from 'lucide-react'

export const GuestOrder: React.FC = () => {
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    const segments = window.location.pathname.split('/orders/guest/')[1]
    const orderNumber = segments ? decodeURIComponent(segments.split('/')[0]) : ''
    const search = window.location.search

    if (!orderNumber || !search) {
      setLoading(false)
      setErrorMsg('This guest order link is missing its signed verification parameters.')
      return
    }

    storefrontApi
      .getGuestOrder(orderNumber, search)
      .then((res) => {
        if (res.success && res.order) {
          setOrder(res.order)
        } else {
          setErrorMsg('Order not found.')
        }
      })
      .catch((err) => {
        setErrorMsg(
          err?.response?.status === 403
            ? 'This signed order link has expired or is invalid.'
            : err?.response?.data?.message || 'Unable to load order details.'
        )
      })
      .finally(() => setLoading(false))
  }, [])

  const formatStepDate = (iso?: string | null) => {
    if (!iso) return null
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return null
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  return (
    <CheckoutLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <a
          href="/shop"
          className="inline-flex items-center gap-2 text-xs uppercase font-semibold tracking-wider text-[#8A8794] hover:text-[#E8A03A] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Shop
        </a>

        {loading ? (
          <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-10 text-center text-sm font-mono text-[#8A8794]">
            Loading signed order details...
          </div>
        ) : !order ? (
          <div className="bg-[#16161C] border border-[#C94040]/40 rounded-2xl p-10 text-center space-y-4">
            <AlertTriangle className="w-8 h-8 text-[#FF7A7A] mx-auto" />
            <p className="text-sm text-[#FF7A7A]">{errorMsg || 'Order not found.'}</p>
            <a href="/login" className="inline-block text-xs font-mono text-[#E8A03A] underline">
              Sign in to view your account orders →
            </a>
          </div>
        ) : (
          <>
            <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="font-mono text-2xl sm:text-3xl font-bold text-[#E8A03A]">
                    {order.order_number}
                  </h1>
                  <Badge variant="status" status={order.status} />
                </div>
                <p className="text-xs text-[#8A8794]">
                  Placed on {formatStepDate(order.created_at) || order.created_at} · Payment:{' '}
                  {order.payment_method.toUpperCase()} ({order.payment_status})
                </p>
              </div>
            </div>

            {(() => {
              const historyDate = (status: string) => {
                const match = order.status_histories?.find((h) => h.to_status === status)
                return formatStepDate(match?.created_at)
              }
              const placedDate = formatStepDate(order.created_at) || historyDate('pending') || '—'
              const confirmedDate = formatStepDate(order.confirmed_at) || historyDate('confirmed')
              const shippedDate = formatStepDate(order.shipped_at) || historyDate('shipped')
              const deliveredDate = formatStepDate(order.delivered_at) || historyDate('delivered')
              const cancelledDate = formatStepDate(order.cancelled_at) || historyDate('cancelled')

              const isConfirmedDone =
                ['confirmed', 'processing', 'shipped', 'delivered'].includes(order.status) ||
                Boolean(confirmedDate)
              const isShippedDone = ['shipped', 'delivered'].includes(order.status) || Boolean(shippedDate)
              const isDeliveredDone = order.status === 'delivered' || Boolean(deliveredDate)
              const isCancelled = order.status === 'cancelled'

              const steps = isCancelled
                ? [
                    { step: '1', title: 'Placed', date: placedDate, done: true },
                    { step: '2', title: 'Cancelled', date: cancelledDate || 'Cancelled', done: true },
                  ]
                : [
                    { step: '1', title: 'Placed', date: placedDate, done: true },
                    {
                      step: '2',
                      title: 'Confirmed',
                      date: confirmedDate || (isConfirmedDone ? placedDate : 'Pending'),
                      done: isConfirmedDone,
                    },
                    { step: '3', title: 'Shipped', date: shippedDate || 'Awaiting dispatch', done: isShippedDone },
                    { step: '4', title: 'Delivered', date: deliveredDate || 'In progress', done: isDeliveredDone },
                  ]

              return (
                <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sm:p-8 space-y-4">
                  <h3 className="label-upper text-[#E8A03A]">ORDER TIMELINE</h3>
                  <div className={`grid grid-cols-1 ${steps.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-4'} gap-4`}>
                    {steps.map((t) => (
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

                  {order.tracking_number && (
                    <div className="mt-4 p-4 rounded-xl bg-[#12121A] border border-[#2A2A34] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <Truck className="w-6 h-6 text-[#E8A03A]" />
                        <div>
                          <span className="text-xs font-semibold text-[#F4F2EE] block">
                            {order.shipping_carrier || 'Express Carrier'}
                          </span>
                          <span className="font-mono text-xs text-[#8A8794]">
                            Tracking: {order.tracking_number}
                          </span>
                        </div>
                      </div>
                      {order.tracking_url && (
                        <a
                          href={order.tracking_url}
                          target="_blank"
                          rel="noopener"
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E8A03A] text-[#0E0E12] text-xs font-semibold uppercase rounded-lg"
                        >
                          Track Package <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )
            })()}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8 bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sm:p-8 space-y-4">
                <h3 className="label-upper text-[#E8A03A]">ORDERED FIGURES</h3>
                <div className="space-y-3">
                  {order.items?.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#12121A] border border-[#2A2A34]"
                    >
                      <div className="flex items-center gap-3">
                        {item.product_image && (
                          <div className="w-14 h-16 bg-[#16161C] rounded-lg overflow-hidden shrink-0 border border-[#2A2A34] p-1 flex items-center justify-center">
                            <img src={item.product_image} alt={item.product_name} className="w-full h-full object-contain" />
                          </div>
                        )}
                        <div>
                          <h4 className="text-sm font-semibold text-[#F4F2EE]">{item.product_name}</h4>
                          <span className="text-[11px] text-[#8A8794]">
                            {item.product_series} · Qty: {item.qty} × ${Number(item.price).toFixed(2)}
                          </span>
                        </div>
                      </div>
                      <span className="font-mono text-sm font-bold text-[#E8A03A]">
                        ${Number(item.subtotal).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#2A2A34] pt-4 space-y-2 text-xs text-[#8A8794]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-mono font-bold text-[#F4F2EE]">${Number(order.subtotal).toFixed(2)}</span>
                  </div>
                  {Number(order.discount_amount) > 0 && (
                    <div className="flex justify-between text-[#4CAF7D]">
                      <span>Discount</span>
                      <span className="font-mono font-bold">-${Number(order.discount_amount).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span className="font-mono font-bold text-[#F4F2EE]">
                      {Number(order.shipping_charge) === 0 ? 'FREE' : `$${Number(order.shipping_charge).toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-semibold text-[#F4F2EE] pt-3 border-t border-[#2A2A34]">
                    <span>Total</span>
                    <span className="font-mono text-xl font-bold text-[#E8A03A]">
                      ${Number(order.total).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sm:p-8 space-y-4">
                <h3 className="label-upper text-[#E8A03A]">SHIPPING DESTINATION</h3>
                <div className="space-y-2 text-xs text-[#8A8794]">
                  <p className="font-semibold text-[#F4F2EE] text-sm">{order.shipping_name}</p>
                  <p>{order.shipping_address_line1}</p>
                  {order.shipping_address_line2 && <p>{order.shipping_address_line2}</p>}
                  <p>
                    {order.shipping_city}, {order.shipping_state} {order.shipping_pincode}
                  </p>
                  <p>{order.shipping_country}</p>
                  <p className="pt-2 text-[11px] font-mono text-[#5C5A66]">Phone: {order.shipping_phone}</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </CheckoutLayout>
  )
}
