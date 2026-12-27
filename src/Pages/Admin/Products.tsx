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

interface AdminScaleOption {
  id?: number
  scale: string
  height_cm: number
  price_inr: number
  compare_price_inr: number | null
  floor_price_inr?: number | null
  stock_qty: number
  sku: string
  is_default: boolean
  image_urls: string[]
}

interface AdminVersionOption {
  version: string
  extra_price_inr: number | string
  is_default: boolean
  image_urls: string[]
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
  const [scaleOptions, setScaleOptions] = useState<AdminScaleOption[]>([])
  const [versionOptions, setVersionOptions] = useState<AdminVersionOption[]>([])
  const [existingRawVariations, setExistingRawVariations] = useState<ProductVariation[]>([])
  const [mappingTarget, setMappingTarget] = useState<{ kind: 'scale' | 'version'; idx: number } | null>(null)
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
    setMappingTarget(null)
    setExistingRawVariations([])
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
    setScaleOptions([
      {
        scale: '1/8',
        height_cm: 21.0,
        price_inr: 7500,
        compare_price_inr: 9000,
        stock_qty: 6,
        sku: `PKL-ART-${code}-18`,
        is_default: false,
        image_urls: [],
      },
      {
        scale: '1/6',
        height_cm: 31.5,
        price_inr: 12500,
        compare_price_inr: 15000,
        stock_qty: 5,
        sku: `PKL-ART-${code}-16`,
        is_default: true,
        image_urls: [],
      },
      {
        scale: '1/4',
        height_cm: 48.0,
        price_inr: 24000,
        compare_price_inr: 28500,
        stock_qty: 2,
        sku: `PKL-ART-${code}-14`,
        is_default: false,
        image_urls: [],
      },
    ])
    setVersionOptions([])
    setModalOpen(true)
  }

  const openEditModal = (p: AdminProductRow) => {
    setEditingProduct(p)
    setMappingTarget(null)
    setErrMsg('')
    const baseInr = toInr(p.price, p.price_inr)
    const compareInr =
      p.compare_price_inr !== undefined && p.compare_price_inr !== null
        ? Number(p.compare_price_inr)
        : p.compare_price
        ? Number((Number(p.compare_price) * inrRate).toFixed(2))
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

    const rawVars = p.variations || []
    setExistingRawVariations(rawVars)

    if (rawVars.length > 0) {
      const orderedScales = Array.from(new Set(rawVars.map((v) => v.scale).filter(Boolean)))
      const orderedVersions = Array.from(
        new Set(rawVars.map((v) => (v.version || '').trim()).filter((ver) => ver.length > 0))
      )

      const scaleBaseByName: Record<string, number> = {}
      const loadedScales: AdminScaleOption[] = orderedScales.map((scaleName, sIdx) => {
        const group = rawVars.filter((v) => v.scale === scaleName)
        const baseVar = [...group].sort((a, b) => {
          const aBase = toInr(a.price, a.price_inr) - Number(a.version_extra_inr ?? 0)
          const bBase = toInr(b.price, b.price_inr) - Number(b.version_extra_inr ?? 0)
          return aBase - bBase
        })[0]
        const rawVarPrice = toInr(baseVar.price, baseVar.price_inr)
        const rawVarExtra = Number(baseVar.version_extra_inr ?? 0)
        const sPriceInr = Math.max(0, Number((rawVarPrice - rawVarExtra).toFixed(2)))
        scaleBaseByName[scaleName] = sPriceInr
        const rawCompInr =
          baseVar.compare_price_inr !== undefined && baseVar.compare_price_inr !== null
            ? Number(baseVar.compare_price_inr)
            : baseVar.compare_price
            ? Number((Number(baseVar.compare_price) * inrRate).toFixed(2))
            : null
        const sCompInr = rawCompInr !== null ? Math.max(0, Number((rawCompInr - rawVarExtra).toFixed(2))) : null

        return {
          id: orderedVersions.length === 0 ? baseVar.id : undefined,
          scale: scaleName,
          height_cm: Number(baseVar.height_cm ?? p.height_cm ?? 25),
          price_inr: sPriceInr,
          compare_price_inr: sCompInr,
          floor_price_inr: sPriceInr,
          stock_qty: Number(baseVar.stock_qty ?? 5),
          sku: baseVar.sku || `${p.sku || 'PKL'}-${scaleName.replace('/', '')}`,
          is_default: group.some((v) => v.is_default) || (sIdx === 0 && !rawVars.some((v) => v.is_default)),
          image_urls: orderedVersions.length === 0 && Array.isArray(baseVar.image_urls) ? baseVar.image_urls : [],
        }
      })

      if (loadedScales.length > 0 && !loadedScales.some((s) => s.is_default)) {
        loadedScales[0].is_default = true
      }

      const hasBaseRows = rawVars.some((v) => !(v.version || '').trim())
      const loadedVersions: AdminVersionOption[] = orderedVersions.map((verName, vIdx) => {
        const group = rawVars.filter((v) => (v.version || '').trim() === verName)
        const sample = group[0]
        const sampleBase = scaleBaseByName[sample.scale] ?? 0
        const samplePriceInr = toInr(sample.price, sample.price_inr)
        const extra =
          sample.version_extra_inr !== undefined && sample.version_extra_inr !== null && Number(sample.version_extra_inr) > 0
            ? Number(sample.version_extra_inr)
            : Math.max(0, Number((samplePriceInr - sampleBase).toFixed(2)))
        const mappedImgs =
          group.find((g) => Array.isArray(g.image_urls) && g.image_urls.length > 0)?.image_urls || []

        return {
          version: verName,
          extra_price_inr: extra,
          is_default: group.some((v) => v.is_default) || (!hasBaseRows && vIdx === 0 && !rawVars.some((v) => v.is_default)),
          image_urls: mappedImgs,
        }
      })

      if (loadedVersions.length > 0 && !hasBaseRows && !loadedVersions.some((v) => v.is_default)) {
        loadedVersions[0].is_default = true
      }

      setScaleOptions(loadedScales)
      setVersionOptions(loadedVersions)
    } else {
      setScaleOptions([
        {
          scale: '1/6',
          height_cm: Number(p.height_cm) || 26.0,
          price_inr: baseInr || 8500,
          compare_price_inr: compareInr,
          floor_price_inr: baseInr || null,
          stock_qty: p.stock_qty || 5,
          sku: p.sku || '',
          is_default: true,
          image_urls: [],
        },
      ])
      setVersionOptions([])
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
      setScaleOptions((prev) =>
        prev.map((s) => ({ ...s, image_urls: s.image_urls.filter((u) => u !== removedUrl) }))
      )
      setVersionOptions((prev) =>
        prev.map((v) => ({ ...v, image_urls: v.image_urls.filter((u) => u !== removedUrl) }))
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

  const setPrimaryMedia = (idx: number) => {
    reorderMedia(idx, 0)
  }

  const addScalePreset = (scaleName: string, approxHeight: number, priceMultiplier: number) => {
    const firstScale = scaleOptions[0]
    const baseInr = firstScale?.price_inr || parseFloat(formData.price_inr) || 7500
    const baseCompInr = firstScale?.compare_price_inr ?? (formData.compare_price_inr ? parseFloat(formData.compare_price_inr) : null)
    const nextPriceInr = Math.round(baseInr * priceMultiplier)
    const nextCompInr = baseCompInr ? Math.round(baseCompInr * priceMultiplier) : null

    setScaleOptions((prev) => [
      ...prev,
      {
        scale: scaleName,
        height_cm: approxHeight,
        price_inr: nextPriceInr,
        compare_price_inr: nextCompInr,
        stock_qty: 5,
        sku: `${formData.sku || 'PKL'}-${scaleName.replace('/', '')}`,
        is_default: prev.length === 0,
        image_urls: [],
      },
    ])
  }

  const updateScaleOption = (index: number, field: keyof AdminScaleOption, value: unknown) => {
    setScaleOptions((prev) =>
      prev.map((item, idx) => {
        if (idx === index) return { ...item, [field]: value }
        if (field === 'is_default' && value === true) return { ...item, is_default: false }
        return item
      })
    )
  }

  const removeScaleOption = (index: number) => {
    setScaleOptions((prev) => {
      const next = prev.filter((_, i) => i !== index)
      if (next.length > 0 && !next.some((s) => s.is_default)) next[0].is_default = true
      return next
    })
    if (mappingTarget?.kind === 'scale' && mappingTarget.idx === index) setMappingTarget(null)
  }

  const addVersionOption = (versionName: string, extraInr = 0) => {
    setVersionOptions((prev) => {
      if (prev.some((v) => v.version.trim().toLowerCase() === versionName.trim().toLowerCase())) {
        return prev
      }
      const isOptionalAddonOnly = extraInr > 0 && prev.every((v) => Number(v.extra_price_inr || 0) > 0)
      return [
        ...prev,
        {
          version: versionName,
          extra_price_inr: extraInr,
          is_default: !isOptionalAddonOnly && prev.length === 0,
          image_urls: [],
        },
      ]
    })
  }

  const updateVersionOption = (index: number, field: keyof AdminVersionOption, value: unknown) => {
    setVersionOptions((prev) =>
      prev.map((item, idx) => {
        if (idx === index) return { ...item, [field]: value }
        if (field === 'is_default' && value === true) return { ...item, is_default: false }
        return item
      })
    )
  }

  const removeVersionOption = (index: number) => {
    setVersionOptions((prev) => {
      const next = prev.filter((_, i) => i !== index)
      if (next.length > 0 && !next.some((v) => v.is_default)) next[0].is_default = true
      return next
    })
    if (mappingTarget?.kind === 'version' && mappingTarget.idx === index) setMappingTarget(null)
  }

  const toggleMappedImage = (kind: 'scale' | 'version', index: number, url: string) => {
    if (kind === 'scale') {
      setScaleOptions((prev) =>
        prev.map((s, idx) => {
          if (idx !== index) return s
          const exists = s.image_urls.includes(url)
          return { ...s, image_urls: exists ? s.image_urls.filter((u) => u !== url) : [...s.image_urls, url] }
        })
      )
    } else {
      setVersionOptions((prev) =>
        prev.map((v, idx) => {
          if (idx !== index) return v
          const exists = v.image_urls.includes(url)
          return { ...v, image_urls: exists ? v.image_urls.filter((u) => u !== url) : [...v.image_urls, url] }
        })
      )
    }
  }

  const buildExpandedVariations = () => {
    const activeScales = scaleOptions.length > 0 ? scaleOptions : [
      {
        scale: '1/6',
        height_cm: parseFloat(formData.height_cm) || 26,
        price_inr: parseFloat(formData.price_inr) || 7500,
        compare_price_inr: formData.compare_price_inr ? parseFloat(formData.compare_price_inr) : null,
        stock_qty: parseInt(formData.stock_qty, 10) || 5,
        sku: formData.sku || 'PKL-VAR',
        is_default: true,
        image_urls: [],
      },
    ]

    const activeVersions = versionOptions.filter((v) => v.version.trim() !== '')
    const expanded: Array<{
      id?: number
      scale: string
      scale_label: string
      version: string | null
      version_extra_inr: number
      height_cm: number
      price_inr: number
      compare_price_inr: number | null
      price: number
      compare_price: number | null
      sku: string
      stock_qty: number
      is_default: boolean
      image_urls: string[]
      floor_price_inr?: number | null
    }> = []

    const usedRawIds = new Set<number>()
    const findMatch = (scale: string, version: string | null, allowUnversionedFallback: boolean) => {
      const exact = existingRawVariations.find(
        (rv) =>
          rv.id &&
          !usedRawIds.has(rv.id) &&
          rv.scale === scale &&
          (rv.version || '').trim().toLowerCase() === (version || '').trim().toLowerCase()
      )
      if (exact?.id) {
        usedRawIds.add(exact.id)
        return exact
      }
      if (allowUnversionedFallback) {
        const legacyRow = existingRawVariations.find(
          (rv) => rv.id && !usedRawIds.has(rv.id) && rv.scale === scale && !(rv.version || '').trim()
        )
        if (legacyRow?.id) {
          usedRawIds.add(legacyRow.id)
          return legacyRow
        }
      }
      return undefined
    }

    if (activeVersions.length === 0) {
      activeScales.forEach((s, sIdx) => {
        const match = findMatch(s.scale, null, true)
        const priceInr = Number(s.price_inr || 0)
        const compInr = s.compare_price_inr ? Number(s.compare_price_inr) : null
        expanded.push({
          id: s.id ?? match?.id,
          scale: s.scale,
          scale_label: `${s.scale} Scale (~${s.height_cm} cm)`,
          version: null,
          version_extra_inr: 0,
          height_cm: s.height_cm,
          price_inr: priceInr,
          compare_price_inr: compInr,
          price: Number((priceInr / inrRate).toFixed(2)),
          compare_price: compInr ? Number((compInr / inrRate).toFixed(2)) : null,
          sku: s.sku,
          stock_qty: s.stock_qty,
          is_default: Boolean(s.is_default || (sIdx === 0 && !activeScales.some((x) => x.is_default))),
          image_urls: s.image_urls || [],
          floor_price_inr: match ? toInr(match.price, match.price_inr) : s.floor_price_inr,
        })
      })
    } else {
      // Also automatically keep Base ("Standard", version: null) variations when all named versions are paid add-ons (> 0),
      // so customers can freely select OR deselect optional versions like "With stand".
      const needsImplicitBase = activeVersions.every((v) => Number(v.extra_price_inr || 0) > 0)
      const explicitVersionDefault = activeVersions.some((v) => v.is_default)

      // Claim exact (scale, version) matches FIRST before unversioned fallbacks so IDs/floors stay accurate.
      if (needsImplicitBase) {
        activeScales.forEach((s) => {
          const baseExact = findMatch(s.scale, null, false)
          const priceInr = Number(s.price_inr || 0)
          const compInr = s.compare_price_inr ? Number(s.compare_price_inr) : null
          expanded.push({
            id: baseExact?.id,
            scale: s.scale,
            scale_label: `${s.scale} Scale (~${s.height_cm} cm)`,
            version: null,
            version_extra_inr: 0,
            height_cm: s.height_cm,
            price_inr: priceInr,
            compare_price_inr: compInr,
            price: Number((priceInr / inrRate).toFixed(2)),
            compare_price: compInr ? Number((compInr / inrRate).toFixed(2)) : null,
            sku: baseExact?.sku || s.sku,
            stock_qty: s.stock_qty,
            is_default: Boolean(s.is_default && !explicitVersionDefault),
            image_urls: s.image_urls || [],
            floor_price_inr: baseExact ? toInr(baseExact.price, baseExact.price_inr) : null,
          })
        })
      }

      activeScales.forEach((s) => {
        activeVersions.forEach((ver) => {
          const verName = ver.version.trim()
          const exactMatch = findMatch(s.scale, verName, false)
          const extra = Math.max(0, Number(ver.extra_price_inr || 0))
          const priceInr = Number(((s.price_inr || 0) + extra).toFixed(2))
          const compInr = s.compare_price_inr
            ? Number((Number(s.compare_price_inr) + extra).toFixed(2))
            : null
          const verCode = verName.slice(0, 5).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'VER'
          expanded.push({
            id: exactMatch?.id,
            scale: s.scale,
            scale_label: `${s.scale} Scale (~${s.height_cm} cm)`,
            version: verName,
            version_extra_inr: extra,
            height_cm: s.height_cm,
            price_inr: priceInr,
            compare_price_inr: compInr,
            price: Number((priceInr / inrRate).toFixed(2)),
            compare_price: compInr ? Number((compInr / inrRate).toFixed(2)) : null,
            sku: exactMatch?.sku || `${s.sku || formData.sku || 'PKL'}-${verCode}`,
            stock_qty: s.stock_qty,
            is_default: Boolean(s.is_default && ver.is_default),
            image_urls: ver.image_urls.length > 0 ? ver.image_urls : s.image_urls || [],
            floor_price_inr: exactMatch ? toInr(exactMatch.price, exactMatch.price_inr) : null,
          })
        })
      })
      if (expanded.length > 0 && !expanded.some((row) => row.is_default)) {
        expanded[0].is_default = true
      }
    }

    return expanded
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stripHtmlToText(formData.description)) {
      setErrMsg('Full description is required.')
      return
    }
    if (scaleOptions.length === 0) {
      setErrMsg('Add at least one scale option.')
      return
    }
    const wMin = parseInt(formData.estimated_weeks_min || '4', 10)
    const wMax = parseInt(formData.estimated_weeks_max || '8', 10)
    if (wMin < 1 || wMax < wMin) {
      setErrMsg('Estimated delivery max weeks must be greater than or equal to min weeks.')
      return
    }

    const expandedVariations = buildExpandedVariations()
    for (const v of expandedVariations) {
      if (v.floor_price_inr && v.price_inr + 1.0 < v.floor_price_inr) {
        setErrMsg(
          `Option "${v.scale}${v.version ? ' · ' + v.version : ''}" cannot be priced below ${formatConvertedAmount(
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
      const defaultVar = expandedVariations.find((v) => v.is_default) || expandedVariations[0]
      const basePriceInr = defaultVar ? defaultVar.price_inr : parseFloat(formData.price_inr) || 0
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
        stock_qty: scaleOptions.reduce((sum, s) => sum + (s.stock_qty || 0), 0) || parseInt(formData.stock_qty, 10),
        height_cm: defaultVar?.height_cm ?? (formData.height_cm ? parseFloat(formData.height_cm) : null),
        weight_kg: formData.weight_kg ? parseFloat(formData.weight_kg) : null,
        series_id: formData.series_id ? parseInt(formData.series_id, 10) : null,
        category_id: formData.category_id ? parseInt(formData.category_id, 10) : null,
        images: mediaList.map((m, idx) => ({ ...m, is_primary: idx === 0, sort_order: idx })),
        variations: expandedVariations.map(({ floor_price_inr: _ignored, ...rest }) => rest),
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

              <div className="border-t border-[#262626] pt-5 space-y-5">
                {/* 1. Scale Options */}
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-[#F4F2EE]">1. Scale options (INR base pricing)</h3>
                      <p className="text-xs text-[#A09FA8] mt-0.5">
                        Define size tiers and base INR prices for each scale.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => addScalePreset('1/8', 21.0, 1.0)}
                        className="px-2.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] text-xs font-mono cursor-pointer"
                      >
                        + 1/8 (21cm)
                      </button>
                      <button
                        type="button"
                        onClick={() => addScalePreset('1/6', 31.5, 1.6)}
                        className="px-2.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] text-xs font-mono cursor-pointer"
                      >
                        + 1/6 (31.5cm)
                      </button>
                      <button
                        type="button"
                        onClick={() => addScalePreset('1/4', 48.0, 3.2)}
                        className="px-2.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] text-xs font-mono cursor-pointer"
                      >
                        + 1/4 (48cm)
                      </button>
                      <button
                        type="button"
                        onClick={() => addScalePreset('Custom', 25.0, 1.0)}
                        className="px-2.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#E8A03A] text-[#E8A03A] text-xs font-mono cursor-pointer"
                      >
                        + Custom scale
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {scaleOptions.map((s, idx) => {
                      const sInr = Number(s.price_inr ?? 0)
                      const usdHint = (sInr / inrRate).toFixed(2)
                      const mappedCount = s.image_urls.length
                      const isMappingOpen = mappingTarget?.kind === 'scale' && mappingTarget.idx === idx
                      return (
                        <div
                          key={idx}
                          className={`rounded-[8px] border p-4 space-y-3 bg-[#0A0A0A] ${
                            s.is_default ? 'border-[#E8A03A]/70' : 'border-[#262626]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#262626]">
                            <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-[#F4F2EE]">
                              <input
                                type="radio"
                                name="defaultScaleOption"
                                checked={Boolean(s.is_default)}
                                onChange={() => updateScaleOption(idx, 'is_default', true)}
                                className="accent-[#E8A03A] cursor-pointer"
                              />
                              <span>Default scale</span>
                              <span className="px-2 py-0.5 rounded bg-[#181818] border border-[#262626] font-mono text-[#E8A03A]">
                                {s.scale || 'Scale'}
                              </span>
                            </label>
                            <div className="flex items-center gap-2">
                              {versionOptions.length === 0 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setMappingTarget(isMappingOpen ? null : { kind: 'scale', idx })
                                  }
                                  className={`px-2.5 py-1 rounded-[6px] border text-xs font-mono cursor-pointer ${
                                    mappedCount > 0 || isMappingOpen
                                      ? 'border-[#E8A03A] text-[#E8A03A] bg-[#181818]'
                                      : 'border-[#262626] text-[#A09FA8] bg-[#121212]'
                                  }`}
                                >
                                  {mappedCount > 0 ? `Mapped photos (${mappedCount})` : 'Map photos'}
                                </button>
                              )}
                              {scaleOptions.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeScaleOption(idx)}
                                  className="px-2.5 py-1 rounded-[6px] border border-[#262626] text-xs text-[#E5605A] hover:border-[#E5605A] cursor-pointer"
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                            <div>
                              <label className="block text-[#A09FA8] mb-1">Scale</label>
                              <input
                                type="text"
                                value={s.scale}
                                onChange={(e) => updateScaleOption(idx, 'scale', e.target.value)}
                                className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-2.5 py-1.5 text-xs text-[#F4F2EE] font-mono focus:border-[#E8A03A] outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[#A09FA8] mb-1">Height (cm)</label>
                              <input
                                type="number"
                                step="0.5"
                                value={s.height_cm || ''}
                                onChange={(e) => updateScaleOption(idx, 'height_cm', parseFloat(e.target.value) || 0)}
                                className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-2.5 py-1.5 text-xs text-[#F4F2EE] font-mono focus:border-[#E8A03A] outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[#A09FA8] mb-1">Base Price (₹ INR)</label>
                              <input
                                type="number"
                                step="0.01"
                                min={s.floor_price_inr ?? 0}
                                value={s.price_inr ?? ''}
                                onChange={(e) =>
                                  updateScaleOption(idx, 'price_inr', e.target.value ? parseFloat(e.target.value) : 0)
                                }
                                className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-2.5 py-1.5 text-xs text-[#E8A03A] font-mono font-bold focus:border-[#E8A03A] outline-none"
                              />
                              <div className="text-[10px] font-mono text-[#A09FA8] mt-1">
                                ≈ ${usdHint} USD
                                {s.floor_price_inr ? ` · Min ₹${s.floor_price_inr}` : ''}
                              </div>
                            </div>
                            <div>
                              <label className="block text-[#A09FA8] mb-1">Compare (₹ INR)</label>
                              <input
                                type="number"
                                step="0.01"
                                value={s.compare_price_inr || ''}
                                onChange={(e) =>
                                  updateScaleOption(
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
                                value={s.stock_qty || 0}
                                onChange={(e) => updateScaleOption(idx, 'stock_qty', parseInt(e.target.value, 10) || 0)}
                                className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-2.5 py-1.5 text-xs text-[#F4F2EE] font-mono focus:border-[#E8A03A] outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[#A09FA8] mb-1">SKU</label>
                              <input
                                type="text"
                                value={s.sku || ''}
                                onChange={(e) => updateScaleOption(idx, 'sku', e.target.value)}
                                className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-2.5 py-1.5 text-xs text-[#F4F2EE] font-mono focus:border-[#E8A03A] outline-none"
                              />
                            </div>
                          </div>

                          {isMappingOpen && (
                            <div className="pt-3 border-t border-[#262626] space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-[#F4F2EE]">
                                  Select photos for {s.scale}:
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setMappingTarget(null)}
                                  className="text-xs text-[#E8A03A] hover:underline cursor-pointer"
                                >
                                  Done
                                </button>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {mediaList.map((m, mIdx) => {
                                  const selected = s.image_urls.includes(m.url)
                                  return (
                                    <button
                                      key={`${m.url}-${mIdx}`}
                                      type="button"
                                      onClick={() => toggleMappedImage('scale', idx, m.url)}
                                      className={`relative w-14 h-16 rounded-[6px] border overflow-hidden cursor-pointer ${
                                        selected ? 'border-[#E8A03A] ring-1 ring-[#E8A03A]' : 'border-[#262626] opacity-65 hover:opacity-100'
                                      }`}
                                    >
                                      <img src={m.thumbnail_url || m.url} alt={`Media ${mIdx + 1}`} className="w-full h-full object-cover" />
                                      {selected && (
                                        <span className="absolute bottom-0.5 right-0.5 bg-[#E8A03A] text-[#0A0A0A] text-[9px] font-mono font-bold px-1 rounded">
                                          ON
                                        </span>
                                      )}
                                    </button>
                                  )
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* 2. Version Options (Applies automatically to ALL scales above!) */}
                <div className="space-y-3 pt-2 border-t border-[#262626]/70">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-[#F4F2EE]">
                        2. Version options (applies automatically to all scales)
                      </h3>
                      <p className="text-xs text-[#A09FA8] mt-0.5">
                        Add versions once (e.g. With Mask, Without Mask, Double Character) and map their photos — they apply to every scale above automatically.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => addVersionOption('Without Mask', 0)}
                        className="px-2.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] text-xs cursor-pointer"
                      >
                        + Without Mask
                      </button>
                      <button
                        type="button"
                        onClick={() => addVersionOption('With Mask', 1500)}
                        className="px-2.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] text-xs cursor-pointer"
                      >
                        + With Mask
                      </button>
                      <button
                        type="button"
                        onClick={() => addVersionOption('Single Character', 0)}
                        className="px-2.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] text-xs cursor-pointer"
                      >
                        + Single Character
                      </button>
                      <button
                        type="button"
                        onClick={() => addVersionOption('Double Character', 4000)}
                        className="px-2.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] text-xs cursor-pointer"
                      >
                        + Double Character
                      </button>
                      <button
                        type="button"
                        onClick={() => addVersionOption('Custom Edition', 1000)}
                        className="px-2.5 py-1.5 rounded-[6px] bg-[#181818] border border-[#E8A03A] text-[#E8A03A] text-xs cursor-pointer"
                      >
                        + Custom version
                      </button>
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

                  {versionOptions.length === 0 ? (
                    <div className="p-4 rounded-[8px] bg-[#0A0A0A] border border-dashed border-[#262626] text-xs text-[#A09FA8]">
                      No versions added (optional). Click any version above if this figure has editions like With Mask / Without Mask across all scales.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {versionOptions.every((v) => Number(v.extra_price_inr || 0) > 0) && (
                        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-[8px] bg-[#121212] border border-[#262626] text-xs">
                          <span className="text-[#A09FA8]">
                            Base figure (without add-on version) is included automatically for every scale so customers can select or deselect versions.
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setVersionOptions((prev) => prev.map((v) => ({ ...v, is_default: false })))
                            }
                            className={`px-2.5 py-1 rounded border font-mono cursor-pointer ${
                              !versionOptions.some((v) => v.is_default)
                                ? 'border-[#E8A03A] text-[#E8A03A] bg-[#181818]'
                                : 'border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE]'
                            }`}
                          >
                            {!versionOptions.some((v) => v.is_default)
                              ? 'Default: Base figure'
                              : 'Set Base as default'}
                          </button>
                        </div>
                      )}
                      {versionOptions.map((ver, idx) => {
                        const mappedCount = ver.image_urls.length
                        const isMappingOpen = mappingTarget?.kind === 'version' && mappingTarget.idx === idx
                        return (
                          <div
                            key={idx}
                            className={`rounded-[8px] border p-4 space-y-3 bg-[#0A0A0A] ${
                              ver.is_default ? 'border-[#E8A03A]/70' : 'border-[#262626]'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#262626]">
                              <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-[#F4F2EE]">
                                <input
                                  type="radio"
                                  name="defaultVersionOption"
                                  checked={Boolean(ver.is_default)}
                                  onChange={() => updateVersionOption(idx, 'is_default', true)}
                                  className="accent-[#E8A03A] cursor-pointer"
                                />
                                <span>Default version</span>
                                <span className="px-2 py-0.5 rounded bg-[#181818] border border-[#262626] text-[#E8A03A]">
                                  {ver.version || 'Unnamed'}
                                </span>
                              </label>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setMappingTarget(isMappingOpen ? null : { kind: 'version', idx })
                                  }
                                  className={`px-2.5 py-1 rounded-[6px] border text-xs font-mono cursor-pointer ${
                                    mappedCount > 0 || isMappingOpen
                                      ? 'border-[#E8A03A] text-[#E8A03A] bg-[#181818]'
                                      : 'border-[#262626] text-[#A09FA8] bg-[#121212] hover:border-[#A09FA8]'
                                  }`}
                                >
                                  {mappedCount > 0 ? `Mapped photos (${mappedCount})` : 'Map photos'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeVersionOption(idx)}
                                  className="px-2.5 py-1 rounded-[6px] border border-[#262626] text-xs text-[#E5605A] hover:border-[#E5605A] cursor-pointer"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                              <div>
                                <label className="block text-[#A09FA8] mb-1">Version name</label>
                                <input
                                  type="text"
                                  list="pkl-version-suggestions"
                                  placeholder="e.g. With Mask"
                                  value={ver.version}
                                  onChange={(e) => updateVersionOption(idx, 'version', e.target.value)}
                                  className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-2.5 py-1.5 text-xs text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[#A09FA8] mb-1">Extra price (+₹ INR added to each scale)</label>
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={ver.extra_price_inr}
                                  onChange={(e) => {
                                    const raw = e.target.value
                                    updateVersionOption(
                                      idx,
                                      'extra_price_inr',
                                      raw === '' ? '' : Math.max(0, parseFloat(raw))
                                    )
                                  }}
                                  className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-2.5 py-1.5 text-xs text-[#E8A03A] font-mono font-bold focus:border-[#E8A03A] outline-none"
                                />
                              </div>
                            </div>

                            <div className="text-[11px] font-mono text-[#A09FA8] flex flex-wrap gap-x-4 gap-y-1">
                              <span>Applies to all {scaleOptions.length} scales:</span>
                              {scaleOptions.map((s, sI) => (
                                <span key={sI}>
                                  {s.scale}: {formatConvertedAmount((s.price_inr || 0) + (Number(ver.extra_price_inr) || 0), 'INR')}
                                </span>
                              ))}
                            </div>

                            {isMappingOpen && (
                              <div className="pt-3 border-t border-[#262626] space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-medium text-[#F4F2EE]">
                                    Select photos for version "{ver.version || 'Edition'}" (all scales):
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setMappingTarget(null)}
                                    className="text-xs text-[#E8A03A] hover:underline cursor-pointer"
                                  >
                                    Done
                                  </button>
                                </div>
                                {mediaList.length === 0 ? (
                                  <div className="text-xs text-[#A09FA8]">
                                    Upload product images above first to map them to this version.
                                  </div>
                                ) : (
                                  <div className="flex flex-wrap gap-2">
                                    {mediaList.map((m, mIdx) => {
                                      const selected = ver.image_urls.includes(m.url)
                                      return (
                                        <button
                                          key={`${m.url}-${mIdx}`}
                                          type="button"
                                          onClick={() => toggleMappedImage('version', idx, m.url)}
                                          className={`relative w-14 h-16 rounded-[6px] border overflow-hidden cursor-pointer ${
                                            selected ? 'border-[#E8A03A] ring-1 ring-[#E8A03A]' : 'border-[#262626] opacity-65 hover:opacity-100'
                                          }`}
                                        >
                                          <img src={m.thumbnail_url || m.url} alt={`Media ${mIdx + 1}`} className="w-full h-full object-cover" />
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
                  )}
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
