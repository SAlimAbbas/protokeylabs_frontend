import React, { useState, useEffect, useRef } from 'react'
import { adminApi, storefrontApi } from '@/services/api'
import { AdminPagination, PaginationMeta } from '@/components/AdminPagination'
import { FALLBACK_IMAGE } from '@/lib/images'
import { formatConvertedAmount } from '@/lib/money'
import { ProductVariation, ProductImage } from '@/types'
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '@/components/icons'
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
  price_inr?: number | null
  compare_price_inr?: number | null
  sku?: string
  stock_qty: number
  estimated_weeks_min?: number | null
  estimated_weeks_max?: number | null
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

interface AdminVariationItem extends ProductVariation {
  floor_price_inr?: number | null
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
  const [inrRate, setInrRate] = useState<number>(85)

  const [mediaList, setMediaList] = useState<ProductImage[]>([])
  const [draggingMediaIdx, setDraggingMediaIdx] = useState<number | null>(null)
  const [variationsList, setVariationsList] = useState<AdminVariationItem[]>([])
  const [mappingVarIdx, setMappingVarIdx] = useState<number | null>(null)
  const [customMediaUrl, setCustomMediaUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [formData, setFormData] = useState({
    name: '',
    series_id: '',
    category_id: '',
    price_inr: '7500',
    compare_price_inr: '9000',
    sku: '',
    stock_qty: '10',
    estimated_weeks_min: '4',
    estimated_weeks_max: '8',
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
      if (pRes.inr_rate && Number(pRes.inr_rate) > 0) {
        setInrRate(Number(pRes.inr_rate))
      }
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

  const toInr = (usd?: number | null, savedInr?: number | null) => {
    if (savedInr !== undefined && savedInr !== null) return Number(Number(savedInr).toFixed(2))
    if (usd === undefined || usd === null) return 0
    return Number((Number(usd) * inrRate).toFixed(2))
  }

  const openCreateModal = () => {
    setEditingProduct(null)
    setMappingVarIdx(null)
    setErrMsg('')
    const code = Math.floor(100 + Math.random() * 900)
    setFormData({
      name: '',
      series_id: seriesList[0]?.id ? String(seriesList[0].id) : '',
      category_id: categories[0]?.id ? String(categories[0].id) : '',
      price_inr: '7500',
      compare_price_inr: '9000',
      sku: `PKL-ART-${code}`,
      stock_qty: '10',
      estimated_weeks_min: '4',
      estimated_weeks_max: '8',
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
        version: 'Standard',
        height_cm: 21.0,
        price: Number((7500 / inrRate).toFixed(2)),
        compare_price: Number((9000 / inrRate).toFixed(2)),
        price_inr: 7500,
        compare_price_inr: 9000,
        sku: `PKL-ART-${code}-18`,
        stock_qty: 6,
        is_default: false,
        image_urls: [],
      },
      {
        scale: '1/6',
        scale_label: '1/6 Scale (30-32 cm)',
        version: 'Standard',
        height_cm: 31.5,
        price: Number((12500 / inrRate).toFixed(2)),
        compare_price: Number((15000 / inrRate).toFixed(2)),
        price_inr: 12500,
        compare_price_inr: 15000,
        sku: `PKL-ART-${code}-16`,
        stock_qty: 5,
        is_default: true,
        image_urls: [],
      },
      {
        scale: '1/4',
        scale_label: '1/4 Scale (46-50 cm)',
        version: 'Standard',
        height_cm: 48.0,
        price: Number((24000 / inrRate).toFixed(2)),
        compare_price: Number((28500 / inrRate).toFixed(2)),
        price_inr: 24000,
        compare_price_inr: 28500,
        sku: `PKL-ART-${code}-14`,
        stock_qty: 2,
        is_default: false,
        image_urls: [],
      },
    ])
    setModalOpen(true)
  }

  const openEditModal = (p: AdminProductRow) => {
    setEditingProduct(p)
    setMappingVarIdx(null)
    setErrMsg('')
    const baseInr = toInr(p.price, p.price_inr)
    const compareInr =
      p.compare_price_inr !== undefined && p.compare_price_inr !== null
        ? Number(p.compare_price_inr)
        : p.compare_price
        ? Math.round(Number(p.compare_price) * inrRate)
        : null

    setFormData({
      name: p.name || '',
      series_id: p.series_id ? String(p.series_id) : '',
      category_id: p.category_id ? String(p.category_id) : '',
      price_inr: String(baseInr || ''),
      compare_price_inr: compareInr ? String(compareInr) : '',
      sku: p.sku || '',
      stock_qty: String(p.stock_qty || 0),
      estimated_weeks_min: String(p.estimated_weeks_min ?? 4),
      estimated_weeks_max: String(p.estimated_weeks_max ?? 8),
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
        p.variations.map((v, idx) => {
          const vInr = toInr(v.price, v.price_inr)
          const vCompInr =
            v.compare_price_inr !== undefined && v.compare_price_inr !== null
              ? Number(v.compare_price_inr)
              : v.compare_price
              ? Math.round(Number(v.compare_price) * inrRate)
              : null
          return {
            id: v.id,
            scale: v.scale,
            scale_label: v.scale_label || `${v.scale} Scale`,
            version: v.version || '',
            height_cm: v.height_cm,
            price: Number(v.price),
            compare_price: v.compare_price ? Number(v.compare_price) : null,
            price_inr: vInr,
            compare_price_inr: vCompInr,
            floor_price_inr: vInr,
            sku: v.sku,
            stock_qty: v.stock_qty,
            is_default: Boolean(v.is_default || idx === 0),
            sort_order: v.sort_order ?? idx,
            image_urls: Array.isArray(v.image_urls) ? v.image_urls : [],
          }
        })
      )
    } else {
      setVariationsList([
        {
          scale: '1/6',
          scale_label: '1/6 Scale (Standard)',
          version: '',
          height_cm: Number(p.height_cm) || 26.0,
          price: Number(p.price) || 99.99,
          compare_price: p.compare_price ? Number(p.compare_price) : null,
          price_inr: baseInr || 8500,
          compare_price_inr: compareInr,
          floor_price_inr: baseInr || null,
          sku: p.sku || '',
          stock_qty: p.stock_qty || 5,
          is_default: true,
          sort_order: 0,
          image_urls: [],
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
    const removedUrl = mediaList[idx]?.url
    setMediaList((prev) => {
      const updated = prev
        .filter((_, i) => i !== idx)
        .map((m, i) => ({ ...m, is_primary: i === 0, sort_order: i }))
      return updated
    })
    if (removedUrl) {
      setVariationsList((prev) =>
        prev.map((v) => ({
          ...v,
          image_urls: (v.image_urls || []).filter((u) => u !== removedUrl),
        }))
      )
    }
  }

  const reorderMedia = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || toIdx < 0 || toIdx >= mediaList.length) return
    setMediaList((prev) => {
      const copy = [...prev]
      const [moved] = copy.splice(fromIdx, 1)
      copy.splice(toIdx, 0, moved)
      return copy.map((m, i) => ({ ...m, is_primary: i === 0, sort_order: i }))
    })
  }

  const addVersionPreset = (versionName: string, extraInr = 0) => {
    const defaultVar = variationsList.find((v) => v.is_default) || variationsList[0]
    const baseScale = defaultVar?.scale || '1/6'
    const baseHeight = defaultVar?.height_cm || 31.5
    const baseInr = Number(defaultVar?.price_inr ?? (parseFloat(formData.price_inr) || 7500))
    const baseCompInr = defaultVar?.compare_price_inr ?? (formData.compare_price_inr ? parseFloat(formData.compare_price_inr) : null)
    const nextPriceInr = Number((baseInr + extraInr).toFixed(2))
    const nextCompInr = baseCompInr ? Number((Number(baseCompInr) + extraInr).toFixed(2)) : null
    const verCode = versionName.slice(0, 5).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'VER'

    setVariationsList((prev) => [
      ...prev,
      {
        scale: baseScale,
        scale_label: `${baseScale} Scale (~${baseHeight} cm)`,
        version: versionName,
        height_cm: baseHeight,
        price: Number((nextPriceInr / inrRate).toFixed(2)),
        compare_price: nextCompInr ? Number((nextCompInr / inrRate).toFixed(2)) : null,
        price_inr: nextPriceInr,
        compare_price_inr: nextCompInr,
        sku: `${formData.sku || 'PKL'}-${baseScale.replace('/', '')}-${verCode}`,
        stock_qty: 5,
        is_default: prev.length === 0,
        sort_order: prev.length,
        image_urls: [],
      },
    ])
  }

  const setPrimaryMedia = (idx: number) => {
    reorderMedia(idx, 0)
  }

  const addVariationPreset = (scaleName: string, approxHeight: number, priceMultiplier: number, versionName = '') => {
    const baseInr = parseFloat(formData.price_inr) || 7500
    const baseCompInr = formData.compare_price_inr ? parseFloat(formData.compare_price_inr) : null
    const nextPriceInr = Math.round(baseInr * priceMultiplier)
    const nextCompInr = baseCompInr ? Math.round(baseCompInr * priceMultiplier) : null

    setVariationsList((prev) => [
      ...prev,
      {
        scale: scaleName,
        scale_label: `${scaleName} Scale (~${approxHeight} cm)`,
        version: versionName,
        height_cm: approxHeight,
        price: Number((nextPriceInr / inrRate).toFixed(2)),
        compare_price: nextCompInr ? Number((nextCompInr / inrRate).toFixed(2)) : null,
        price_inr: nextPriceInr,
        compare_price_inr: nextCompInr,
        sku: `${formData.sku || 'PKL'}-${scaleName.replace('/', '')}${versionName ? '-' + versionName.slice(0, 4).toUpperCase().replace(/[^A-Z0-9]/g, '') : ''}`,
        stock_qty: 5,
        is_default: prev.length === 0,
        sort_order: prev.length,
        image_urls: [],
      },
    ])
  }

  const updateVariation = (index: number, field: keyof AdminVariationItem, value: unknown) => {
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

  const toggleVariationImage = (varIndex: number, url: string) => {
    setVariationsList((prev) =>
      prev.map((v, idx) => {
        if (idx !== varIndex) return v
        const current = v.image_urls || []
        const exists = current.includes(url)
        return {
          ...v,
          image_urls: exists ? current.filter((u) => u !== url) : [...current, url],
        }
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
    if (mappingVarIdx === index) setMappingVarIdx(null)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stripHtmlToText(formData.description)) {
      setErrMsg('Full description is required.')
      return
    }
    const wMin = parseInt(formData.estimated_weeks_min || '4', 10)
    const wMax = parseInt(formData.estimated_weeks_max || '8', 10)
    if (wMin < 1 || wMax < wMin) {
      setErrMsg('Estimated delivery max weeks must be greater than or equal to min weeks.')
      return
    }

    // Client-side guard matching server INR price floor rule
    for (let i = 0; i < variationsList.length; i++) {
      const v = variationsList[i]
      const vInr = Number(v.price_inr ?? 0)
      if (v.floor_price_inr && vInr + 0.01 < v.floor_price_inr) {
        setErrMsg(
          `Variation "${v.scale}${v.version ? ' ' + v.version : ''}" cannot be priced below ${formatConvertedAmount(
            v.floor_price_inr,
            'INR'
          )} (saved prices can only stay the same or increase).`
        )
        return
      }
    }

    setSaving(true)
    setErrMsg('')
    try {
      const defaultVar = variationsList.find((v) => v.is_default) || variationsList[0]
      const basePriceInr = defaultVar
        ? Number(defaultVar.price_inr || 0)
        : parseFloat(formData.price_inr) || 0
      const baseCompareInr =
        defaultVar?.compare_price_inr ??
        (formData.compare_price_inr ? parseFloat(formData.compare_price_inr) : null)

      const payload = {
        ...formData,
        price_inr: basePriceInr,
        compare_price_inr: baseCompareInr,
        price: Number((basePriceInr / inrRate).toFixed(2)),
        compare_price: baseCompareInr ? Number((baseCompareInr / inrRate).toFixed(2)) : null,
        estimated_weeks_min: wMin,
        estimated_weeks_max: wMax,
        stock_qty: variationsList.reduce((sum, v) => sum + (v.stock_qty || 0), 0) || parseInt(formData.stock_qty, 10),
        height_cm: defaultVar?.height_cm ?? (formData.height_cm ? parseFloat(formData.height_cm) : null),
        weight_kg: formData.weight_kg ? parseFloat(formData.weight_kg) : null,
        series_id: formData.series_id ? parseInt(formData.series_id, 10) : null,
        category_id: formData.category_id ? parseInt(formData.category_id, 10) : null,
        images: mediaList.map((m, idx) => ({ ...m, is_primary: idx === 0, sort_order: idx })),
        variations: variationsList.map((v, idx) => {
          const vInr = Number(v.price_inr ?? 0)
          const vCompInr = v.compare_price_inr ? Number(v.compare_price_inr) : null
          return {
            id: v.id,
            scale: v.scale,
            scale_label: v.scale_label || `${v.scale} Scale`,
            version: v.version?.trim() || null,
            height_cm: v.height_cm,
            price_inr: vInr,
            compare_price_inr: vCompInr,
            price: Number((vInr / inrRate).toFixed(2)),
            compare_price: vCompInr ? Number((vCompInr / inrRate).toFixed(2)) : null,
            sku: v.sku,
            stock_qty: v.stock_qty,
            is_default: Boolean(v.is_default || idx === 0),
            image_urls: v.image_urls || [],
          }
        }),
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
      const errObj = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } }
      const firstErr = errObj?.response?.data?.errors
        ? Object.values(errObj.response.data.errors)[0]?.[0]
        : null
      setErrMsg(firstErr || errObj?.response?.data?.message || 'Error saving figure.')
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

                  const minInr = p.variations?.length
                    ? Math.min(...p.variations.map((v) => toInr(v.price, v.price_inr)))
                    : toInr(p.price, p.price_inr)
                  const maxInr = p.variations?.length
                    ? Math.max(...p.variations.map((v) => toInr(v.price, v.price_inr)))
                    : toInr(p.price, p.price_inr)
                  const minUsd = p.variations?.length
                    ? Math.min(...p.variations.map((v) => Number(v.price)))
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
                              SKU: {p.sku || 'N/A'} · {p.images?.length || 1} media · Est.{' '}
                              {p.estimated_weeks_min ?? 4}-{p.estimated_weeks_max ?? 8} weeks
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-[#F4F2EE]">{p.series?.name || '-'}</td>

                      <td className="py-3.5 px-4 font-mono">
                        <div className="text-[#F4F2EE] font-semibold">
                          {minInr === maxInr
                            ? formatConvertedAmount(minInr, 'INR')
                            : `${formatConvertedAmount(minInr, 'INR')} - ${formatConvertedAmount(maxInr, 'INR')}`}
                        </div>
                        <div className="text-xs text-[#A09FA8] mt-0.5">
                          Client USD from ${minUsd.toFixed(2)} · {varCount > 0 ? `${varCount} options` : 'Standard'}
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
                    <h3 className="text-base font-semibold text-[#F4F2EE]">Media assets (drag or use arrows to reorder)</h3>
                    <p className="text-xs text-[#A09FA8] mt-0.5">
                      First slot is the storefront Cover image (.jpg, .png, .webp, .mp4)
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
                      key={`${media.url}-${idx}`}
                      draggable
                      onDragStart={() => setDraggingMediaIdx(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (draggingMediaIdx !== null) {
                          reorderMedia(draggingMediaIdx, idx)
                        }
                        setDraggingMediaIdx(null)
                      }}
                      onDragEnd={() => setDraggingMediaIdx(null)}
                      className={`relative aspect-[3/4] rounded-[6px] bg-[#0A0A0A] border overflow-hidden flex flex-col items-center justify-center p-1 group cursor-grab active:cursor-grabbing ${
                        idx === 0 || media.is_primary ? 'border-[#E8A03A]' : 'border-[#262626]'
                      } ${draggingMediaIdx === idx ? 'opacity-50' : ''}`}
                    >
                      {media.media_type === 'video' || media.url.endsWith('.mp4') ? (
                        <div className="w-full h-full flex items-center justify-center bg-[#181818] text-[#E8A03A] text-xs font-mono">
                          Video
                        </div>
                      ) : (
                        <img src={media.url} alt="Uploaded" className="w-full h-full object-contain pointer-events-none" />
                      )}

                      <div className="absolute top-1 left-1 flex gap-1">
                        {(idx === 0 || media.is_primary) ? (
                          <span className="bg-[#E8A03A] text-[#0A0A0A] text-xs font-mono font-bold px-1.5 py-0.5 rounded-[6px]">
                            Cover
                          </span>
                        ) : (
                          <span className="bg-[#121212]/90 text-[#A09FA8] border border-[#262626] text-[10px] font-mono px-1.5 py-0.5 rounded-[4px]">
                            #{idx + 1}
                          </span>
                        )}
                      </div>

                      <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-1">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => reorderMedia(idx, idx - 1)}
                            aria-label="Move media left"
                            className="w-7 h-7 inline-flex items-center justify-center rounded-[6px] bg-[#121212] border border-[#262626] text-[#F4F2EE] disabled:opacity-40 cursor-pointer"
                          >
                            <ChevronLeftIcon size={14} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === mediaList.length - 1}
                            onClick={() => reorderMedia(idx, idx + 1)}
                            aria-label="Move media right"
                            className="w-7 h-7 inline-flex items-center justify-center rounded-[6px] bg-[#121212] border border-[#262626] text-[#F4F2EE] disabled:opacity-40 cursor-pointer"
                          >
                            <ChevronRightIcon size={14} />
                          </button>
                        </div>
                        {idx !== 0 && (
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
                <div className="space-y-3">
                  <div>
                    <h3 className="text-base font-semibold text-[#F4F2EE]">Variations: Scale & Version (INR pricing)</h3>
                    <p className="text-xs text-[#A09FA8] mt-0.5">
                      Manage scale tiers and figure versions separately, enter INR prices (converted to USD for storefront), and map photos directly to each option.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 rounded-[8px] bg-[#0A0A0A] border border-[#262626]">
                    <div className="space-y-2">
                      <span className="text-xs font-mono uppercase tracking-wider text-[#E8A03A] block">
                        1. Add Scale Option
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => addVariationPreset('1/8', 21.0, 1.0)}
                          className="px-2.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] text-xs font-mono cursor-pointer"
                        >
                          + 1/8 (21cm)
                        </button>
                        <button
                          type="button"
                          onClick={() => addVariationPreset('1/6', 31.5, 1.6)}
                          className="px-2.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] text-xs font-mono cursor-pointer"
                        >
                          + 1/6 (31.5cm)
                        </button>
                        <button
                          type="button"
                          onClick={() => addVariationPreset('1/4', 48.0, 3.2)}
                          className="px-2.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] text-xs font-mono cursor-pointer"
                        >
                          + 1/4 (48cm)
                        </button>
                        <button
                          type="button"
                          onClick={() => addVariationPreset('Custom', 25.0, 1.0)}
                          className="px-2.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#E8A03A] text-[#E8A03A] text-xs font-mono cursor-pointer"
                        >
                          + Custom scale
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-xs font-mono uppercase tracking-wider text-[#E8A03A] block">
                        2. Add Version Option (uses default scale)
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => addVersionPreset('Without Mask', 0)}
                          className="px-2.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] text-xs cursor-pointer"
                        >
                          + Without Mask
                        </button>
                        <button
                          type="button"
                          onClick={() => addVersionPreset('With Mask', 1500)}
                          className="px-2.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] text-xs cursor-pointer"
                        >
                          + With Mask
                        </button>
                        <button
                          type="button"
                          onClick={() => addVersionPreset('Single Character', 0)}
                          className="px-2.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] text-xs cursor-pointer"
                        >
                          + Single Character
                        </button>
                        <button
                          type="button"
                          onClick={() => addVersionPreset('Double Character', 4000)}
                          className="px-2.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] text-xs cursor-pointer"
                        >
                          + Double Character
                        </button>
                        <button
                          type="button"
                          onClick={() => addVersionPreset('Custom Edition', 1000)}
                          className="px-2.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#E8A03A] text-[#E8A03A] text-xs cursor-pointer"
                        >
                          + Custom version
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <datalist id="pkl-version-suggestions">
                  <option value="Standard" />
                  <option value="With Mask" />
                  <option value="Without Mask" />
                  <option value="Single Character" />
                  <option value="Double Character" />
                  <option value="Custom Edition" />
                </datalist>

                <div className="space-y-3">
                  {variationsList.map((v, idx) => {
                    const vInr = Number(v.price_inr ?? 0)
                    const usdHint = (vInr / inrRate).toFixed(2)
                    const mappedCount = (v.image_urls || []).length
                    const isMappingOpen = mappingVarIdx === idx
                    return (
                      <div
                        key={idx}
                        className={`rounded-[8px] border p-4 space-y-3 bg-[#0A0A0A] ${
                          v.is_default ? 'border-[#E8A03A]/70' : 'border-[#262626]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#262626]">
                          <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-[#F4F2EE]">
                            <input
                              type="radio"
                              name="defaultVariation"
                              checked={Boolean(v.is_default)}
                              onChange={() => updateVariation(idx, 'is_default', true)}
                              className="accent-[#E8A03A] cursor-pointer"
                            />
                            <span>Default option</span>
                            {v.scale && (
                              <span className="px-2 py-0.5 rounded bg-[#181818] border border-[#262626] font-mono text-[#E8A03A]">
                                {v.scale}
                              </span>
                            )}
                            {v.version && (
                              <span className="px-2 py-0.5 rounded bg-[#181818] border border-[#262626] text-[#F4F2EE]">
                                {v.version}
                              </span>
                            )}
                          </label>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setMappingVarIdx(isMappingOpen ? null : idx)}
                              className={`px-2.5 py-1 rounded-[6px] border text-xs font-mono cursor-pointer ${
                                mappedCount > 0 || isMappingOpen
                                  ? 'border-[#E8A03A] text-[#E8A03A] bg-[#181818]'
                                  : 'border-[#262626] text-[#A09FA8] bg-[#121212] hover:border-[#A09FA8]'
                              }`}
                            >
                              {mappedCount > 0 ? `Mapped photos (${mappedCount})` : 'Map photos'}
                            </button>
                            {variationsList.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeVariation(idx)}
                                className="px-2.5 py-1 rounded-[6px] border border-[#262626] text-xs text-[#E5605A] hover:border-[#E5605A] cursor-pointer"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-xs">
                          <div>
                            <label className="block text-[#A09FA8] mb-1">Scale</label>
                            <input
                              type="text"
                              value={v.scale}
                              onChange={(e) => updateVariation(idx, 'scale', e.target.value)}
                              className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-2.5 py-1.5 text-xs text-[#F4F2EE] font-mono focus:border-[#E8A03A] outline-none"
                            />
                          </div>

                          <div className="sm:col-span-2 lg:col-span-1">
                            <label className="block text-[#A09FA8] mb-1">Version</label>
                            <input
                              type="text"
                              list="pkl-version-suggestions"
                              placeholder="Optional (e.g. With Mask)"
                              value={v.version || ''}
                              onChange={(e) => updateVariation(idx, 'version', e.target.value)}
                              className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-2.5 py-1.5 text-xs text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[#A09FA8] mb-1">Height (cm)</label>
                            <input
                              type="number"
                              step="0.5"
                              value={v.height_cm || ''}
                              onChange={(e) => updateVariation(idx, 'height_cm', parseFloat(e.target.value))}
                              className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-2.5 py-1.5 text-xs text-[#F4F2EE] font-mono focus:border-[#E8A03A] outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[#A09FA8] mb-1">Price (₹ INR)</label>
                            <input
                              type="number"
                              step="0.01"
                              min={v.floor_price_inr ?? 0}
                              value={v.price_inr ?? ''}
                              onChange={(e) =>
                                updateVariation(idx, 'price_inr', e.target.value ? parseFloat(e.target.value) : 0)
                              }
                              className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-2.5 py-1.5 text-xs text-[#E8A03A] font-mono font-bold focus:border-[#E8A03A] outline-none"
                            />
                            <div className="text-[10px] font-mono text-[#A09FA8] mt-1">
                              ≈ ${usdHint} USD
                              {v.floor_price_inr ? ` · Min ₹${v.floor_price_inr}` : ''}
                            </div>
                          </div>

                          <div>
                            <label className="block text-[#A09FA8] mb-1">Compare (₹ INR)</label>
                            <input
                              type="number"
                              step="0.01"
                              value={v.compare_price_inr || ''}
                              onChange={(e) =>
                                updateVariation(
                                  idx,
                                  'compare_price_inr',
                                  e.target.value ? parseFloat(e.target.value) : null
                                )
                              }
                              className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-2.5 py-1.5 text-xs text-[#A09FA8] font-mono focus:border-[#E8A03A] outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[#A09FA8] mb-1">Stock</label>
                            <input
                              type="number"
                              value={v.stock_qty || 0}
                              onChange={(e) => updateVariation(idx, 'stock_qty', parseInt(e.target.value, 10))}
                              className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-2.5 py-1.5 text-xs text-[#F4F2EE] font-mono focus:border-[#E8A03A] outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[#A09FA8] mb-1">SKU</label>
                            <input
                              type="text"
                              value={v.sku || ''}
                              onChange={(e) => updateVariation(idx, 'sku', e.target.value)}
                              className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-2.5 py-1.5 text-xs text-[#F4F2EE] font-mono focus:border-[#E8A03A] outline-none"
                            />
                          </div>
                        </div>

                        {isMappingOpen && (
                          <div className="pt-3 border-t border-[#262626] space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-medium text-[#F4F2EE]">
                                Select gallery photos for {v.scale}
                                {v.version ? ` · ${v.version}` : ''}:
                              </span>
                              <button
                                type="button"
                                onClick={() => setMappingVarIdx(null)}
                                className="text-xs text-[#E8A03A] hover:underline cursor-pointer"
                              >
                                Done
                              </button>
                            </div>
                            {mediaList.length === 0 ? (
                              <div className="text-xs text-[#A09FA8]">
                                Upload product images above first to map them to this variation.
                              </div>
                            ) : (
                              <div className="flex flex-wrap gap-2">
                                {mediaList.map((m, mIdx) => {
                                  const selected = (v.image_urls || []).includes(m.url)
                                  return (
                                    <button
                                      key={`${m.url}-${mIdx}`}
                                      type="button"
                                      onClick={() => toggleVariationImage(idx, m.url)}
                                      className={`relative w-14 h-16 rounded-[6px] border overflow-hidden cursor-pointer ${
                                        selected
                                          ? 'border-[#E8A03A] ring-1 ring-[#E8A03A]'
                                          : 'border-[#262626] opacity-65 hover:opacity-100'
                                      }`}
                                    >
                                      <img
                                        src={m.thumbnail_url || m.url}
                                        alt={`Media ${mIdx + 1}`}
                                        className="w-full h-full object-cover"
                                      />
                                      {selected && (
                                        <span className="absolute bottom-0.5 right-0.5 bg-[#E8A03A] text-[#0A0A0A] text-[9px] font-mono font-bold px-1 rounded">
                                          ON
                                        </span>
                                      )}
                                    </button>
                                  )
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="border-t border-[#262626] pt-5 space-y-4">
                <h3 className="text-base font-semibold text-[#F4F2EE]">Delivery window (weeks), material & flags</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="text-sm text-[#A09FA8] block mb-1">Est. delivery min (weeks)</label>
                    <input
                      type="number"
                      min="1"
                      max="52"
                      value={formData.estimated_weeks_min}
                      onChange={(e) => setFormData({ ...formData, estimated_weeks_min: e.target.value })}
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-sm font-mono text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-[#A09FA8] block mb-1">Est. delivery max (weeks)</label>
                    <input
                      type="number"
                      min="1"
                      max="52"
                      value={formData.estimated_weeks_max}
                      onChange={(e) => setFormData({ ...formData, estimated_weeks_max: e.target.value })}
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-sm font-mono text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                    />
                  </div>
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
                </div>
                <div className="flex items-center gap-4 text-sm text-[#F4F2EE]">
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
