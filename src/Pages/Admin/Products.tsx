import React, { useState, useEffect, useRef } from 'react'
import { adminApi, storefrontApi } from '@/services/api'
import { AdminPagination, PaginationMeta } from '@/components/AdminPagination'
import { FALLBACK_IMAGE } from '@/lib/images'
import { ProductVariation, ProductImage } from '@/types'
import { CloseIcon } from '@/components/icons'
import { Skeleton } from '@/components/ui/skeleton'
import { RichTextEditor } from '@/components/ui/RichTextEditor'
import { stripHtmlToText } from '@/lib/sanitizeHtml'

interface AdminSeriesItem {
  id: number
  name: string
}

interface AdminCategoryItem {
  id: number
  name: string
}

interface AdminProductRow {
  id: number
  name: string
  series_id?: number
  category_id?: number
  price: number
  compare_price?: number | null
  sku?: string
  stock_qty: number
  short_description?: string
  description?: string
  materials_and_finish?: string | null
  material?: string
  height_cm?: number | null
  weight_kg?: number | null
  is_active: boolean
  is_featured?: boolean
  is_new_arrival?: boolean
  primary_image?: { url?: string } | null
  primary_image_url?: string
  images?: ProductImage[]
  variations?: ProductVariation[]
  series?: AdminSeriesItem | null
}

