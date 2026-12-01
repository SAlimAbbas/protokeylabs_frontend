import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ShoppingBag,
  Search,
  Eye,
  Truck,
  CheckCircle,
  Clock,
  X,
  AlertCircle,
  FileText,
  User,
  MapPin,
  ExternalLink,
} from 'lucide-react'
import { adminApi } from '@/services/api'
import { AdminPagination, PaginationMeta } from '@/Components/AdminPagination'

export const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')

  // View / Edit Modal
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null)
  const [newStatus, setNewStatus] = useState('')
  const [statusNote, setStatusNote] = useState('')
  const [carrier, setCarrier] = useState('DHL Express')
  const [trackingNumber, setTrackingNumber] = useState('')
  const [trackingUrl, setTrackingUrl] = useState('')
  const [updating, setUpdating] = useState(false)
  const [msg, setMsg] = useState('')

  const loadOrders = async (targetPage = page) => {
    try {
      setLoading(true)
      const res = await adminApi.getOrders(targetPage)
      setOrders(res.orders || [])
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

  const openOrderModal = (order: any) => {
    setSelectedOrder(order)
    setNewStatus(order.status)
    setStatusNote('')
    setCarrier(order.shipping_carrier || 'DHL Express')
    setTrackingNumber(order.tracking_number || '')
    setTrackingUrl(order.tracking_url || '')
  }

  const handleUpdateStatus = async () => {
    if (!selectedOrder) return
    setUpdating(true)
    try {
      const res = await adminApi.updateOrderStatus(selectedOrder.id, newStatus, statusNote)
      setSelectedOrder(res.order)
      setMsg('Order status updated!')
      loadOrders()
      setTimeout(() => setMsg(''), 4000)
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Error updating status.')
    } finally {
      setUpdating(false)
    }
  }

  const handleRetryRefund = async () => {
    if (!selectedOrder) return
    setUpdating(true)
    try {
      const res = await adminApi.retryOrderRefund(selectedOrder.id)
      setSelectedOrder(res.order)
      setMsg(res.message || 'Refund processed!')
      loadOrders(page)
      setTimeout(() => setMsg(''), 4000)
    } catch (err: any) {
      alert(err?.response?.data?.errors?.refund?.[0] || err?.response?.data?.message || 'Error retrying refund.')
    } finally {
      setUpdating(false)
    }
  }

  const handleUpdateTracking = async () => {
    if (!selectedOrder) return
    setUpdating(true)
    try {
      const res = await adminApi.updateOrderTracking(selectedOrder.id, carrier, trackingNumber, trackingUrl)
      setSelectedOrder(res.order)
      setMsg('Carrier tracking saved!')
      loadOrders()
      setTimeout(() => setMsg(''), 4000)
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Error saving tracking.')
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-wide text-white uppercase">Orders & Fulfillment</h1>
          <p className="text-xs font-mono text-[#8A8A9A] mt-1">DISPATCH, TRACKING, AND ORDER LIFECYCLE</p>
        </div>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-[#4ECDC4]/15 border border-[#4ECDC4]/30 text-[#4ECDC4] text-xs font-mono flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      {/* Tabs & Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0">
          {['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono uppercase font-semibold transition-all shrink-0 ${
                statusFilter === tab
                  ? 'bg-[#E8A03A] text-[#0E0E12]'
                  : 'bg-[#16161C] text-[#8A8A9A] hover:text-white border border-[#2A2A35]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-[#8A8A9A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order # or collector..."
            className="w-full bg-[#16161C] border border-[#2A2A35] rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-[#8A8A9A] focus:outline-none focus:border-[#E8A03A]"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-[#16161C] border border-[#2A2A35] rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#1E1E26] text-[#8A8A9A] font-mono uppercase border-b border-[#2A2A35]">
                <th className="py-3.5 px-4 font-medium">Order Reference</th>
                <th className="py-3.5 px-4 font-medium">Customer</th>
                <th className="py-3.5 px-4 font-medium">Figures</th>
                <th className="py-3.5 px-4 font-medium">Payment</th>
                <th className="py-3.5 px-4 font-medium">Total</th>
                <th className="py-3.5 px-4 font-medium">Status</th>
                <th className="py-3.5 px-4 font-medium text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2A35]/50">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#8A8A9A] font-mono">
                    Loading orders from database...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#8A8A9A] font-mono">
                    No orders match your filter criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-[#1E1E26]/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-mono text-[#E8A03A] font-medium">{order.order_number}</div>
                      <div className="text-[10px] font-mono text-[#8A8A9A]">
                        {new Date(order.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">{order.shipping_name}</div>
                      <div className="text-[10px] font-mono text-[#8A8A9A]">
                        {order.shipping_city}, {order.shipping_country}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[#8A8A9A]">{order.items?.length || 1} figure(s)</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            order.payment_status === 'paid' ? 'bg-[#4ECDC4]' : 'bg-[#E8A03A]'
                          }`}
                        />
                        <span className="font-mono uppercase text-[10px] text-[#F4F2EF]">
                          {order.payment_method} ({order.payment_status})
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-white font-semibold">${Number(order.total).toFixed(2)}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-mono uppercase font-semibold ${
                          order.status === 'delivered'
                            ? 'bg-[#4ECDC4]/15 text-[#4ECDC4] border border-[#4ECDC4]/30'
                            : order.status === 'shipped'
                            ? 'bg-[#5B9CF6]/15 text-[#5B9CF6] border border-[#5B9CF6]/30'
                            : order.status === 'confirmed' || order.status === 'processing'
                            ? 'bg-[#E8A03A]/15 text-[#E8A03A] border border-[#E8A03A]/30'
                            : 'bg-[#8A8A9A]/15 text-[#8A8A9A] border border-[#8A8A9A]/30'
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => openOrderModal(order)}
                        className="px-3 py-1.5 rounded-lg bg-[#1E1E26] hover:bg-[#E8A03A]/15 text-[#8A8A9A] hover:text-[#E8A03A] border border-[#2A2A35] transition-colors inline-flex items-center gap-1 font-mono text-[10px]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Manage</span>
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

      {/* Order Inspect & Manage Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0E0E12]/80 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-[#16161C] border border-[#2A2A35] rounded-2xl p-6 shadow-2xl my-8 max-h-[90vh] overflow-y-auto text-xs"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#2A2A35] mb-6">
                <div>
                  <div className="text-[10px] font-mono text-[#E8A03A] uppercase tracking-wider">Order Details</div>
                  <h2 className="font-serif text-xl font-bold text-white tracking-wide">{selectedOrder.order_number}</h2>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="p-2 text-[#8A8A9A] hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Customer & Shipping Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-[#1E1E26] border border-[#2A2A35] space-y-1.5">
                  <div className="flex items-center gap-2 text-[#E8A03A] font-mono text-[10px] uppercase font-bold">
                    <User className="w-3.5 h-3.5" />
                    <span>Collector Info</span>
                  </div>
                  <div className="text-white font-semibold">{selectedOrder.shipping_name}</div>
                  <div className="text-[#8A8A9A] font-mono">{selectedOrder.shipping_phone}</div>
                  <div className="text-[10px] font-mono text-[#4ECDC4]">{selectedOrder.payment_method?.toUpperCase()} • {selectedOrder.payment_status?.toUpperCase()}</div>
                </div>

                <div className="p-4 rounded-xl bg-[#1E1E26] border border-[#2A2A35] space-y-1.5">
                  <div className="flex items-center gap-2 text-[#E8A03A] font-mono text-[10px] uppercase font-bold">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Delivery Address</span>
                  </div>
                  <div className="text-[#F4F2EF]">{selectedOrder.shipping_address_line1}</div>
                  <div className="text-[#8A8A9A]">
                    {selectedOrder.shipping_city}, {selectedOrder.shipping_state} {selectedOrder.shipping_pincode}
                  </div>
                  <div className="text-[10px] font-mono text-[#8A8A9A]">{selectedOrder.shipping_country}</div>
                </div>
              </div>

              {/* Items List */}
              <div className="mb-6">
                <div className="text-[#8A8A9A] font-mono uppercase text-[10px] mb-2 font-semibold">Purchased Figures</div>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item: any) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-[#1E1E26] border border-[#2A2A35] flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.product_image || 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=200'}
                          alt={item.product_name}
                          className="w-10 h-12 rounded-lg object-cover bg-[#0E0E12]"
                        />
                        <div>
                          <div className="font-semibold text-white flex items-center gap-2">
                            <span>{item.product_name}</span>
                            {item.scale && (
                              <span className="bg-[#E8A03A]/20 text-[#E8A03A] border border-[#E8A03A]/40 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded">
                                {item.scale} Scale
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] font-mono text-[#8A8A9A]">
                            SKU: {item.product_sku || 'N/A'} • Qty: {item.qty || item.quantity || 1} × ${Number(item.price || item.unit_price || 0).toFixed(2)}
                          </div>
                        </div>
                      </div>
                      <div className="font-mono text-white font-bold">
                        ${Number(item.subtotal || item.total || (item.price * item.qty) || 0).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Refund Needed Alert + Retry */}
              {(selectedOrder.payment_data?.needs_refund ||
                (selectedOrder.status === 'cancelled' && selectedOrder.payment_status === 'paid')) && (
                <div className="p-4 rounded-xl bg-[#C94040]/15 border border-[#C94040]/40 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase text-[#FF7A7A]">
                      Action Required: Gateway Refund Pending
                    </div>
                    <p className="text-[11px] text-[#F4F2EF] mt-0.5">
                      {selectedOrder.payment_data?.refund_failure_reason ||
                        'Automatic refund could not be completed. Retry the Razorpay refund now.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={updating}
                    onClick={handleRetryRefund}
                    className="px-4 py-2 rounded-xl bg-[#C94040] hover:bg-[#b53737] text-white font-semibold text-xs shrink-0 disabled:opacity-50 cursor-pointer"
                  >
                    {updating ? 'Processing...' : 'Retry Refund'}
                  </button>
                </div>
              )}

              {/* Status Updater */}
              <div className="p-4 rounded-xl bg-[#1E1E26] border border-[#2A2A35] mb-4 space-y-3">
                <div className="font-mono uppercase text-[#E8A03A] text-[10px] font-bold">Update Fulfillment Status</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono text-[#8A8A9A] mb-1">New Status</label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full bg-[#16161C] border border-[#2A2A35] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#E8A03A]"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="processing">Processing (Painting & Assembly)</option>
                      <option value="shipped">Shipped (In Transit)</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-[#8A8A9A] mb-1">Status Transition Note</label>
                    <input
                      type="text"
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="e.g. Hand-painted & packaged in custom foam."
                      className="w-full bg-[#16161C] border border-[#2A2A35] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  disabled={updating}
                  onClick={handleUpdateStatus}
                  className="px-4 py-2 rounded-xl bg-[#E8A03A] hover:bg-[#d49030] text-[#0E0E12] font-semibold text-xs transition-all disabled:opacity-50"
                >
                  {updating ? 'Updating...' : 'Update Status'}
                </button>
              </div>

              {/* Carrier Tracking Code */}
              <div className="p-4 rounded-xl bg-[#1E1E26] border border-[#2A2A35] space-y-3">
                <div className="font-mono uppercase text-[#5B9CF6] text-[10px] font-bold">Assign Shipping & Air Tracking</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono text-[#8A8A9A] mb-1">Carrier</label>
                    <input
                      type="text"
                      value={carrier}
                      onChange={(e) => setCarrier(e.target.value)}
                      placeholder="DHL Express / FedEx"
                      className="w-full bg-[#16161C] border border-[#2A2A35] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#5B9CF6]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-[#8A8A9A] mb-1">Tracking Number</label>
                    <input
                      type="text"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      placeholder="DHL-8492049182"
                      className="w-full bg-[#16161C] border border-[#2A2A35] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#5B9CF6]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-[#8A8A9A] mb-1">Carrier URL (Optional)</label>
                    <input
                      type="url"
                      value={trackingUrl}
                      onChange={(e) => setTrackingUrl(e.target.value)}
                      placeholder="https://dhl.com/track..."
                      className="w-full bg-[#16161C] border border-[#2A2A35] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#5B9CF6]"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  disabled={updating || !trackingNumber}
                  onClick={handleUpdateTracking}
                  className="px-4 py-2 rounded-xl bg-[#5B9CF6] hover:bg-[#4a8be5] text-[#0E0E12] font-semibold text-xs transition-all disabled:opacity-50"
                >
                  {updating ? 'Saving...' : 'Save Tracking'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
