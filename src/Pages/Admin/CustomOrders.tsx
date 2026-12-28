import React, { useState, useEffect } from 'react'
import { adminApi } from '@/services/api'
import { AdminPagination, PaginationMeta } from '@/components/AdminPagination'
import { CloseIcon } from '@/components/icons'
import { Skeleton } from '@/components/ui/skeleton'

interface CustomOrderRow {
  id: number
  reference_number: string
  character_name: string
  series_reference?: string
  size_preference?: string
  budget_range?: string
  name: string
  email: string
  notes?: string
  status: string
  quoted_price?: number | null
  quoted_price_inr?: number | null
  admin_notes?: string
  reference_images?: string[]
  created_at: string
}

export const AdminCustomOrders: React.FC = () => {
  const [commissions, setCommissions] = useState<CustomOrderRow[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [selectedCommission, setSelectedCommission] = useState<CustomOrderRow | null>(null)
  const [status, setStatus] = useState('')
  const [quotedPriceInr, setQuotedPriceInr] = useState('')
  const [inrRate, setInrRate] = useState(83.5)
  const [notes, setNotes] = useState('')
  const [updating, setUpdating] = useState(false)
  const [msg, setMsg] = useState('')

  const loadCommissions = async (targetPage = page) => {
    try {
      setLoading(true)
      const res = await adminApi.getCustomOrders(targetPage)
      setCommissions(res.customOrders || [])
      if (typeof res.inr_rate === 'number' && res.inr_rate > 0) {
        setInrRate(res.inr_rate)
      }
      setPagination(res.pagination || null)
      setPage(targetPage)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCommissions(1)
  }, [])

  const openModal = (c: CustomOrderRow) => {
    setSelectedCommission(c)
    setStatus(c.status || 'new')
    setQuotedPriceInr(c.quoted_price_inr != null ? String(c.quoted_price_inr) : '')
    setNotes(c.admin_notes || '')
  }

  const handleUpdate = async () => {
    if (!selectedCommission) return
    setUpdating(true)
    try {
      const res = await adminApi.updateCustomOrder(selectedCommission.id, {
        status,
        quoted_price_inr: quotedPriceInr !== '' ? parseFloat(quotedPriceInr) : null,
        admin_notes: notes,
      })
      if (typeof res.inr_rate === 'number' && res.inr_rate > 0) {
        setInrRate(res.inr_rate)
      }
      setSelectedCommission(res.customOrder)
      setMsg('Custom order updated.')
      loadCommissions()
      setTimeout(() => setMsg(''), 4000)
    } catch {
      alert('Error updating custom order.')
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">Custom orders</h1>
        <p className="text-sm text-[#A09FA8] mt-1">Manage commission inquiries and quotes</p>
      </div>

      {msg && (
        <div className="p-3.5 rounded-[6px] bg-[#181818] border border-[#4CAF7D] text-[#4CAF7D] text-sm">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, idx) => <Skeleton key={idx} className="h-44 w-full rounded-[10px]" />)
        ) : commissions.length === 0 ? (
          <div className="col-span-full py-12 text-center text-[#A09FA8] text-sm bg-[#121212] border border-[#262626] rounded-[10px]">
            No custom order requests submitted yet.
          </div>
        ) : (
          commissions.map((c) => (
            <div
              key={c.id}
              className="p-5 rounded-[10px] bg-[#121212] border border-[#262626] flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[#E8A03A] font-semibold">{c.reference_number}</span>
                  <span className="px-2 py-0.5 rounded-[6px] bg-[#181818] border border-[#262626] text-xs font-mono text-[#A09FA8]">
                    {c.status}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-[#F4F2EE]">{c.character_name}</h3>
                <div className="text-sm text-[#A09FA8]">{c.series_reference || 'Original character'}</div>
                <div className="text-xs font-mono text-[#A09FA8] pt-1 space-y-0.5">
                  <div>Scale: {c.size_preference === 'life_size' ? 'Life size' : c.size_preference}</div>
                  <div>Client: {c.name}</div>
                  {c.quoted_price_inr != null ? (
                    <div className="text-[#4CAF7D]">
                      Quoted: ₹{Number(c.quoted_price_inr).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} INR
                      {c.quoted_price != null && (
                        <span className="text-[#A09FA8]"> (~${Number(c.quoted_price).toFixed(2)} USD)</span>
                      )}
                    </div>
                  ) : (
                    c.quoted_price != null && (
                      <div className="text-[#4CAF7D]">Quoted: ${Number(c.quoted_price).toFixed(2)} USD</div>
                    )
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-[#262626] flex items-center justify-between">
                <span className="text-xs font-mono text-[#A09FA8]">
                  {new Date(c.created_at).toLocaleDateString()}
                </span>
                <button
                  type="button"
                  onClick={() => openModal(c)}
                  className="px-3 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-xs font-medium text-[#F4F2EE] cursor-pointer"
                >
                  Manage
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <AdminPagination pagination={pagination} onPageChange={(p) => loadCommissions(p)} itemLabel="commissions" />

      {selectedCommission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="w-full max-w-lg bg-[#121212] border border-[#262626] rounded-[10px] p-6 text-sm space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#262626]">
              <div>
                <div className="text-xs font-mono text-[#E8A03A]">{selectedCommission.reference_number}</div>
                <h2 className="text-xl font-semibold text-[#F4F2EE]">{selectedCommission.character_name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCommission(null)}
                aria-label="Close modal"
                className="w-9 h-9 inline-flex items-center justify-center rounded-[6px] border border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
              >
                <CloseIcon size={16} />
              </button>
            </div>

            <div className="p-3.5 rounded-[6px] bg-[#181818] border border-[#262626] space-y-1 text-[#F4F2EE]">
              <div><span className="text-[#A09FA8]">Client:</span> {selectedCommission.name} ({selectedCommission.email})</div>
              <div><span className="text-[#A09FA8]">Series:</span> {selectedCommission.series_reference || 'N/A'}</div>
              <div><span className="text-[#A09FA8]">Size:</span> {selectedCommission.size_preference === 'life_size' ? 'Life size' : selectedCommission.size_preference}</div>
              {selectedCommission.budget_range && (
                <div><span className="text-[#A09FA8]">Budget:</span> {selectedCommission.budget_range}</div>
              )}
              {selectedCommission.notes && <div className="pt-1 text-[#A09FA8]">{selectedCommission.notes}</div>}
            </div>

            {selectedCommission.reference_images && selectedCommission.reference_images.length > 0 && (
              <div>
                <div className="text-xs font-medium text-[#A09FA8] mb-2">Reference attachments</div>
                <div className="flex gap-2 overflow-x-auto">
                  {selectedCommission.reference_images.map((_img, i) => {
                    const attachmentUrl = adminApi.getCustomOrderAttachmentUrl(selectedCommission.id, i)
                    return (
                      <a key={i} href={attachmentUrl} target="_blank" rel="noopener" referrerPolicy="origin">
                        <img
                          src={attachmentUrl}
                          alt={`Reference ${i + 1}`}
                          className="w-16 h-16 rounded-[6px] object-cover border border-[#262626]"
                        />
                      </a>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-sm font-medium text-[#A09FA8] mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3 py-2 text-base text-[#F4F2EE]"
                >
                  <option value="new">New</option>
                  <option value="reviewing">Reviewing</option>
                  <option value="quoted">Quoted</option>
                  <option value="in_production">In production</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#A09FA8] mb-1">Quote price (₹ INR)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="e.g. 5500"
                  value={quotedPriceInr}
                  onChange={(e) => setQuotedPriceInr(e.target.value)}
                  className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3 py-2 text-base font-mono text-[#F4F2EE]"
                />
                {quotedPriceInr !== '' && !Number.isNaN(Number(quotedPriceInr)) ? (
                  <p className="text-xs font-mono text-[#A09FA8] mt-1">
                    = approx. ${(Number(quotedPriceInr) / inrRate).toFixed(2)} USD (rate 1 USD = ₹{inrRate.toFixed(2)})
                  </p>
                ) : (
                  selectedCommission.quoted_price_inr == null && selectedCommission.quoted_price != null && (
                    <p className="text-xs font-mono text-[#E8A03A] mt-1">
                      Previous entry saved as ${Number(selectedCommission.quoted_price).toFixed(2)} USD — enter exact INR quote above.
                    </p>
                  )
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#A09FA8] mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3 py-2 text-base text-[#F4F2EE]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#262626]">
              <button
                type="button"
                onClick={() => setSelectedCommission(null)}
                className="px-4 py-2 rounded-[6px] bg-[#181818] border border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={handleUpdate}
                className="px-5 py-2 rounded-[6px] bg-[#E8A03A] text-[#0A0A0A] font-semibold cursor-pointer disabled:opacity-50"
              >
                {updating ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
