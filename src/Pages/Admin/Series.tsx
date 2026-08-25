import React, { useState, useEffect } from 'react'
import { Tags, Plus, Trash2, Check, X } from 'lucide-react'
import { adminApi } from '@/services/api'
import { motion, AnimatePresence } from 'framer-motion'

export const AdminSeries: React.FC = () => {
  const [series, setSeries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    accent_color: '#E8A03A',
    description: '',
    is_active: true,
  })
  const [msg, setMsg] = useState('')

  const loadSeries = async () => {
    try {
      setLoading(true)
      const res = await adminApi.getSeries()
      setSeries(res.series || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSeries()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await adminApi.createSeries(formData)
      setMsg('Anime series created!')
      setModalOpen(false)
      loadSeries()
      setTimeout(() => setMsg(''), 4000)
    } catch (e) {
      alert('Error creating series.')
    }
  }

  const handleDelete = async (id: number) => {
    if (confirm('Delete this anime series?')) {
      try {
        await adminApi.deleteSeries(id)
        setSeries(series.filter((s) => s.id !== id))
        setMsg('Series removed.')
        setTimeout(() => setMsg(''), 4000)
      } catch (e) {
        alert('Error deleting series.')
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-wide text-white uppercase">Anime Franchises</h1>
          <p className="text-xs font-mono text-[#8A8A9A] mt-1">SERIES COLLECTIONS & ACCENT PALETTES</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E8A03A] to-[#d49030] text-[#0E0E12] font-semibold text-xs transition-all shadow-md shadow-[#E8A03A]/20 flex items-center gap-2 cursor-pointer w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>New Franchise</span>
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
          <div className="col-span-full py-12 text-center text-[#8A8A9A] font-mono text-xs">Loading series...</div>
        ) : (
          series.map((s) => (
            <div
              key={s.id}
              className="p-5 rounded-2xl bg-[#16161C] border border-[#2A2A35] flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-5 h-5 rounded-full border border-white/20 shrink-0"
                  style={{ backgroundColor: s.accent_color || '#E8A03A' }}
                />
                <div>
                  <div className="font-semibold text-white text-sm">{s.name}</div>
                  <div className="text-[10px] font-mono text-[#8A8A9A]">{s.products_count || 0} statues in catalog</div>
                </div>
              </div>
              <button
                onClick={() => handleDelete(s.id)}
                className="p-1.5 rounded-lg text-[#8A8A9A] hover:text-[#C94040] hover:bg-[#1E1E26]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0E0E12]/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-[#16161C] border border-[#2A2A35] rounded-2xl p-6 shadow-2xl text-xs"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#2A2A35] mb-4">
                <h2 className="font-serif text-lg font-bold text-white">Add Anime Series</h2>
                <button onClick={() => setModalOpen(false)} className="p-1 text-[#8A8A9A] hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Franchise Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Solo Leveling"
                    className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>

                <div>
                  <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Accent Hex Color</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={formData.accent_color}
                      onChange={(e) => setFormData({ ...formData, accent_color: e.target.value })}
                      className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0"
                    />
                    <input
                      type="text"
                      value={formData.accent_color}
                      onChange={(e) => setFormData({ ...formData, accent_color: e.target.value })}
                      className="flex-1 bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2 text-white font-mono"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#2A2A35]">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-[#1E1E26] text-[#8A8A9A]"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="px-5 py-2 rounded-xl bg-[#E8A03A] text-[#0E0E12] font-semibold">
                    Create Franchise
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
