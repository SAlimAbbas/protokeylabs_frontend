import React, { useState, useEffect } from 'react'
import { adminApi } from '@/services/api'
import { AdminPagination, PaginationMeta } from '@/components/AdminPagination'
import { formatConvertedAmount } from '@/lib/money'
import { CloseIcon } from '@/components/icons'
import { Skeleton } from '@/components/ui/skeleton'

interface CouponRow {
  id: number
  code: string
  type: 'percent' | 'fixed'
  value: number
  min_order_value?: number
  times_used?: number
  is_active: boolean
}

export const AdminCoupons: React.FC = () => {
  const [coupons, setCoupons] = useState<CouponRow[]>([])
  const [inrRate, setInrRate] = useState<number>(85)
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    code: '',
    type: 'percent',
    value: '10',
    min_order_value: '4000',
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
    loadCoupons(1)
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const val = parseFloat(formData.value)
      const minInr = formData.min_order_value ? parseFloat(formData.min_order_value) : null
      await adminApi.createCoupon({
        ...formData,
        value: formData.type === 'fixed' ? Number((val / inrRate).toFixed(2)) : val,
        value_inr: formData.type === 'fixed' ? val : undefined,
        min_order_value: minInr !== null ? Number((minInr / inrRate).toFixed(2)) : null,
        min_order_value_inr: minInr,
        max_discount: formData.max_discount ? parseFloat(formData.max_discount) : null,
        usage_limit: formData.usage_limit ? parseInt(formData.usage_limit, 10) : null,
      })
      setMsg('Coupon created.')
      setModalOpen(false)
      loadCoupons()
      setTimeout(() => setMsg(''), 4000)
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      alert(apiMsg || 'Error creating coupon.')
    }
  }

  const handleDelete = async (id: number) => {
    if (confirm('Delete this coupon code?')) {
      try {
        await adminApi.deleteCoupon(id)
        setMsg('Coupon deleted.')
        loadCoupons()
        setTimeout(() => setMsg(''), 4000)
      } catch {
        alert('Error deleting coupon.')
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">Coupons</h1>
          <p className="text-sm text-[#A09FA8] mt-1">Manage discount codes</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="px-4 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-sm cursor-pointer w-fit"
        >
          New coupon
        </button>
      </div>

      {msg && (
        <div className="p-3.5 rounded-[6px] bg-[#181818] border border-[#4CAF7D] text-[#4CAF7D] text-sm">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, idx) => <Skeleton key={idx} className="h-36 w-full rounded-[10px]" />)
        ) : coupons.length === 0 ? (
          <div className="col-span-full py-12 text-center text-[#A09FA8] text-sm bg-[#121212] border border-[#262626] rounded-[10px]">
            No coupons created yet.
          </div>
        ) : (
          coupons.map((c) => (
            <div
              key={c.id}
              className="p-5 rounded-[10px] bg-[#121212] border border-[#262626] flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-sm font-bold text-[#E8A03A] px-2.5 py-1 rounded-[6px] bg-[#181818] border border-[#262626]">
                    {c.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    className="px-2.5 py-1 rounded-[6px] border border-[#262626] text-xs text-[#E5605A] hover:border-[#E5605A] cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
                <div className="font-mono text-2xl font-bold text-[#F4F2EE]">
                  {c.type === 'percent'
                    ? `${c.value}% OFF`
                    : `${formatConvertedAmount(Number(c.value) * inrRate, 'INR')} OFF`}
                </div>
                <div className="text-sm text-[#A09FA8] mt-1">
                  Min order: {formatConvertedAmount(Number(c.min_order_value || 0) * inrRate, 'INR')}
                  {c.type === 'fixed' ? ` ($${Number(c.value).toFixed(2)} USD)` : ''}
                </div>
              </div>

              <div className="pt-3 border-t border-[#262626] flex items-center justify-between text-xs font-mono text-[#A09FA8]">
                <span>Used: {c.times_used || 0}</span>
                <span className={c.is_active ? 'text-[#4CAF7D]' : 'text-[#A09FA8]'}>
                  {c.is_active ? 'Active' : 'Disabled'}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      <AdminPagination pagination={pagination} onPageChange={(p) => loadCoupons(p)} itemLabel="coupons" />

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="w-full max-w-md bg-[#121212] border border-[#262626] rounded-[10px] p-6 text-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#262626]">
              <h2 className="text-lg font-semibold text-[#F4F2EE]">Create coupon</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-9 h-9 inline-flex items-center justify-center rounded-[6px] border border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
              >
                <CloseIcon size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#A09FA8] mb-1">Coupon code</label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-base text-[#F4F2EE] font-mono uppercase focus:outline-none focus:border-[#E8A03A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-[#A09FA8] mb-1">Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-base text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  >
                    <option value="percent">Percent (%)</option>
                    <option value="fixed">Fixed (₹ INR)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#A09FA8] mb-1">
                    {formData.type === 'fixed' ? 'Value (₹ INR)' : 'Value (%)'}
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-base font-mono text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-[#A09FA8] mb-1">Min order (₹ INR)</label>
                  <input
                    type="number"
                    value={formData.min_order_value}
                    onChange={(e) => setFormData({ ...formData, min_order_value: e.target.value })}
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-base font-mono text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#A09FA8] mb-1">Usage limit</label>
                  <input
                    type="number"
                    value={formData.usage_limit}
                    onChange={(e) => setFormData({ ...formData, usage_limit: e.target.value })}
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-base font-mono text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#262626]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-[6px] bg-[#181818] border border-[#262626] text-[#A09FA8] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-[6px] bg-[#E8A03A] text-[#0A0A0A] font-semibold cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
