import React, { useState, useEffect } from 'react'
import { adminApi } from '@/services/api'
import { AdminPagination, PaginationMeta } from '@/components/AdminPagination'
import { FALLBACK_IMAGE } from '@/lib/images'
import { formatConvertedAmount } from '@/lib/money'
import { CloseIcon } from '@/components/icons'
import { Skeleton } from '@/components/ui/skeleton'

interface OrderItemRow {
  id: number
  product_name: string
  product_image?: string
  product_sku?: string
  scale?: string
  version?: string | null
  qty?: number
  quantity?: number
  price?: number
  unit_price?: number
  subtotal?: number
  total?: number
}

interface AdminOrderRow {
  id: number
  order_number: string
  created_at: string
  shipping_name: string
  shipping_phone?: string
  shipping_address_line1?: string
  shipping_city?: string
  shipping_state?: string
  shipping_pincode?: string
  shipping_country?: string
  payment_method?: string
  payment_status?: string
  payment_data?: {
    needs_refund?: boolean
    refund_failure_reason?: string
  }
  total: number
  display_currency?: string
  fx_rate?: number
  display_total?: number
  status: string
  shipping_carrier?: string
  tracking_number?: string
  tracking_url?: string
  items?: OrderItemRow[]
}

export const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<AdminOrderRow[]>([])
  const [inrRate, setInrRate] = useState<number>(85)
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')

  const [selectedOrder, setSelectedOrder] = useState<AdminOrderRow | null>(null)
  const [newStatus, setNewStatus] = useState('')
  const [statusNote, setStatusNote] = useState('')
  const [carrier, setCarrier] = useState('DHL Express')
  const [trackingNumber, setTrackingNumber] = useState('')
  const [trackingUrl, setTrackingUrl] = useState('')
  const [updating, setUpdating] = useState(false)
  const [msg, setMsg] = useState('')
  const [errMsg, setErrMsg] = useState('')

  const loadOrders = async (targetPage = page) => {
    try {
      setLoading(true)
      const res = await adminApi.getOrders(targetPage)
      setOrders(res.orders || [])
      if (res.inr_rate && Number(res.inr_rate) > 0) setInrRate(Number(res.inr_rate))
      setPagination(res.pagination || null)
      setPage(targetPage)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrders(1)
  }, [])

  const openOrderModal = (order: AdminOrderRow) => {
    setSelectedOrder(order)
    setNewStatus(order.status)
    setStatusNote('')
    setCarrier(order.shipping_carrier || 'DHL Express')
    setTrackingNumber(order.tracking_number || '')
    setTrackingUrl(order.tracking_url || '')
    setErrMsg('')
  }

  const handleUpdateStatus = async () => {
    if (!selectedOrder) return
    setUpdating(true)
    setErrMsg('')
    try {
      const res = await adminApi.updateOrderStatus(selectedOrder.id, newStatus, statusNote)
      setSelectedOrder(res.order)
      setMsg('Order status updated.')
      loadOrders(page)
      setTimeout(() => setMsg(''), 4000)
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setErrMsg(apiMsg || 'Error updating status.')
    } finally {
      setUpdating(false)
    }
  }

  const handleRetryRefund = async () => {
    if (!selectedOrder) return
    setUpdating(true)
    setErrMsg('')
    try {
      const res = await adminApi.retryOrderRefund(selectedOrder.id)
      setSelectedOrder(res.order)
      setMsg(res.message || 'Refund processed.')
      loadOrders(page)
      setTimeout(() => setMsg(''), 4000)
    } catch (err: unknown) {
      const errData = (err as { response?: { data?: { message?: string; errors?: { refund?: string[] } } } })?.response?.data
      setErrMsg(errData?.errors?.refund?.[0] || errData?.message || 'Error retrying refund.')
    } finally {
      setUpdating(false)
    }
  }

  const handleUpdateTracking = async () => {
    if (!selectedOrder) return
    setUpdating(true)
    setErrMsg('')
    try {
      const res = await adminApi.updateOrderTracking(selectedOrder.id, carrier, trackingNumber, trackingUrl)
      setSelectedOrder(res.order)
      setMsg('Carrier tracking saved.')
      loadOrders(page)
      setTimeout(() => setMsg(''), 4000)
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setErrMsg(apiMsg || 'Error saving tracking.')
    } finally {
      setUpdating(false)
    }
  }

  const filtered = orders.filter((o) => {
    const matchesSearch =
      o.order_number?.toLowerCase().includes(search.toLowerCase()) ||
      o.shipping_name?.toLowerCase().includes(search.toLowerCase()) ||
      o.shipping_city?.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const statusBadgeClass = (status: string) => {
    if (status === 'delivered') return 'border-[#4CAF7D] text-[#4CAF7D]'
    if (status === 'shipped' || status === 'confirmed' || status === 'processing') return 'border-[#E8A03A] text-[#E8A03A]'
    if (status === 'cancelled') return 'border-[#E5605A] text-[#E5605A]'
    return 'border-[#262626] text-[#A09FA8]'
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">Orders</h1>
        <p className="text-sm text-[#A09FA8] mt-1">Fulfillment status, refunds, and carrier tracking</p>
      </div>

      {msg && (
        <div className="p-3.5 rounded-[6px] bg-[#181818] border border-[#4CAF7D] text-[#4CAF7D] text-sm">
          {msg}
        </div>
      )}

      {errMsg && (
        <div className="p-3.5 rounded-[6px] bg-[#181818] border border-[#E5605A] text-[#E5605A] text-sm">
          {errMsg}
        </div>
      )}

      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
          {['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-1.5 rounded-[6px] text-sm capitalize shrink-0 cursor-pointer border ${
                statusFilter === tab
                  ? 'bg-[#E8A03A] text-[#0A0A0A] border-[#E8A03A] font-semibold'
                  : 'bg-[#121212] text-[#A09FA8] hover:text-[#F4F2EE] border-[#262626]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="w-full md:w-72">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID or customer..."
            className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-sm text-[#F4F2EE] placeholder-[#A09FA8] focus:outline-none focus:border-[#E8A03A]"
          />
        </div>
      </div>

      <div className="bg-[#121212] border border-[#262626] rounded-[10px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-[#181818] text-[#A09FA8] border-b border-[#262626]">
                <th className="py-3.5 px-4 font-medium">Order</th>
                <th className="py-3.5 px-4 font-medium">Customer</th>
                <th className="py-3.5 px-4 font-medium">Items</th>
                <th className="py-3.5 px-4 font-medium">Payment</th>
                <th className="py-3.5 px-4 font-medium">Total</th>
                <th className="py-3.5 px-4 font-medium">Status</th>
                <th className="py-3.5 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262626]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-6">
                    <Skeleton className="h-24 w-full" />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#A09FA8]">
                    No orders match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-[#181818]">
                    <td className="py-3 px-4">
                      <div className="font-mono text-[#E8A03A] font-medium">{order.order_number}</div>
                      <div className="text-xs font-mono text-[#A09FA8]">
                        {new Date(order.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#F4F2EE]">{order.shipping_name}</div>
                      <div className="text-xs text-[#A09FA8]">
                        {order.shipping_city}, {order.shipping_country}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[#A09FA8]">{order.items?.length || 1}</td>
                    <td className="py-3 px-4 font-mono text-xs text-[#F4F2EE]">
                      {order.payment_method} ({order.payment_status})
                    </td>
                    <td className="py-3 px-4 font-mono text-[#F4F2EE] font-semibold">
                      <div>
                        {order.display_currency === 'INR' && order.display_total != null
                          ? formatConvertedAmount(order.display_total, 'INR')
                          : formatConvertedAmount(Number(order.total) * inrRate, 'INR')}
                      </div>
                      <div className="text-[11px] font-normal text-[#A09FA8]">
                        ${Number(order.total).toFixed(2)} USD
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-[6px] text-xs font-mono border bg-[#181818] ${statusBadgeClass(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => openOrderModal(order)}
                        className="px-3 py-1.5 rounded-[6px] bg-[#181818] hover:border-[#E8A03A] text-[#F4F2EE] border border-[#262626] text-xs cursor-pointer"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminPagination pagination={pagination} onPageChange={(p) => loadOrders(p)} itemLabel="orders" />

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 overflow-y-auto">
          <div className="w-full max-w-2xl bg-[#121212] border border-[#262626] rounded-[10px] p-6 my-8 max-h-[90vh] overflow-y-auto space-y-6 text-sm">
            <div className="flex items-center justify-between pb-4 border-b border-[#262626]">
              <div>
                <h2 className="font-mono text-xl font-semibold text-[#F4F2EE]">{selectedOrder.order_number}</h2>
                <p className="text-xs text-[#A09FA8] mt-0.5">Order details and fulfillment controls</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
                className="w-9 h-9 inline-flex items-center justify-center rounded-[6px] bg-[#181818] border border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-[6px] bg-[#181818] border border-[#262626] space-y-1">
                <div className="text-sm font-semibold text-[#E8A03A]">Customer</div>
                <div className="text-[#F4F2EE] font-medium">{selectedOrder.shipping_name}</div>
                <div className="text-[#A09FA8] font-mono text-xs">{selectedOrder.shipping_phone}</div>
                <div className="text-xs font-mono text-[#4CAF7D]">
                  {selectedOrder.payment_method} / {selectedOrder.payment_status}
                </div>
                <div className="text-xs font-mono text-[#F4F2EE]">
                  Order total: {formatConvertedAmount(Number(selectedOrder.total) * inrRate, 'INR')} (${Number(selectedOrder.total).toFixed(2)} USD)
                </div>
                {selectedOrder.payment_method === 'cod' && (
                  <div className="text-xs font-mono text-[#E8A03A]">
                    Cash to collect on delivery:{' '}
                    {selectedOrder.display_currency &&
                    selectedOrder.display_currency !== 'USD' &&
                    selectedOrder.display_total != null
                      ? `${formatConvertedAmount(selectedOrder.display_total, selectedOrder.display_currency)} (${selectedOrder.display_currency}, rate ${Number(selectedOrder.fx_rate ?? 1).toFixed(4)})`
                      : `${Number(selectedOrder.total).toFixed(2)} USD`}
                  </div>
                )}
              </div>

              <div className="p-4 rounded-[6px] bg-[#181818] border border-[#262626] space-y-1">
                <div className="text-sm font-semibold text-[#E8A03A]">Delivery address</div>
                <div className="text-[#F4F2EE]">{selectedOrder.shipping_address_line1}</div>
                <div className="text-[#A09FA8]">
                  {selectedOrder.shipping_city}, {selectedOrder.shipping_state} {selectedOrder.shipping_pincode}
                </div>
                <div className="text-xs font-mono text-[#A09FA8]">{selectedOrder.shipping_country}</div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#F4F2EE] mb-2">Ordered figures</h3>
              <div className="space-y-2">
                {selectedOrder.items?.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-[6px] bg-[#181818] border border-[#262626] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.product_image || FALLBACK_IMAGE}
                        alt={item.product_name}
                        className="w-10 h-12 rounded-[6px] object-contain bg-[#0A0A0A]"
                      />
                      <div>
                        <div className="font-medium text-[#F4F2EE] flex flex-wrap items-center gap-2">
                          <span>{item.product_name}</span>
                          {item.scale && (
                            <span className="bg-[#0A0A0A] text-[#E8A03A] border border-[#262626] text-xs font-mono px-1.5 py-0.5 rounded-[6px]">
                              {item.scale}
                            </span>
                          )}
                          {item.version && (
                            <span className="bg-[#0A0A0A] text-[#F4F2EE] border border-[#262626] text-xs font-mono px-1.5 py-0.5 rounded-[6px]">
                              {item.version}
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-mono text-[#A09FA8]">
                          SKU: {item.product_sku || 'N/A'} | Qty: {item.qty || item.quantity || 1} @{' '}
                          {formatConvertedAmount(Number(item.price || item.unit_price || 0) * inrRate, 'INR')}
                        </div>
                      </div>
                    </div>
                    <div className="font-mono text-[#F4F2EE] font-semibold text-right">
                      <div>
                        {formatConvertedAmount(
                          Number(item.subtotal || item.total || Number(item.price || 0) * Number(item.qty || 1)) * inrRate,
                          'INR'
                        )}
                      </div>
                      <div className="text-[11px] font-normal text-[#A09FA8]">
                        ${Number(item.subtotal || item.total || Number(item.price || 0) * Number(item.qty || 1)).toFixed(2)} USD
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {(selectedOrder.payment_data?.needs_refund ||
              (selectedOrder.status === 'cancelled' && selectedOrder.payment_status === 'paid')) && (
              <div className="p-4 rounded-[6px] bg-[#181818] border border-[#E5605A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-[#E5605A]">Gateway refund pending</div>
                  <p className="text-xs text-[#F4F2EE] mt-0.5">
                    {selectedOrder.payment_data?.refund_failure_reason ||
                      'Automatic refund could not be completed. Retry the Razorpay refund now.'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={updating}
                  onClick={handleRetryRefund}
                  className="px-4 py-2 rounded-[6px] bg-[#E5605A] text-[#0A0A0A] font-semibold text-xs shrink-0 disabled:opacity-50 cursor-pointer"
                >
                  {updating ? 'Processing...' : 'Retry refund'}
                </button>
              </div>
            )}

            <div className="p-4 rounded-[6px] bg-[#181818] border border-[#262626] space-y-3">
              <div className="text-sm font-semibold text-[#E8A03A]">Update status</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#A09FA8] mb-1">Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-sm text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#A09FA8] mb-1">Transition note</label>
                  <input
                    type="text"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Packaged in custom foam."
                    className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-sm text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>
              </div>
              <button
                type="button"
                disabled={updating}
                onClick={handleUpdateStatus}
                className="px-4 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-sm disabled:opacity-50 cursor-pointer"
              >
                {updating ? 'Updating...' : 'Update status'}
              </button>
            </div>

            <div className="p-4 rounded-[6px] bg-[#181818] border border-[#262626] space-y-3">
              <div className="text-sm font-semibold text-[#E8A03A]">Shipping tracking</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-[#A09FA8] mb-1">Carrier</label>
                  <input
                    type="text"
                    value={carrier}
                    onChange={(e) => setCarrier(e.target.value)}
                    placeholder="DHL Express"
                    className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-sm text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A09FA8] mb-1">Tracking number</label>
                  <input
                    type="text"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="DHL-8492049182"
                    className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-sm font-mono text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A09FA8] mb-1">Carrier URL (optional)</label>
                  <input
                    type="url"
                    value={trackingUrl}
                    onChange={(e) => setTrackingUrl(e.target.value)}
                    placeholder="https://dhl.com/track..."
                    className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-sm text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>
              </div>
              <button
                type="button"
                disabled={updating || !trackingNumber}
                onClick={handleUpdateTracking}
                className="px-4 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-sm disabled:opacity-50 cursor-pointer"
              >
                {updating ? 'Saving...' : 'Save tracking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
