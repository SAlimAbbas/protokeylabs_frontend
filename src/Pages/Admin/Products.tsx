import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles,
  Search,
  Plus,
  Edit2,
  Trash2,
  X,
  Check,
  Image,
  AlertCircle,
  TrendingUp,
} from 'lucide-react'
import { adminApi, storefrontApi } from '@/services/api'

export const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<any[]>([])
  const [seriesList, setSeriesList] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [seriesFilter, setSeriesFilter] = useState('all')

  // Modal State
  const [modalOpen, setModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<any | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    series_id: '',
    category_id: '',
    price: '',
    compare_price: '',
    sku: '',
    stock_qty: '10',
    short_description: '',
    description: '',
    material: '8K UV Resin & Hand-Painted Acrylics',
    height_cm: '25.0',
    weight_kg: '0.8',
    is_active: true,
    is_featured: false,
    is_new_arrival: true,
    images: ['https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80'],
  })
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  const loadData = async () => {
    try {
      setLoading(true)
      const [pRes, sRes, cRes] = await Promise.all([
        adminApi.getProducts(),
        storefrontApi.getSeries(),
        storefrontApi.getCategories(),
      ])
      setProducts(pRes.products || [])
      setSeriesList(sRes.series || [])
      setCategories(cRes.categories || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const openCreateModal = () => {
    setEditingProduct(null)
    setFormData({
      name: '',
      series_id: seriesList[0]?.id ? String(seriesList[0].id) : '',
      category_id: categories[0]?.id ? String(categories[0].id) : '',
      price: '',
      compare_price: '',
      sku: `PKL-ART-${Math.floor(100 + Math.random() * 900)}`,
      stock_qty: '10',
      short_description: '',
      description: '',
      material: '8K UV Resin & Hand-Painted Acrylics',
      height_cm: '25.0',
      weight_kg: '0.8',
      is_active: true,
      is_featured: false,
      is_new_arrival: true,
      images: ['https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80'],
    })
    setModalOpen(true)
  }

  const openEditModal = (p: any) => {
    setEditingProduct(p)
    setFormData({
      name: p.name || '',
      series_id: p.series_id ? String(p.series_id) : '',
      category_id: p.category_id ? String(p.category_id) : '',
      price: String(p.price || ''),
      compare_price: p.compare_price ? String(p.compare_price) : '',
      sku: p.sku || '',
      stock_qty: String(p.stock_qty || 0),
      short_description: p.short_description || '',
      description: p.description || '',
      material: p.material || '',
      height_cm: p.height_cm ? String(p.height_cm) : '',
      weight_kg: p.weight_kg ? String(p.weight_kg) : '',
      is_active: Boolean(p.is_active),
      is_featured: Boolean(p.is_featured),
      is_new_arrival: Boolean(p.is_new_arrival),
      images: p.images?.length
        ? p.images.map((img: any) => (typeof img === 'string' ? img : img.url))
        : ['https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80'],
    })
    setModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        compare_price: formData.compare_price ? parseFloat(formData.compare_price) : null,
        stock_qty: parseInt(formData.stock_qty, 10),
        height_cm: formData.height_cm ? parseFloat(formData.height_cm) : null,
        weight_kg: formData.weight_kg ? parseFloat(formData.weight_kg) : null,
        series_id: formData.series_id ? parseInt(formData.series_id, 10) : null,
        category_id: formData.category_id ? parseInt(formData.category_id, 10) : null,
      }

      if (editingProduct) {
        await adminApi.updateProduct(editingProduct.id, payload)
        setMsg('Figure updated successfully!')
      } else {
        await adminApi.createProduct(payload)
        setMsg('New collectible figure created!')
      }

      setModalOpen(false)
      loadData()
      setTimeout(() => setMsg(''), 4000)
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Error saving product.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number, name: string) => {
    if (confirm(`Are you sure you want to archive "${name}"?`)) {
      try {
        await adminApi.deleteProduct(id)
        setMsg('Figure archived.')
        loadData()
        setTimeout(() => setMsg(''), 4000)
      } catch (e) {
        alert('Failed to delete figure.')
      }
    }
  }

  const filtered = products.filter((p) => {
    const matchesSearch =
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase())
    const matchesSeries = seriesFilter === 'all' || String(p.series_id) === seriesFilter
    return matchesSearch && matchesSeries
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-wide text-white uppercase">Collectible Figures</h1>
          <p className="text-xs font-mono text-[#8A8A9A] mt-1">CATALOG & INVENTORY MANAGEMENT</p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E8A03A] to-[#d49030] text-[#0E0E12] font-semibold text-xs transition-all shadow-md shadow-[#E8A03A]/20 flex items-center gap-2 cursor-pointer w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Figure</span>
        </button>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-[#4ECDC4]/15 border border-[#4ECDC4]/30 text-[#4ECDC4] text-xs font-mono flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8A8A9A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by figure name or SKU..."
            className="w-full bg-[#16161C] border border-[#2A2A35] rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-[#8A8A9A] focus:outline-none focus:border-[#E8A03A]"
          />
        </div>

        <select
          value={seriesFilter}
          onChange={(e) => setSeriesFilter(e.target.value)}
          className="bg-[#16161C] border border-[#2A2A35] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#E8A03A]"
        >
          <option value="all">All Series</option>
          {seriesList.map((s) => (
            <option key={s.id} value={String(s.id)}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Products Table */}
      <div className="bg-[#16161C] border border-[#2A2A35] rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#1E1E26] text-[#8A8A9A] font-mono uppercase border-b border-[#2A2A35]">
                <th className="py-3.5 px-4 font-medium">Figure</th>
                <th className="py-3.5 px-4 font-medium">Series / Franchise</th>
                <th className="py-3.5 px-4 font-medium">SKU</th>
                <th className="py-3.5 px-4 font-medium">Price</th>
                <th className="py-3.5 px-4 font-medium">Stock</th>
                <th className="py-3.5 px-4 font-medium">Status</th>
                <th className="py-3.5 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2A35]/50">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#8A8A9A] font-mono">
                    Loading figure catalog from database...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#8A8A9A] font-mono">
                    No collectible figures matched your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const imgUrl =
                    p.primary_image?.url ||
                    p.images?.[0]?.url ||
                    'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=300'
                  return (
                    <tr key={p.id} className="hover:bg-[#1E1E26]/40 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={imgUrl}
                            alt={p.name}
                            className="w-12 h-14 rounded-lg object-cover bg-[#0E0E12] border border-[#2A2A35]"
                          />
                          <div>
                            <div className="font-semibold text-white">{p.name}</div>
                            <div className="text-[10px] font-mono text-[#8A8A9A]">{p.material}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {p.series ? (
                          <span
                            className="px-2.5 py-1 rounded-full text-[10px] font-mono uppercase font-semibold inline-block"
                            style={{
                              backgroundColor: `${p.series.accent_color || '#E8A03A'}15`,
                              color: p.series.accent_color || '#E8A03A',
                              border: `1px solid ${p.series.accent_color || '#E8A03A'}30`,
                            }}
                          >
                            {p.series.name}
                          </span>
                        ) : (
                          <span className="text-[#8A8A9A] font-mono text-[10px]">Studio Original</span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-[#8A8A9A]">{p.sku || 'N/A'}</td>
                      <td className="py-3 px-4 font-mono text-white font-semibold">
                        ${Number(p.price).toFixed(2)}
                        {p.compare_price && (
                          <span className="text-[10px] line-through text-[#8A8A9A] ml-1.5">
                            ${Number(p.compare_price).toFixed(2)}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`font-mono text-xs font-bold px-2 py-0.5 rounded ${
                            p.stock_qty <= 3
                              ? 'bg-[#C94040]/15 text-[#C94040] border border-[#C94040]/30'
                              : p.stock_qty <= 8
                              ? 'bg-[#E8A03A]/15 text-[#E8A03A] border border-[#E8A03A]/30'
                              : 'bg-[#4ECDC4]/15 text-[#4ECDC4] border border-[#4ECDC4]/30'
                          }`}
                        >
                          {p.stock_qty} pcs
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase ${
                            p.is_active
                              ? 'bg-[#4ECDC4]/15 text-[#4ECDC4]'
                              : 'bg-[#8A8A9A]/15 text-[#8A8A9A]'
                          }`}
                        >
                          {p.is_active ? 'Active' : 'Draft'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEditModal(p)}
                            className="p-2 rounded-lg bg-[#1E1E26] hover:bg-[#2A2A35] text-[#8A8A9A] hover:text-[#E8A03A] transition-colors"
                            title="Edit Figure"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id, p.name)}
                            className="p-2 rounded-lg bg-[#1E1E26] hover:bg-[#C94040]/20 text-[#8A8A9A] hover:text-[#C94040] transition-colors"
                            title="Archive Figure"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0E0E12]/80 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-[#16161C] border border-[#2A2A35] rounded-2xl p-6 shadow-2xl my-8 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#2A2A35] mb-6">
                <div>
                  <h2 className="font-serif text-xl font-bold text-white tracking-wide">
                    {editingProduct ? `Edit Figure: ${editingProduct.name}` : 'New Collectible Figure'}
                  </h2>
                  <p className="text-xs font-mono text-[#8A8A9A]">Specify sculpt specs, pricing, and imagery</p>
                </div>
                <button onClick={() => setModalOpen(false)} className="p-2 text-[#8A8A9A] hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4 text-xs">
                {/* General Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Figure Title</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Tanjiro Kamado — Hinokami Kagura 1/6 Scale Statue"
                      className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Series / Franchise</label>
                    <select
                      value={formData.series_id}
                      onChange={(e) => setFormData({ ...formData, series_id: e.target.value })}
                      className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                    >
                      <option value="">Studio Original (No Series)</option>
                      {seriesList.map((s) => (
                        <option key={s.id} value={String(s.id)}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono uppercase text-[#8A8A9A] mb-1">SKU Code</label>
                    <input
                      type="text"
                      required
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                      placeholder="PKL-ART-001"
                      className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Price ($ USD)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="289.00"
                      className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Compare Price (Optional)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.compare_price}
                      onChange={(e) => setFormData({ ...formData, compare_price: e.target.value })}
                      placeholder="349.00"
                      className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Stock Quantity</label>
                    <input
                      type="number"
                      required
                      value={formData.stock_qty}
                      onChange={(e) => setFormData({ ...formData, stock_qty: e.target.value })}
                      className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Material Composition</label>
                    <input
                      type="text"
                      value={formData.material}
                      onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                      className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Height (cm)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.height_cm}
                      onChange={(e) => setFormData({ ...formData, height_cm: e.target.value })}
                      className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Weight (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.weight_kg}
                      onChange={(e) => setFormData({ ...formData, weight_kg: e.target.value })}
                      className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Primary Showcase Image URL</label>
                    <input
                      type="url"
                      required
                      value={formData.images[0] || ''}
                      onChange={(e) => {
                        const newImgs = [...formData.images]
                        newImgs[0] = e.target.value
                        setFormData({ ...formData, images: newImgs })
                      }}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Short Tagline</label>
                    <input
                      type="text"
                      required
                      value={formData.short_description}
                      onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                      placeholder="Hand-sculpted flame breathing base with translucent resin dragon effects."
                      className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-mono uppercase text-[#8A8A9A] mb-1">Full Artisan Description</label>
                    <textarea
                      rows={3}
                      required
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Detailed breakdown of the 8K resin layers, acrylic priming, and numbered collector certificate..."
                      className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#E8A03A]"
                    />
                  </div>
                </div>

                {/* Toggles */}
                <div className="flex items-center gap-6 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                      className="rounded accent-[#E8A03A]"
                    />
                    <span className="text-[#F4F2EF] font-mono text-xs">Active in Shop</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_featured}
                      onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                      className="rounded accent-[#E8A03A]"
                    />
                    <span className="text-[#F4F2EF] font-mono text-xs">Featured Hero Spotlight</span>
                  </label>
                </div>

                {/* Submit */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#2A2A35]">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-[#1E1E26] hover:bg-[#2A2A35] text-[#8A8A9A] text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-xl bg-[#E8A03A] hover:bg-[#d49030] text-[#0E0E12] text-xs font-semibold shadow-lg shadow-[#E8A03A]/20 disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : editingProduct ? 'Update Figure' : 'Create Figure'}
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