export const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<AdminProductRow[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [page, setPage] = useState(1)
  const [seriesList, setSeriesList] = useState<AdminSeriesItem[]>([])
  const [categories, setCategories] = useState<AdminCategoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [seriesFilter, setSeriesFilter] = useState('all')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<AdminProductRow | null>(null)

  const [mediaList, setMediaList] = useState<ProductImage[]>([])
  const [variationsList, setVariationsList] = useState<ProductVariation[]>([])
  const [customMediaUrl, setCustomMediaUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [formData, setFormData] = useState({
    name: '',
    series_id: '',
    category_id: '',
    price: '89.99',
    compare_price: '109.99',
    sku: '',
    stock_qty: '10',
    short_description: '',
    description: '',
    materials_and_finish: '',
    material: '8K UV Resin & Hand-Painted Acrylics',
    height_cm: '25.0',
    weight_kg: '0.8',
    is_active: true,
    is_featured: false,
    is_new_arrival: true,
  })
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [errMsg, setErrMsg] = useState('')

  const loadData = async (targetPage = page) => {
    try {
      setLoading(true)
      const [pRes, sRes, cRes] = await Promise.all([
        adminApi.getProducts(targetPage),
        storefrontApi.getSeries(),
        storefrontApi.getCategories(),
      ])
      setProducts(pRes.products || [])
      setPagination(pRes.pagination || null)
      setPage(targetPage)
      setSeriesList(sRes.series || [])
      setCategories(cRes.categories || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData(1)
  }, [])

  const openCreateModal = () => {
    setEditingProduct(null)
    setErrMsg('')
    const code = Math.floor(100 + Math.random() * 900)
    setFormData({
      name: '',
      series_id: seriesList[0]?.id ? String(seriesList[0].id) : '',
      category_id: categories[0]?.id ? String(categories[0].id) : '',
      price: '89.99',
      compare_price: '109.99',
      sku: `PKL-ART-${code}`,
      stock_qty: '10',
      short_description: '',
      description: '',
      materials_and_finish: '',
      material: '8K UV Resin & Hand-Painted Acrylics',
      height_cm: '25.0',
      weight_kg: '0.8',
      is_active: true,
      is_featured: false,
      is_new_arrival: true,
    })
    setMediaList([])
    setVariationsList([
      {
        scale: '1/8',
        scale_label: '1/8 Scale (20-22 cm)',
        height_cm: 21.0,
        price: 89.99,
        compare_price: 109.99,
        sku: `PKL-ART-${code}-18`,
        stock_qty: 6,
        is_default: false,
      },
      {
        scale: '1/6',
        scale_label: '1/6 Scale (30-32 cm)',
        height_cm: 31.5,
        price: 149.99,
        compare_price: 179.99,
        sku: `PKL-ART-${code}-16`,
        stock_qty: 5,
        is_default: true,
      },
      {
        scale: '1/4',
        scale_label: '1/4 Scale (46-50 cm)',
        height_cm: 48.0,
        price: 289.99,
        compare_price: 339.99,
        sku: `PKL-ART-${code}-14`,
        stock_qty: 2,
        is_default: false,
      },
    ])
    setModalOpen(true)
  }

  const openEditModal = (p: AdminProductRow) => {
    setEditingProduct(p)
    setErrMsg('')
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
      materials_and_finish: p.materials_and_finish || '',
      material: p.material || '',
      height_cm: p.height_cm ? String(p.height_cm) : '',
      weight_kg: p.weight_kg ? String(p.weight_kg) : '',
      is_active: Boolean(p.is_active),
      is_featured: Boolean(p.is_featured),
      is_new_arrival: Boolean(p.is_new_arrival),
    })

    if (p.images && p.images.length > 0) {
      setMediaList(
        p.images.map((img, idx) => ({
          id: img.id,
          url: img.url,
          media_type: img.media_type || (img.url?.endsWith('.mp4') ? 'video' : 'image'),
          thumbnail_url: img.thumbnail_url,
          is_primary: Boolean(img.is_primary || idx === 0),
          sort_order: img.sort_order ?? idx,
        }))
      )
    } else if (p.primary_image_url) {
      setMediaList([
        {
          url: p.primary_image_url,
          media_type: 'image',
          is_primary: true,
          sort_order: 0,
        },
      ])
    } else {
      setMediaList([])
    }

    if (p.variations && p.variations.length > 0) {
      setVariationsList(
        p.variations.map((v, idx) => ({
          id: v.id,
          scale: v.scale,
          scale_label: v.scale_label || `${v.scale} Scale`,
          height_cm: v.height_cm,
          price: Number(v.price),
          compare_price: v.compare_price ? Number(v.compare_price) : null,
          sku: v.sku,
          stock_qty: v.stock_qty,
          is_default: Boolean(v.is_default || idx === 0),
          sort_order: v.sort_order ?? idx,
        }))
      )
    } else {
      setVariationsList([
        {
          scale: '1/6',
          scale_label: '1/6 Scale (Standard)',
          height_cm: Number(p.height_cm) || 26.0,
          price: Number(p.price) || 99.99,
          compare_price: p.compare_price ? Number(p.compare_price) : null,
          sku: p.sku || '',
          stock_qty: p.stock_qty || 5,
          is_default: true,
          sort_order: 0,
        },
      ])
    }

    setModalOpen(true)
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const data = new FormData()
        data.append('file', file)
        data.append('folder', 'protokeylabs/products')

        const res = await adminApi.uploadMedia(data)
        if (res.success && res.url) {
          setMediaList((prev) => [
            ...prev,
            {
              url: res.url,
              media_type: res.media_type || (file.type.startsWith('video/') ? 'video' : 'image'),
              thumbnail_url: res.thumbnail_url || res.url,
              is_primary: prev.length === 0,
              sort_order: prev.length,
            },
          ])
        }
      }
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setErrMsg(apiMsg || 'Media upload failed.')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const addManualMedia = () => {
    if (!customMediaUrl.trim()) return
    const isVid =
      customMediaUrl.endsWith('.mp4') || customMediaUrl.endsWith('.webm') || customMediaUrl.includes('/video/')
    setMediaList((prev) => [
      ...prev,
      {
        url: customMediaUrl.trim(),
        media_type: isVid ? 'video' : 'image',
        thumbnail_url: customMediaUrl.trim(),
        is_primary: prev.length === 0,
        sort_order: prev.length,
      },
    ])
    setCustomMediaUrl('')
  }

  const removeMedia = (idx: number) => {
    setMediaList((prev) => {
      const updated = prev.filter((_, i) => i !== idx)
      if (updated.length > 0 && !updated.some((m) => m.is_primary)) {
        updated[0].is_primary = true
      }
      return updated
    })
  }

  const setPrimaryMedia = (idx: number) => {
    setMediaList((prev) =>
      prev.map((m, i) => ({
        ...m,
        is_primary: i === idx,
      }))
    )
  }

  const addVariationPreset = (scaleName: string, approxHeight: number, priceMultiplier: number) => {
    const baseP = parseFloat(formData.price) || 89.99
    const baseC = formData.compare_price ? parseFloat(formData.compare_price) : null

    setVariationsList((prev) => [
      ...prev,
      {
        scale: scaleName,
        scale_label: `${scaleName} Scale (~${approxHeight} cm)`,
        height_cm: approxHeight,
        price: Number((baseP * priceMultiplier).toFixed(2)),
        compare_price: baseC ? Number((baseC * priceMultiplier).toFixed(2)) : null,
        sku: `${formData.sku || 'PKL'}-${scaleName.replace('/', '')}`,
        stock_qty: 5,
        is_default: prev.length === 0,
        sort_order: prev.length,
      },
    ])
  }

  const updateVariation = (index: number, field: keyof ProductVariation, value: unknown) => {
    setVariationsList((prev) =>
      prev.map((item, idx) => {
        if (idx === index) {
          return { ...item, [field]: value }
        }
        if (field === 'is_default' && value === true) {
          return { ...item, is_default: false }
        }
        return item
      })
    )
  }

  const removeVariation = (index: number) => {
    setVariationsList((prev) => {
      const filtered = prev.filter((_, i) => i !== index)
      if (filtered.length > 0 && !filtered.some((v) => v.is_default)) {
        filtered[0].is_default = true
      }
      return filtered
    })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stripHtmlToText(formData.description)) {
      setErrMsg('Full description is required.')
      return
    }
    setSaving(true)
    setErrMsg('')
    try {
      const defaultVar = variationsList.find((v) => v.is_default) || variationsList[0]

      const payload = {
        ...formData,
        price: defaultVar ? defaultVar.price : parseFloat(formData.price),
        compare_price:
          defaultVar?.compare_price ?? (formData.compare_price ? parseFloat(formData.compare_price) : null),
        stock_qty: variationsList.reduce((sum, v) => sum + (v.stock_qty || 0), 0) || parseInt(formData.stock_qty, 10),
        height_cm: defaultVar?.height_cm ?? (formData.height_cm ? parseFloat(formData.height_cm) : null),
        weight_kg: formData.weight_kg ? parseFloat(formData.weight_kg) : null,
        series_id: formData.series_id ? parseInt(formData.series_id, 10) : null,
        category_id: formData.category_id ? parseInt(formData.category_id, 10) : null,
        images: mediaList,
        variations: variationsList,
      }

      if (editingProduct) {
        await adminApi.updateProduct(editingProduct.id, payload)
        setMsg('Figure updated.')
      } else {
        await adminApi.createProduct(payload)
        setMsg('Figure created.')
      }

      setModalOpen(false)
      loadData(page)
      setTimeout(() => setMsg(''), 4000)
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setErrMsg(apiMsg || 'Error saving figure.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number, name: string) => {
    if (confirm(`Archive "${name}"?`)) {
      try {
        await adminApi.deleteProduct(id)
        setMsg('Figure archived.')
        loadData(page)
        setTimeout(() => setMsg(''), 4000)
      } catch {
        setErrMsg('Failed to archive figure.')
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">Catalog</h1>
          <p className="text-sm text-[#A09FA8] mt-1">Figures, media assets, and scale variations</p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-sm cursor-pointer w-fit"
        >
          Add figure
        </button>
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

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search figures by name or SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-sm text-[#F4F2EE] placeholder-[#A09FA8] focus:border-[#E8A03A] outline-none"
        />

        <select
          value={seriesFilter}
          onChange={(e) => setSeriesFilter(e.target.value)}
          className="bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-sm text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
        >
          <option value="all">All series</option>
          {seriesList.map((s) => (
            <option key={s.id} value={String(s.id)}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-[#121212] border border-[#262626] rounded-[10px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#A09FA8]">
            <thead className="bg-[#181818] text-sm text-[#A09FA8] border-b border-[#262626]">
              <tr>
                <th className="py-3 px-4 font-medium">Figure</th>
                <th className="py-3 px-4 font-medium">Series</th>
                <th className="py-3 px-4 font-medium">Price range</th>
                <th className="py-3 px-4 font-medium">Stock</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262626]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-6">
                    <Skeleton className="h-24 w-full" />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-[#A09FA8]">
                    No figures found matching your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const pImg = p.primary_image?.url || p.images?.[0]?.url || FALLBACK_IMAGE
                  const varCount = p.variations?.length || 0

                  const minPrice = p.variations?.length
                    ? Math.min(...p.variations.map((v) => Number(v.price)))
                    : Number(p.price)
                  const maxPrice = p.variations?.length
                    ? Math.max(...p.variations.map((v) => Number(v.price)))
                    : Number(p.price)

                  return (
                    <tr key={p.id} className="hover:bg-[#181818]">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-14 rounded-[6px] bg-[#0A0A0A] border border-[#262626] overflow-hidden shrink-0 flex items-center justify-center">
                            <img src={pImg} alt={p.name} className="w-full h-full object-contain" />
                          </div>
                          <div>
                            <div className="font-medium text-[#F4F2EE]">{p.name}</div>
                            <div className="font-mono text-xs text-[#A09FA8] mt-0.5">
                              SKU: {p.sku || 'N/A'} ({p.images?.length || 1} media)
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-[#F4F2EE]">{p.series?.name || '-'}</td>

                      <td className="py-3.5 px-4 font-mono">
                        <div className="text-[#F4F2EE] font-semibold">
                          {minPrice === maxPrice
                            ? `$${minPrice.toFixed(2)} USD`
                            : `$${minPrice.toFixed(2)} - $${maxPrice.toFixed(2)} USD`}
                        </div>
                        <div className="text-xs text-[#E8A03A] mt-0.5">
                          {varCount > 0 ? `${varCount} scale options` : 'Standard scale'}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono">
                        <span
                          className={
                            p.stock_qty <= 3
                              ? 'text-[#E5605A]'
                              : p.stock_qty <= 8
                              ? 'text-[#E8A03A]'
                              : 'text-[#4CAF7D]'
                          }
                        >
                          {p.stock_qty}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-[6px] text-xs font-mono border bg-[#181818] ${
                            p.is_active
                              ? 'border-[#4CAF7D] text-[#4CAF7D]'
                              : 'border-[#E5605A] text-[#E5605A]'
                          }`}
                        >
                          {p.is_active ? 'Active' : 'Draft'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="px-2.5 py-1 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p.id, p.name)}
                            className="px-2.5 py-1 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#E5605A] hover:border-[#E5605A] cursor-pointer"
                          >
                            Delete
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

      <AdminPagination pagination={pagination} onPageChange={(p) => loadData(p)} itemLabel="figures" />

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#121212] border border-[#262626] rounded-[10px] w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-[#262626] pb-4">
              <div>
                <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">
                  {editingProduct ? 'Edit figure' : 'New figure'}
                </h2>
                <p className="text-sm text-[#A09FA8] mt-0.5">
                  Configure details, media assets, and scale pricing
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-9 h-9 inline-flex items-center justify-center rounded-[6px] bg-[#181818] border border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-base font-semibold text-[#F4F2EE]">Figure details</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-[#A09FA8] block mb-1">Figure title</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Tanjiro Kamado - Hinokami Kagura"
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-sm text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-sm text-[#A09FA8] block mb-1">Base SKU</label>
                    <input
                      type="text"
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                      placeholder="PKL-DS-001"
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-sm font-mono text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-sm text-[#A09FA8] block mb-1">Series</label>
                    <select
                      value={formData.series_id}
                      onChange={(e) => setFormData({ ...formData, series_id: e.target.value })}
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-sm text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                    >
                      <option value="">None</option>
                      {seriesList.map((s) => (
                        <option key={s.id} value={String(s.id)}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-sm text-[#A09FA8] block mb-1">Category</label>
                    <select
                      value={formData.category_id}
                      onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-sm text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                    >
                      <option value="">None</option>
                      {categories.map((c) => (
                        <option key={c.id} value={String(c.id)}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-sm text-[#A09FA8] block mb-1">Short description</label>
                  <input
                    type="text"
                    required
                    value={formData.short_description}
                    onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                    placeholder="Hand-painted 25cm resin statue."
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-sm text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  />
                </div>

                <div>
                  <label className="text-sm text-[#A09FA8] block mb-1">Full description</label>
                  <RichTextEditor
                    value={formData.description}
                    onChange={(html) => setFormData({ ...formData, description: html })}
                    placeholder="Detailed sculpt, base dimensions, and finish notes..."
                    minHeight={140}
                  />
                </div>

                <div>
                  <label className="text-sm text-[#A09FA8] block mb-1">
                    Materials and finish (optional, overrides studio default)
                  </label>
                  <RichTextEditor
                    value={formData.materials_and_finish}
                    onChange={(html) => setFormData({ ...formData, materials_and_finish: html })}
                    placeholder="Leave empty to use default studio Materials and finish from Settings..."
                    minHeight={110}
                  />
                </div>
              </div>

              <div className="border-t border-[#262626] pt-5 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-[#F4F2EE]">Media assets</h3>
                    <p className="text-xs text-[#A09FA8] mt-0.5">
                      Upload photos or videos (.jpg, .png, .webp, .mp4)
                    </p>
                  </div>

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    multiple
                    accept="image/*,video/*"
                    className="hidden"
                  />

                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-[6px] bg-[#181818] border border-[#E8A03A] text-[#E8A03A] text-sm cursor-pointer"
                  >
                    {uploading ? 'Uploading...' : 'Upload files'}
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {mediaList.map((media, idx) => (
                    <div
                      key={idx}
                      className={`relative aspect-[3/4] rounded-[6px] bg-[#0A0A0A] border overflow-hidden flex flex-col items-center justify-center p-1 group ${
                        media.is_primary ? 'border-[#E8A03A]' : 'border-[#262626]'
                      }`}
                    >
                      {media.media_type === 'video' || media.url.endsWith('.mp4') ? (
                        <div className="w-full h-full flex items-center justify-center bg-[#181818] text-[#E8A03A] text-xs font-mono">
                          Video
                        </div>
                      ) : (
                        <img src={media.url} alt="Uploaded" className="w-full h-full object-contain" />
                      )}

                      <div className="absolute top-1 left-1 flex gap-1">
                        {media.is_primary && (
                          <span className="bg-[#E8A03A] text-[#0A0A0A] text-xs font-mono font-bold px-1.5 py-0.5 rounded-[6px]">
                            Cover
                          </span>
                        )}
                      </div>

                      <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-1">
                        {!media.is_primary && (
                          <button
                            type="button"
                            onClick={() => setPrimaryMedia(idx)}
                            className="text-xs font-mono text-[#E8A03A] bg-[#121212] px-2 py-0.5 rounded-[6px] border border-[#262626] cursor-pointer"
                          >
                            Set cover
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeMedia(idx)}
                          className="text-xs px-2 py-0.5 rounded-[6px] bg-[#181818] border border-[#E5605A] text-[#E5605A] cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="Paste direct Cloudinary image or video URL..."
                    value={customMediaUrl}
                    onChange={(e) => setCustomMediaUrl(e.target.value)}
                    className="flex-1 bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-sm text-[#F4F2EE] placeholder-[#A09FA8] focus:border-[#E8A03A] outline-none"
                  />
                  <button
                    type="button"
                    onClick={addManualMedia}
                    className="px-3.5 py-2 rounded-[6px] bg-[#181818] border border-[#262626] text-[#F4F2EE] hover:border-[#E8A03A] text-sm cursor-pointer"
                  >
                    Add URL
                  </button>
                </div>
              </div>

              <div className="border-t border-[#262626] pt-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-[#F4F2EE]">Scale variations</h3>
                    <p className="text-xs text-[#A09FA8] mt-0.5">
                      Define scale options with height, price, and stock
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => addVariationPreset('1/8', 21.0, 1.0)}
                      className="px-2.5 py-1 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] text-xs font-mono cursor-pointer"
                    >
                      + 1/8 (21cm)
                    </button>
                    <button
                      type="button"
                      onClick={() => addVariationPreset('1/6', 31.5, 1.6)}
                      className="px-2.5 py-1 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] text-xs font-mono cursor-pointer"
                    >
                      + 1/6 (31.5cm)
                    </button>
                    <button
                      type="button"
                      onClick={() => addVariationPreset('1/4', 48.0, 3.2)}
                      className="px-2.5 py-1 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] text-xs font-mono cursor-pointer"
                    >
                      + 1/4 (48cm)
                    </button>
                    <button
                      type="button"
                      onClick={() => addVariationPreset('Custom', 25.0, 1.0)}
                      className="px-2.5 py-1 rounded-[6px] bg-[#181818] border border-[#E8A03A] text-[#E8A03A] text-xs font-mono cursor-pointer"
                    >
                      + Custom
                    </button>
                  </div>
                </div>

                <div className="border border-[#262626] rounded-[6px] overflow-x-auto bg-[#0A0A0A]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#181818] text-[#A09FA8] border-b border-[#262626]">
                      <tr>
                        <th className="py-2.5 px-3">Default</th>
                        <th className="py-2.5 px-3">Scale</th>
                        <th className="py-2.5 px-3">Height (cm)</th>
                        <th className="py-2.5 px-3">Price ($ USD)</th>
                        <th className="py-2.5 px-3">Compare ($ USD)</th>
                        <th className="py-2.5 px-3">Stock</th>
                        <th className="py-2.5 px-3">SKU</th>
                        <th className="py-2.5 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#262626]">
                      {variationsList.map((v, idx) => (
                        <tr key={idx}>
                          <td className="py-2 px-3">
                            <input
                              type="radio"
                              name="defaultVariation"
                              checked={Boolean(v.is_default)}
                              onChange={() => updateVariation(idx, 'is_default', true)}
                              className="accent-[#E8A03A] cursor-pointer"
                            />
                          </td>
                          <td className="py-2 px-3">
                            <input
                              type="text"
                              value={v.scale}
                              onChange={(e) => updateVariation(idx, 'scale', e.target.value)}
                              className="w-20 bg-[#181818] border border-[#262626] rounded-[6px] px-2 py-1 text-xs text-[#F4F2EE] font-mono"
                            />
                          </td>
                          <td className="py-2 px-3">
                            <input
                              type="number"
                              step="0.5"
                              value={v.height_cm || ''}
                              onChange={(e) => updateVariation(idx, 'height_cm', parseFloat(e.target.value))}
                              className="w-20 bg-[#181818] border border-[#262626] rounded-[6px] px-2 py-1 text-xs text-[#F4F2EE] font-mono"
                            />
                          </td>
                          <td className="py-2 px-3">
                            <input
                              type="number"
                              step="0.01"
                              value={v.price || ''}
                              onChange={(e) => updateVariation(idx, 'price', parseFloat(e.target.value))}
                              className="w-24 bg-[#181818] border border-[#262626] rounded-[6px] px-2 py-1 text-xs text-[#E8A03A] font-mono font-bold"
                            />
                          </td>
                          <td className="py-2 px-3">
                            <input
                              type="number"
                              step="0.01"
                              value={v.compare_price || ''}
                              onChange={(e) =>
                                updateVariation(
                                  idx,
                                  'compare_price',
                                  e.target.value ? parseFloat(e.target.value) : null
                                )
                              }
                              className="w-24 bg-[#181818] border border-[#262626] rounded-[6px] px-2 py-1 text-xs text-[#A09FA8] font-mono"
                            />
                          </td>
                          <td className="py-2 px-3">
                            <input
                              type="number"
                              value={v.stock_qty || 0}
                              onChange={(e) => updateVariation(idx, 'stock_qty', parseInt(e.target.value, 10))}
                              className="w-16 bg-[#181818] border border-[#262626] rounded-[6px] px-2 py-1 text-xs text-[#F4F2EE] font-mono"
                            />
                          </td>
                          <td className="py-2 px-3">
                            <input
                              type="text"
                              value={v.sku || ''}
                              onChange={(e) => updateVariation(idx, 'sku', e.target.value)}
                              className="w-28 bg-[#181818] border border-[#262626] rounded-[6px] px-2 py-1 text-xs text-[#F4F2EE] font-mono"
                            />
                          </td>
                          <td className="py-2 px-3 text-right">
                            {variationsList.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeVariation(idx)}
                                className="text-[#E5605A] hover:underline cursor-pointer"
                              >
                                Remove
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="border-t border-[#262626] pt-5 space-y-4">
                <h3 className="text-base font-semibold text-[#F4F2EE]">Material and flags</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm text-[#A09FA8] block mb-1">Material</label>
                    <input
                      type="text"
                      value={formData.material}
                      onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-sm text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-[#A09FA8] block mb-1">Net weight (kg)</label>
                    <input
                      type="number"
                      step="0.05"
                      value={formData.weight_kg}
                      onChange={(e) => setFormData({ ...formData, weight_kg: e.target.value })}
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-sm font-mono text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-4 pt-6 text-sm text-[#F4F2EE]">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.is_active}
                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                        className="accent-[#E8A03A]"
                      />
                      Active
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.is_featured}
                        onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                        className="accent-[#E8A03A]"
                      />
                      Featured
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#262626]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-[6px] bg-[#181818] border border-[#262626] text-sm text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-sm cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingProduct ? 'Save changes' : 'Create figure'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
