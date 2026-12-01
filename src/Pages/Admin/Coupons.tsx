import React, { useState, useEffect } from 'react'
import { Ticket, Plus, Trash2, Check, X, Percent, DollarSign } from 'lucide-react'
import { adminApi } from '@/services/api'
import { AdminPagination, PaginationMeta } from '@/Components/AdminPagination'
import { motion, AnimatePresence } from 'framer-motion'

export const AdminCoupons: React.FC = () => {
  const [coupons, setCoupons] = useState<any[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    code: '',
    type: 'percent',
    value: '10',
    min_order_value: '50',
    max_discount: '',
    usage_limit: '100',
    is_active: true,
  })
  const [msg, setMsg] = useState('')

  const loadCoupons = async (targetPage = page) => {
    try {
      setLoading(true)
      const res = await adminApi.getCoupons(targetPage)
      setCoupons(res.coupons || [])
      setPagination(res.pagination || null)
      setPage(targetPage)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCoupons(1)
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await adminApi.createCoupon({
        ...formData,
        value: parseFloat(formData.value),
        min_order_value: formData.min_order_value ? parseFloat(formData.min_order_value) : null,
        max_discount: formData.max_discount ? parseFloat(formData.max_discount) : null,
        usage_limit: formData.usage_limit ? parseInt(formData.usage_limit, 10) : null,
      })
      setMsg('Promo coupon created!')
      setModalOpen(false)
      loadCoupons()
      setTimeout(() => setMsg(''), 4000)
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Error creating coupon.')
    }
  }

  const handleDelete = async (id: number) => {
    if (confirm('Delete this coupon code?')) {
      try {
        await adminApi.deleteCoupon(id)
        setMsg('Coupon deleted.')
        loadCoupons()
        setTimeout(() => setMsg(''), 4000)
      } catch (e) {
        alert('Error deleting coupon.')
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-wide text-white uppercase">Discount Coupons</h1>
          <p className="text-xs font-mono text-[#8A8A9A] mt-1">PROMOTIONAL CODES & COLLECTOR REWARDS</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E8A03A] to-[#d49030] text-[#0E0E12] font-semibold text-xs transition-all shadow-md shadow-[#E8A03A]/20 flex items-center gap-2 cursor-pointer w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>New Promo Code</span>
        </button>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-[#4ECDC4]/15 border border-[#4ECDC4]/30 text-[#4ECDC4] text-xs font-mono flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full py-12 text-center text-[#8A8A9A] font-mono text-xs">
            Loading coupon codes...
          </div>
        ) : coupons.length === 0 ? (
          <div className="col-span-full py-12 text-center text-[#8A8A9A] font-mono text-xs">
            No active discount codes found. Create one above!
          </div>
        ) : (
          coupons.map((c) => (
            <div
              key={c.id}
              className="p-5 rounded-2xl bg-[#16161C] border border-[#2A2A35] relative overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-base font-bold text-[#E8A03A] tracking-wider px-3 py-1 rounded-lg bg-[#E8A03A]/10 border border-[#E8A03A]/30">
                    {c.code}
                  </span>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="p-1.5 rounded-lg text-[#8A8A9A] hover:text-[#C94040] hover:bg-[#1E1E26] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="font-serif text-2xl font-bold text-white mb-1">
                  {c.type === 'percent' ? `${c.value}% OFF` : `$${Number(c.value).toFixed(2)} OFF`}
                </div>
                <div className="text-xs text-[#8A8A9A]">
                  Min order: ${Number(c.min_order_value || 0).toFixed(2)}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#2A2A35]/60 flex items-center justify-between text-[11px] font-mono text-[#8A8A9A]">
                <span>Used: {c.times_used || 0} times</span>
                <span className={c.is_active ? 'text-[#4ECDC4]' : 'text-[#8A8A9A]'}>
                  {c.is_active ? 'Active' : 'Disabled'}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      <AdminPagination pagination={pagination} onPageChange={(p) => loadCoupons(p)} itemLabel="coupons" />

      {/* Create Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0E0E12]/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-[#16161C] border border-[#2A2A35] rounded-2xl p-6 shadow-2xl text-xs"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#2A2A35] mb-4">
                <h2 className="font-serif text-lg font-bold text-white">Create Promo Code</h2>
                <button onClick={() => setModalOpen(false)} className="p-1 text-[#8A8A9A] hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Coupon Code</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. FLASH20"
                    className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white font-mono uppercase focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Discount Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                    >
                      <option value="percent">Percentage (%)</option>
                      <option value="fixed">Fixed ($ USD)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Value</label>
                    <input
                      type="number"
                      required
                      value={formData.value}
                      onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                      className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Min Order ($)</label>
                    <input
                      type="number"
                      value={formData.min_order_value}
                      onChange={(e) => setFormData({ ...formData, min_order_value: e.target.value })}
                      className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Usage Limit</label>
                    <input
                      type="number"
                      value={formData.usage_limit}
                      onChange={(e) => setFormData({ ...formData, usage_limit: e.target.value })}
                      className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#2A2A35]">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-[#1E1E26] text-[#8A8A9A]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#E8A03A] text-[#0E0E12] font-semibold"
                  >
                    Create Promo Code
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
