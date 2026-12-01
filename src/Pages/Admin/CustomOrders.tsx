import React, { useState, useEffect } from 'react'
import { Paintbrush, Search, Eye, Check, X, Clock, DollarSign, Image } from 'lucide-react'
import { adminApi } from '@/services/api'
import { AdminPagination, PaginationMeta } from '@/Components/AdminPagination'
import { motion, AnimatePresence } from 'framer-motion'

export const AdminCustomOrders: React.FC = () => {
  const [commissions, setCommissions] = useState<any[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [selectedCommission, setSelectedCommission] = useState<any | null>(null)
  const [status, setStatus] = useState('')
  const [quotedPrice, setQuotedPrice] = useState('')
  const [notes, setNotes] = useState('')
  const [updating, setUpdating] = useState(false)
  const [msg, setMsg] = useState('')

  const loadCommissions = async (targetPage = page) => {
    try {
      setLoading(true)
      const res = await adminApi.getCustomOrders(targetPage)
      setCommissions(res.customOrders || [])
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

  const openModal = (c: any) => {
    setSelectedCommission(c)
    setStatus(c.status || 'new')
    setQuotedPrice(c.quoted_price ? String(c.quoted_price) : '')
    setNotes(c.admin_notes || '')
  }

  const handleUpdate = async () => {
    if (!selectedCommission) return
    setUpdating(true)
    try {
      const res = await adminApi.updateCustomOrder(selectedCommission.id, {
        status,
        quoted_price: quotedPrice ? parseFloat(quotedPrice) : null,
        admin_notes: notes,
      })
      setSelectedCommission(res.customOrder)
      setMsg('Commission updated!')
      loadCommissions()
      setTimeout(() => setMsg(''), 4000)
    } catch (err: any) {
      alert('Error updating commission.')
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-wide text-white uppercase">Custom Commissions</h1>
        <p className="text-xs font-mono text-[#8A8A9A] mt-1">3D SCULPT INQUIRIES & ARTISAN QUOTATIONS</p>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-[#4ECDC4]/15 border border-[#4ECDC4]/30 text-[#4ECDC4] text-xs font-mono flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full py-12 text-center text-[#8A8A9A] font-mono text-xs">
            Loading commission requests...
          </div>
        ) : commissions.length === 0 ? (
          <div className="col-span-full py-12 text-center text-[#8A8A9A] font-mono text-xs">
            No custom figure requests submitted yet.
          </div>
        ) : (
          commissions.map((c) => (
            <div
              key={c.id}
              className="p-5 rounded-2xl bg-[#16161C] border border-[#2A2A35] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs text-[#E8A03A] font-semibold">{c.reference_number}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-semibold ${
                      c.status === 'in_production'
                        ? 'bg-[#4ECDC4]/15 text-[#4ECDC4]'
                        : c.status === 'reviewing' || c.status === 'quoted'
                        ? 'bg-[#5B9CF6]/15 text-[#5B9CF6]'
                        : 'bg-[#E8A03A]/15 text-[#E8A03A]'
                    }`}
                  >
                    {c.status}
                  </span>
                </div>
                <h3 className="font-serif text-lg font-bold text-white mb-1">{c.character_name}</h3>
                <div className="text-xs text-[#8A8A9A] mb-2">{c.series_reference || 'Original Character'}</div>
                <div className="text-[11px] font-mono text-[#8A8A9A] space-y-0.5">
                  <div>Scale: <span className="text-white uppercase">{c.size_preference}</span></div>
                  <div>Client: <span className="text-white">{c.name}</span> ({c.email})</div>
                  {c.quoted_price && (
                    <div>Quoted: <span className="text-[#4ECDC4] font-bold">${Number(c.quoted_price).toFixed(2)}</span></div>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#2A2A35]/60 flex items-center justify-between">
                <span className="text-[10px] font-mono text-[#8A8A9A]">
                  {new Date(c.created_at).toLocaleDateString()}
                </span>
                <button
                  onClick={() => openModal(c)}
                  className="px-3 py-1.5 rounded-lg bg-[#1E1E26] hover:bg-[#E8A03A]/20 text-[#8A8A9A] hover:text-[#E8A03A] border border-[#2A2A35] font-mono text-xs transition-colors"
                >
                  Manage Quote
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <AdminPagination pagination={pagination} onPageChange={(p) => loadCommissions(p)} itemLabel="commissions" />

      {/* Quote / Manage Modal */}
      <AnimatePresence>
        {selectedCommission && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0E0E12]/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-[#16161C] border border-[#2A2A35] rounded-2xl p-6 shadow-2xl text-xs space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#2A2A35]">
                <div>
                  <div className="text-[10px] font-mono text-[#E8A03A]">COMMISSION INQUIRY</div>
                  <h2 className="font-serif text-xl font-bold text-white">{selectedCommission.character_name}</h2>
                </div>
                <button onClick={() => setSelectedCommission(null)} className="p-1 text-[#8A8A9A] hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-[#1E1E26] space-y-1 text-white">
                <div><span className="text-[#8A8A9A]">Client:</span> {selectedCommission.name} • {selectedCommission.email}</div>
                <div><span className="text-[#8A8A9A]">Franchise:</span> {selectedCommission.series_reference || 'N/A'}</div>
                <div><span className="text-[#8A8A9A]">Scale:</span> {selectedCommission.size_preference?.toUpperCase()}</div>
                <div><span className="text-[#8A8A9A]">Budget:</span> {selectedCommission.budget_range || 'Flexible'}</div>
                {selectedCommission.notes && (
                  <div className="pt-1 text-[#8A8A9A] italic">"{selectedCommission.notes}"</div>
                )}
              </div>

              {selectedCommission.reference_images?.length > 0 && (
                <div>
                  <div className="font-mono text-[#8A8A9A] text-[10px] uppercase mb-1">Attached References</div>
                  <div className="flex gap-2 overflow-x-auto">
                    {selectedCommission.reference_images.map((_img: string, i: number) => {
                      const attachmentUrl = adminApi.getCustomOrderAttachmentUrl(selectedCommission.id, i)
                      return (
                        <a key={i} href={attachmentUrl} target="_blank" rel="noopener" referrerPolicy="origin">
                          <img src={attachmentUrl} alt={`Reference ${i + 1}`} className="w-16 h-16 rounded-lg object-cover border border-[#2A2A35]" />
                        </a>
                      )
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-3 pt-2">
                <div>
                  <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Workflow Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#E8A03A]"
                  >
                    <option value="new">New Inquiry</option>
                    <option value="reviewing">Reviewing 3D Mesh Feasibility</option>
                    <option value="quoted">Quoted to Client</option>
                    <option value="in_production">In Production (3D Print & Paint)</option>
                    <option value="completed">Completed & Dispatched</option>
                    <option value="cancelled">Cancelled / Declined</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Artisan Price Quote ($ USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={quotedPrice}
                    onChange={(e) => setQuotedPrice(e.target.value)}
                    placeholder="e.g. 450.00"
                    className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>

                <div>
                  <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Studio Notes</label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Estimated resin volume, layer height, timeline notes..."
                    className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#2A2A35]">
                <button
                  type="button"
                  onClick={() => setSelectedCommission(null)}
                  className="px-4 py-2 rounded-xl bg-[#1E1E26] text-[#8A8A9A]"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={updating}
                  onClick={handleUpdate}
                  className="px-5 py-2 rounded-xl bg-[#E8A03A] text-[#0E0E12] font-semibold"
                >
                  {updating ? 'Saving...' : 'Save Commission'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
