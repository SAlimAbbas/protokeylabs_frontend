import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles,
  Search,
  Plus,
  Edit2,
  Trash2,
  X,
  Check,
  Image as ImageIcon,
  Video,
  UploadCloud,
  Layers,
  DollarSign,
  AlertCircle,
  TrendingUp,
  Play,
} from 'lucide-react'
import { adminApi, storefrontApi } from '@/services/api'
import { ProductVariation, ProductImage } from '@/types'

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

  // Media & Variation State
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
    material: '8K UV Resin & Hand-Painted Acrylics',
    height_cm: '25.0',
    weight_kg: '0.8',
    is_active: true,
    is_featured: false,
    is_new_arrival: true,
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
      price: '89.99',
      compare_price: '109.99',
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
    })
    setMediaList([
      {
        url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80',
        media_type: 'image',
        is_primary: true,
        sort_order: 0,
      },
    ])
    setVariationsList([
      {
        scale: '1/8',
        scale_label: '1/8 Scale (20-22 cm)',
        height_cm: 21.0,
        price: 89.99,
        compare_price: 109.99,
        sku: `PKL-ART-${Math.floor(100 + Math.random() * 900)}-18`,
        stock_qty: 6,
        is_default: false,
      },
      {
        scale: '1/6',
        scale_label: '1/6 Scale (30-32 cm)',
        height_cm: 31.5,
        price: 149.99,
        compare_price: 179.99,
        sku: `PKL-ART-${Math.floor(100 + Math.random() * 900)}-16`,
        stock_qty: 5,
        is_default: true,
      },
      {
        scale: '1/4',
        scale_label: '1/4 Scale (46-50 cm)',
        height_cm: 48.0,
        price: 289.99,
        compare_price: 339.99,
        sku: `PKL-ART-${Math.floor(100 + Math.random() * 900)}-14`,
        stock_qty: 2,
        is_default: false,
      },
    ])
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
    })

    // Load product media
    if (p.images && p.images.length > 0) {
      setMediaList(
        p.images.map((img: any, idx: number) => ({
          id: img.id,
          url: img.url,
          media_type: img.media_type || (img.url?.endsWith('.mp4') ? 'video' : 'image'),
          thumbnail_url: img.thumbnail_url,
          is_primary: Boolean(img.is_primary || idx === 0),
          sort_order: img.sort_order ?? idx,
        }))
      )
    } else {
      setMediaList([
        {
          url: p.primary_image_url || 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80',
          media_type: 'image',
          is_primary: true,
          sort_order: 0,
        },
      ])
    }

    // Load variations
    if (p.variations && p.variations.length > 0) {
      setVariationsList(
        p.variations.map((v: any, idx: number) => ({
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
          height_cm: parseFloat(p.height_cm) || 26.0,
          price: parseFloat(p.price) || 99.99,
          compare_price: p.compare_price ? parseFloat(p.compare_price) : null,
          sku: p.sku || '',
          stock_qty: parseInt(p.stock_qty, 10) || 5,
          is_default: true,
          sort_order: 0,
        },
      ])
    }

    setModalOpen(true)
  }

  // Cloudinary Upload Widget Trigger (Signed + Unsigned Support)
  const openCloudinaryWidget = async () => {
    try {
      const res = await adminApi.getSettings()
      const cloudName = res?.settings?.cloudinary_cloud_name || 'dkkpqo0w'
      const uploadPreset = res?.settings?.cloudinary_upload_preset || ''
      const apiKey = res?.settings?.cloudinary_api_key || ''

      if ((window as any).cloudinary) {
        const widgetConfig: any = {
          cloudName: cloudName,
          sources: ['local', 'url', 'camera', 'dropbox', 'google_drive', 'istock', 'shutterstock'],
          resourceType: 'auto',
          multiple: true,
          folder: 'protokeylabs/products',
          clientAllowedFormats: ['png', 'jpg', 'jpeg', 'webp', 'mp4', 'mov', 'webm'],
          maxFileSize: 104857600, // 100MB
          styles: {
            palette: {
              window: '#0E0E12',
              windowBorder: '#2A2A34',
              tabIcon: '#E8A03A',
              menuIcons: '#8A8A9A',
              textDark: '#0E0E12',
              textLight: '#FFFFFF',
              link: '#E8A03A',
              action: '#E8A03A',
              inactiveTabIcon: '#8A8A9A',
              error: '#FF7A7A',
              inProgress: '#E8A03A',
              complete: '#4CAF7D',
              sourceBg: '#16161C'
            }
          }
        }

        if (uploadPreset) {
          widgetConfig.uploadPreset = uploadPreset
        } else {
          // Dynamic server-side signature for automatic authorization
          widgetConfig.uploadSignature = (callback: any, paramsToSign: any) => {
            adminApi.getCloudinarySignature(paramsToSign)
              .then((sigRes) => {
                if (sigRes.signature) {
                  callback(sigRes.signature)
                } else {
                  callback(null)
                }
              })
              .catch(() => callback(null))
          }
          if (apiKey) {
            widgetConfig.apiKey = apiKey
          }
        }

        const myWidget = (window as any).cloudinary.createUploadWidget(
          widgetConfig,
          (error: any, result: any) => {
            if (!error && result && result.event === 'success') {
              const info = result.info
              const isVid = info.resource_type === 'video' || info.format === 'mp4' || info.format === 'mov'
              setMediaList((prev) => [
                ...prev,
                {
                  url: info.secure_url,
                  media_type: isVid ? 'video' : 'image',
                  thumbnail_url: info.thumbnail_url || (isVid ? info.secure_url.replace(/\.[^.]+$/, '.jpg') : info.secure_url),
                  is_primary: prev.length === 0,
                  sort_order: prev.length,
                },
              ])
            }
          }
        )
        myWidget.open()
      } else {
        fileInputRef.current?.click()
      }
    } catch (e) {
      fileInputRef.current?.click()
    }
  }

  // Cloudinary File Upload Handler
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
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Media upload failed.')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const addManualMedia = () => {
    if (!customMediaUrl.trim()) return
    const isVid = customMediaUrl.endsWith('.mp4') || customMediaUrl.endsWith('.webm') || customMediaUrl.includes('/video/')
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

  // Variation Handlers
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

  const updateVariation = (index: number, field: keyof ProductVariation, value: any) => {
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
    setSaving(true)
    try {
      const defaultVar = variationsList.find((v) => v.is_default) || variationsList[0]

      const payload = {
        ...formData,
        price: defaultVar ? defaultVar.price : parseFloat(formData.price),
        compare_price: defaultVar?.compare_price ?? (formData.compare_price ? parseFloat(formData.compare_price) : null),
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
        setMsg('Figure, media gallery, and scale variations updated!')
      } else {
        await adminApi.createProduct(payload)
        setMsg('New figure sculpt and dynamic variations published!')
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
          <p className="text-xs font-mono text-[#8A8A9A] mt-1">SCALE VARIATIONS, MULTI-MEDIA CLOUDINARY UPLOADS & CATALOG</p>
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
            placeholder="Search figures by sculpt name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#16161C] border border-[#2A2A34] rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-[#8A8A9A] focus:border-[#E8A03A] outline-none"
          />
        </div>

        <select
          value={seriesFilter}
          onChange={(e) => setSeriesFilter(e.target.value)}
          className="bg-[#16161C] border border-[#2A2A34] rounded-xl px-3 py-2 text-xs text-white focus:border-[#E8A03A] outline-none"
        >
          <option value="all">All Anime Franchises</option>
          {seriesList.map((s) => (
            <option key={s.id} value={String(s.id)}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Products Table */}
      <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#8A8A9A]">
            <thead className="bg-[#12121A] text-[10px] uppercase font-mono tracking-wider text-[#8A8A9A] border-b border-[#2A2A34]">
              <tr>
                <th className="py-3 px-4">Figure & Media</th>
                <th className="py-3 px-4">Franchise</th>
                <th className="py-3 px-4">Scale Variations & Price</th>
                <th className="py-3 px-4">Total Stock</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2A34]/50">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs font-mono text-[#8A8A9A]">
                    Fetching figure sculpts from database...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs font-mono text-[#8A8A9A]">
                    No collectible figures found matching your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const pImg =
                    p.primary_image?.url ||
                    p.images?.[0]?.url ||
                    'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=200&auto=format&fit=crop&q=80'
                  const varCount = p.variations?.length || 0
                  const hasVideo = p.images?.some((img: any) => img.media_type === 'video' || img.url?.endsWith('.mp4'))

                  const minPrice = p.variations?.length
                    ? Math.min(...p.variations.map((v: any) => Number(v.price)))
                    : Number(p.price)
                  const maxPrice = p.variations?.length
                    ? Math.max(...p.variations.map((v: any) => Number(v.price)))
                    : Number(p.price)

                  return (
                    <tr key={p.id} className="hover:bg-[#1C1C24] transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-14 rounded-lg bg-[#0E0E12] border border-[#2A2A34] overflow-hidden shrink-0 flex items-center justify-center">
                            <img src={pImg} alt={p.name} className="w-full h-full object-contain" />
                            {hasVideo && (
                              <div className="absolute bottom-0.5 right-0.5 bg-[#E8A03A] text-[#0E0E12] rounded p-0.5">
                                <Video className="w-2.5 h-2.5" />
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-white text-sm">{p.name}</div>
                            <div className="font-mono text-[10px] text-[#8A8A9A] mt-0.5">
                              SKU: {p.sku || 'N/A'} • {p.images?.length || 1} Media File(s)
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        {p.series ? (
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono border"
                            style={{
                              borderColor: `${p.series.accent_color || '#E8A03A'}40`,
                              backgroundColor: `${p.series.accent_color || '#E8A03A'}15`,
                              color: p.series.accent_color || '#E8A03A',
                            }}
                          >
                            {p.series.name}
                          </span>
                        ) : (
                          <span className="text-[#8A8A9A]">—</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 font-mono">
                        <div className="text-white font-semibold">
                          {minPrice === maxPrice ? `$${minPrice.toFixed(2)}` : `$${minPrice.toFixed(2)} – $${maxPrice.toFixed(2)}`}
                        </div>
                        <div className="text-[10px] text-[#8A8A9A] mt-0.5">
                          {varCount > 0 ? (
                            <span className="text-[#E8A03A]">{varCount} Scale Option(s)</span>
                          ) : (
                            <span>1 Scale Standard</span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono">
                        <span
                          className={`font-semibold ${
                            p.stock_qty <= 3 ? 'text-[#FF7A7A]' : p.stock_qty <= 8 ? 'text-[#E8A03A]' : 'text-[#4CAF7D]'
                          }`}
                        >
                          {p.stock_qty} pcs
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${
                            p.is_active
                              ? 'bg-[#4CAF7D]/10 border-[#4CAF7D]/30 text-[#4CAF7D]'
                              : 'bg-[#FF7A7A]/10 border-[#FF7A7A]/30 text-[#FF7A7A]'
                          }`}
                        >
                          {p.is_active ? 'Active' : 'Draft'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditModal(p)}
                            className="p-1.5 rounded-lg bg-[#2A2A34] text-[#8A8A9A] hover:text-[#E8A03A] hover:bg-[#3A3A48] transition-colors cursor-pointer"
                            title="Edit figure & variations"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id, p.name)}
                            className="p-1.5 rounded-lg bg-[#2A2A34] text-[#8A8A9A] hover:text-[#FF7A7A] hover:bg-[#3A3A48] transition-colors cursor-pointer"
                            title="Archive figure"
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

      {/* Product & Variations Create/Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#16161C] border border-[#2A2A34] rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#2A2A34] pb-4">
                <div>
                  <h3 className="font-serif text-xl font-bold text-white uppercase">
                    {editingProduct ? 'Edit Figure Sculpt & Variations' : 'Create New Collectible Figure'}
                  </h3>
                  <p className="text-xs font-mono text-[#8A8A9A] mt-0.5">
                    Configure high-res media, 3D scale ratios, and dynamic tier pricing
                  </p>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-2 rounded-xl bg-[#0E0E12] border border-[#2A2A34] text-[#8A8A9A] hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-6">
                {/* 1. Basic Details */}
                <div className="space-y-4">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-[#E8A03A] flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5" /> Figure Overview
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-mono text-[#8A8A9A] block mb-1">Figure Title *</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Tanjiro Kamado — Hinokami Kagura"
                        className="w-full bg-[#0E0E12] border border-[#2A2A34] rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#E8A03A] outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-mono text-[#8A8A9A] block mb-1">Base SKU</label>
                      <input
                        type="text"
                        value={formData.sku}
                        onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                        placeholder="PKL-DS-001"
                        className="w-full bg-[#0E0E12] border border-[#2A2A34] rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#E8A03A] outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-mono text-[#8A8A9A] block mb-1">Anime / Game Franchise</label>
                      <select
                        value={formData.series_id}
                        onChange={(e) => setFormData({ ...formData, series_id: e.target.value })}
                        className="w-full bg-[#0E0E12] border border-[#2A2A34] rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#E8A03A] outline-none"
                      >
                        <option value="">No franchise selected</option>
                        {seriesList.map((s) => (
                          <option key={s.id} value={String(s.id)}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] font-mono text-[#8A8A9A] block mb-1">Taxonomy Category</label>
                      <select
                        value={formData.category_id}
                        onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                        className="w-full bg-[#0E0E12] border border-[#2A2A34] rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#E8A03A] outline-none"
                      >
                        <option value="">No category selected</option>
                        {categories.map((c) => (
                          <option key={c.id} value={String(c.id)}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-mono text-[#8A8A9A] block mb-1">Short Showcase Description *</label>
                    <input
                      type="text"
                      required
                      value={formData.short_description}
                      onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                      placeholder="Hand-painted 25cm resin statue with flame dragon resin effect."
                      className="w-full bg-[#0E0E12] border border-[#2A2A34] rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#E8A03A] outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-mono text-[#8A8A9A] block mb-1">Full Sculpt & Paintwork Lore</label>
                    <textarea
                      rows={3}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Detailed lore, base dimensions, and resin curing technique..."
                      className="w-full bg-[#0E0E12] border border-[#2A2A34] rounded-xl p-3 text-xs text-white focus:border-[#E8A03A] outline-none"
                    />
                  </div>
                </div>

                {/* 2. Cloudinary Media Uploader (Images & Videos) */}
                <div className="border-t border-[#2A2A34] pt-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-mono text-xs uppercase tracking-wider text-[#E8A03A] flex items-center gap-2">
                        <UploadCloud className="w-3.5 h-3.5" /> Cloudinary Media Assets (Images & Videos)
                      </h4>
                      <p className="text-[11px] text-[#8A8A9A] mt-0.5">
                        Upload high-resolution photography, 360 turnaround reels, and teaser clips (.jpg, .png, .webp, .mp4, .mov)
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

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={openCloudinaryWidget}
                        className="px-3.5 py-2 rounded-xl bg-[#0070F3]/20 border border-[#0070F3]/50 text-[#00B0FF] font-mono text-xs flex items-center gap-2 hover:bg-[#0070F3]/30 transition-colors cursor-pointer shadow-[0_0_12px_rgba(0,112,243,0.2)]"
                      >
                        <UploadCloud className="w-4 h-4 text-[#00B0FF]" />
                        <span>Cloudinary Widget</span>
                      </button>

                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3.5 py-2 rounded-xl bg-[#E8A03A]/15 border border-[#E8A03A]/40 text-[#E8A03A] font-mono text-xs flex items-center gap-2 hover:bg-[#E8A03A]/25 transition-colors cursor-pointer"
                      >
                        <UploadCloud className="w-4 h-4" />
                        <span>{uploading ? 'Uploading via SDK...' : 'Upload Files'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Media Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                    {mediaList.map((media, idx) => (
                      <div
                        key={idx}
                        className={`relative aspect-[3/4] rounded-xl bg-[#0E0E12] border-2 overflow-hidden flex flex-col items-center justify-center p-1 group ${
                          media.is_primary ? 'border-[#E8A03A]' : 'border-[#2A2A34]'
                        }`}
                      >
                        {media.media_type === 'video' || media.url.endsWith('.mp4') ? (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-[#12121A] text-[#E8A03A]">
                            <Video className="w-6 h-6 mb-1" />
                            <span className="text-[8px] font-mono">VIDEO REEL</span>
                          </div>
                        ) : (
                          <img src={media.url} alt="Uploaded" className="w-full h-full object-contain" />
                        )}

                        {/* Badges */}
                        <div className="absolute top-1 left-1 flex gap-1">
                          {media.is_primary && (
                            <span className="bg-[#E8A03A] text-[#0E0E12] text-[8px] font-mono font-bold px-1.5 py-0.5 rounded">
                              COVER
                            </span>
                          )}
                          <span className="bg-[#16161C]/90 text-[#8A8A9A] text-[8px] font-mono px-1 rounded uppercase">
                            {media.media_type || 'IMG'}
                          </span>
                        </div>

                        {/* Controls */}
                        <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-1">
                          {!media.is_primary && (
                            <button
                              type="button"
                              onClick={() => setPrimaryMedia(idx)}
                              className="text-[9px] font-mono text-[#E8A03A] bg-[#0E0E12] px-2 py-0.5 rounded border border-[#E8A03A]/40 hover:bg-[#E8A03A] hover:text-[#0E0E12] transition-colors cursor-pointer"
                            >
                              Make Cover
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => removeMedia(idx)}
                            className="p-1 rounded bg-[#FF7A7A]/20 text-[#FF7A7A] hover:bg-[#FF7A7A] hover:text-white transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Manual URL Input Fallback */}
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="Or paste direct Cloudinary / S3 Image or Video URL..."
                      value={customMediaUrl}
                      onChange={(e) => setCustomMediaUrl(e.target.value)}
                      className="flex-1 bg-[#0E0E12] border border-[#2A2A34] rounded-xl px-3.5 py-2 text-xs text-white placeholder-[#8A8A9A] focus:border-[#E8A03A] outline-none"
                    />
                    <button
                      type="button"
                      onClick={addManualMedia}
                      className="px-3.5 py-2 rounded-xl bg-[#2A2A34] text-white hover:bg-[#3A3A48] text-xs font-mono transition-colors cursor-pointer"
                    >
                      + Add URL
                    </button>
                  </div>
                </div>

                {/* 3. Dynamic Scale & Height Variations with Pricing */}
                <div className="border-t border-[#2A2A34] pt-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="font-mono text-xs uppercase tracking-wider text-[#E8A03A] flex items-center gap-2">
                        <Layers className="w-3.5 h-3.5" /> Dynamic Scale & Height Variations with Custom Pricing
                      </h4>
                      <p className="text-[11px] text-[#8A8A9A] mt-0.5">
                        Define multiple scale options (e.g. 1/8, 1/6, 1/4) with their own height, price, and stock
                      </p>
                    </div>

                    {/* Quick Scale Presets */}
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => addVariationPreset('1/8', 21.0, 1.0)}
                        className="px-2.5 py-1 rounded-lg bg-[#2A2A34] hover:bg-[#3A3A48] text-[#F4F2EE] text-[10px] font-mono transition-colors cursor-pointer"
                      >
                        + 1/8 (21cm)
                      </button>
                      <button
                        type="button"
                        onClick={() => addVariationPreset('1/6', 31.5, 1.6)}
                        className="px-2.5 py-1 rounded-lg bg-[#2A2A34] hover:bg-[#3A3A48] text-[#F4F2EE] text-[10px] font-mono transition-colors cursor-pointer"
                      >
                        + 1/6 (31.5cm)
                      </button>
                      <button
                        type="button"
                        onClick={() => addVariationPreset('1/4', 48.0, 3.2)}
                        className="px-2.5 py-1 rounded-lg bg-[#2A2A34] hover:bg-[#3A3A48] text-[#F4F2EE] text-[10px] font-mono transition-colors cursor-pointer"
                      >
                        + 1/4 (48cm)
                      </button>
                      <button
                        type="button"
                        onClick={() => addVariationPreset('Custom', 25.0, 1.0)}
                        className="px-2.5 py-1 rounded-lg bg-[#E8A03A]/20 text-[#E8A03A] hover:bg-[#E8A03A]/30 text-[10px] font-mono transition-colors cursor-pointer"
                      >
                        + Custom Scale
                      </button>
                    </div>
                  </div>

                  {/* Variations Table */}
                  <div className="border border-[#2A2A34] rounded-xl overflow-hidden bg-[#0E0E12]">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#12121A] text-[10px] uppercase font-mono text-[#8A8A9A] border-b border-[#2A2A34]">
                        <tr>
                          <th className="py-2.5 px-3">Default</th>
                          <th className="py-2.5 px-3">Scale (e.g. 1/6)</th>
                          <th className="py-2.5 px-3">Height (CM)</th>
                          <th className="py-2.5 px-3">Price ($)</th>
                          <th className="py-2.5 px-3">Compare ($)</th>
                          <th className="py-2.5 px-3">Stock</th>
                          <th className="py-2.5 px-3">SKU</th>
                          <th className="py-2.5 px-3 text-right"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#2A2A34]">
                        {variationsList.map((v, idx) => (
                          <tr key={idx} className="hover:bg-[#16161C]">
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
                                placeholder="1/6"
                                className="w-20 bg-[#16161C] border border-[#2A2A34] rounded-lg px-2 py-1 text-xs text-white font-mono"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <input
                                type="number"
                                step="0.5"
                                value={v.height_cm || ''}
                                onChange={(e) => updateVariation(idx, 'height_cm', parseFloat(e.target.value))}
                                placeholder="31.5"
                                className="w-20 bg-[#16161C] border border-[#2A2A34] rounded-lg px-2 py-1 text-xs text-white font-mono"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <input
                                type="number"
                                step="0.01"
                                value={v.price || ''}
                                onChange={(e) => updateVariation(idx, 'price', parseFloat(e.target.value))}
                                placeholder="149.99"
                                className="w-24 bg-[#16161C] border border-[#2A2A34] rounded-lg px-2 py-1 text-xs text-[#E8A03A] font-mono font-bold"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <input
                                type="number"
                                step="0.01"
                                value={v.compare_price || ''}
                                onChange={(e) => updateVariation(idx, 'compare_price', e.target.value ? parseFloat(e.target.value) : null)}
                                placeholder="179.99"
                                className="w-24 bg-[#16161C] border border-[#2A2A34] rounded-lg px-2 py-1 text-xs text-[#8A8A9A] font-mono"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <input
                                type="number"
                                value={v.stock_qty || 0}
                                onChange={(e) => updateVariation(idx, 'stock_qty', parseInt(e.target.value, 10))}
                                className="w-16 bg-[#16161C] border border-[#2A2A34] rounded-lg px-2 py-1 text-xs text-white font-mono"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <input
                                type="text"
                                value={v.sku || ''}
                                onChange={(e) => updateVariation(idx, 'sku', e.target.value)}
                                placeholder="PKL-DS-001-16"
                                className="w-28 bg-[#16161C] border border-[#2A2A34] rounded-lg px-2 py-1 text-xs text-white font-mono"
                              />
                            </td>
                            <td className="py-2 px-3 text-right">
                              {variationsList.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeVariation(idx)}
                                  className="p-1 text-[#FF7A7A] hover:bg-[#FF7A7A]/20 rounded cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 4. Physical Specs & Studio Flags */}
                <div className="border-t border-[#2A2A34] pt-5 space-y-4">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-[#E8A03A]">Studio Material & Flags</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-[11px] font-mono text-[#8A8A9A] block mb-1">Casting Material</label>
                      <input
                        type="text"
                        value={formData.material}
                        onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                        className="w-full bg-[#0E0E12] border border-[#2A2A34] rounded-xl px-3.5 py-2 text-xs text-white focus:border-[#E8A03A] outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-mono text-[#8A8A9A] block mb-1">Net Weight (KG)</label>
                      <input
                        type="number"
                        step="0.05"
                        value={formData.weight_kg}
                        onChange={(e) => setFormData({ ...formData, weight_kg: e.target.value })}
                        className="w-full bg-[#0E0E12] border border-[#2A2A34] rounded-xl px-3.5 py-2 text-xs text-white focus:border-[#E8A03A] outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-4 pt-6">
                      <label className="flex items-center gap-2 text-xs text-white cursor-pointer font-mono">
                        <input
                          type="checkbox"
                          checked={formData.is_active}
                          onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                          className="rounded accent-[#E8A03A]"
                        />
                        Active in Store
                      </label>
                      <label className="flex items-center gap-2 text-xs text-white cursor-pointer font-mono">
                        <input
                          type="checkbox"
                          checked={formData.is_featured}
                          onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                          className="rounded accent-[#E8A03A]"
                        />
                        Featured
                      </label>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#2A2A34]">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-[#2A2A34] text-[#8A8A9A] hover:text-white text-xs font-mono transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#E8A03A] to-[#d49030] text-[#0E0E12] font-semibold text-xs transition-all shadow-md shadow-[#E8A03A]/20 cursor-pointer"
                  >
                    {saving ? 'Saving to Database...' : editingProduct ? 'Update Figure & Variations' : 'Publish Figure Sculpt'}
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
