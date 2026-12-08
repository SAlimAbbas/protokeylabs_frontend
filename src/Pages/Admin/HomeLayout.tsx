import React, { useState, useEffect, useRef } from 'react'
import { adminApi } from '@/services/api'
import { AdminCollection, AdminFaq, AdminHomeSection, BannerLinkType, HomeSectionType, WorkshopGalleryImage } from '@/types'
import { CloseIcon } from '@/components/icons'
import { Skeleton } from '@/components/ui/skeleton'

interface FieldErrors {
  [key: string]: string[]
}

const SECTION_LABELS: Record<HomeSectionType, string> = {
  banner_hero: 'Hero banner carousel (fixed first)',
  series_strip: 'Series strip',
  statement: 'Display statement',
  collection_tiles: 'Collection tiles',
  product_grid: 'Product grid',
  product_carousel: 'Product carousel',
  promo_tiles: 'Promo tiles',
  wide_banner: 'Wide banner',
  testimonials: 'Verified collector reviews',
  faq: 'FAQ accordion',
  usp_strip: 'Value propositions strip',
  commission_cta: 'Custom commission banner',
  workshop_gallery: 'Workshop masonry gallery',
}

interface PromoTileDraft {
  label: string
  desktop_image: string
  mobile_image: string
  link_type: BannerLinkType
  link_target: string
  link_url: string
  open_in_new_tab: boolean
}

const emptyPromoTile = (): PromoTileDraft => ({
  label: '',
  desktop_image: '',
  mobile_image: '',
  link_type: 'none',
  link_target: '',
  link_url: '',
  open_in_new_tab: false,
})

export const AdminHomeLayout: React.FC = () => {
  const [tab, setTab] = useState<'sections' | 'faqs'>('sections')
  const [sections, setSections] = useState<AdminHomeSection[]>([])
  const [collections, setCollections] = useState<AdminCollection[]>([])
  const [faqs, setFaqs] = useState<AdminFaq[]>([])
  const [loading, setLoading] = useState(true)

  // Section modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<AdminHomeSection | null>(null)
  const [secType, setSecType] = useState<HomeSectionType>('product_grid')
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [collectionId, setCollectionId] = useState('')
  const [secActive, setSecActive] = useState(true)

  // Contextual config states
  const [headline, setHeadline] = useState('')
  const [linkLabel, setLinkLabel] = useState('')
  const [linkType, setLinkType] = useState<BannerLinkType>('none')
  const [linkTarget, setLinkTarget] = useState('')
  const [linkUrl, setLinkUrl] = useState('')
  const [openInNewTab, setOpenInNewTab] = useState(false)
  const [tileColIds, setTileColIds] = useState<number[]>([])
  const [promoTiles, setPromoTiles] = useState<PromoTileDraft[]>([emptyPromoTile(), emptyPromoTile()])
  const [wideDesktop, setWideDesktop] = useState('')
  const [wideMobile, setWideMobile] = useState('')
  const [uspItems, setUspItems] = useState<Array<{ title: string; detail: string }>>([
    { title: '8K UV resin', detail: 'Printed in-studio with sharp surface detail.' },
    { title: 'Hand painted', detail: 'Layered acrylic finish and UV topcoat.' },
    { title: 'Tracked delivery', detail: 'Ships worldwide in custom protective foam.' },
  ])
  const [ctaLabel, setCtaLabel] = useState('Request custom quote')
  const [ctaHref, setCtaHref] = useState('/custom-order')
  const [workshopImages, setWorkshopImages] = useState<WorkshopGalleryImage[]>([])
  const [workshopUploading, setWorkshopUploading] = useState(false)
  const [workshopUrlInput, setWorkshopUrlInput] = useState('')
  const workshopFileInputRef = useRef<HTMLInputElement | null>(null)

  // FAQ form
  const [faqQ, setFaqQ] = useState('')
  const [faqA, setFaqA] = useState('')
  const [faqEditing, setFaqEditing] = useState<AdminFaq | null>(null)

  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [errMsg, setErrMsg] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  const loadAll = async () => {
    try {
      setLoading(true)
      const [sRes, cRes, fRes] = await Promise.all([
        adminApi.getHomeSections(),
        adminApi.getCollections(),
        adminApi.getFaqs(),
      ])
      setSections(sRes.sections || [])
      setCollections(cRes.collections || [])
      setFaqs(fRes.faqs || [])
    } catch {
      setErrMsg('Failed to load homepage layout.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const resetSectionForm = (type: HomeSectionType = 'product_grid') => {
    setSecType(type)
    setTitle('')
    setSubtitle('')
    setCollectionId(collections[0]?.id ? String(collections[0].id) : '')
    setSecActive(true)
    setHeadline('')
    setLinkLabel('')
    setLinkType('none')
    setLinkTarget('')
    setLinkUrl('')
    setOpenInNewTab(false)
    setTileColIds([])
    setPromoTiles([emptyPromoTile(), emptyPromoTile()])
    setWideDesktop('')
    setWideMobile('')
    setUspItems([
      { title: '8K UV resin', detail: 'Printed in-studio with sharp surface detail.' },
      { title: 'Hand painted', detail: 'Layered acrylic finish and UV topcoat.' },
      { title: 'Tracked delivery', detail: 'Ships worldwide in custom protective foam.' },
    ])
    setCtaLabel('Request custom quote')
    setCtaHref('/custom-order')
    setWorkshopImages([])
    setWorkshopUrlInput('')
    setFieldErrors({})
    setErrMsg('')
  }

  const openCreate = () => {
    setEditing(null)
    resetSectionForm('product_grid')
    setModalOpen(true)
  }

  const openEdit = (sec: AdminHomeSection) => {
    setEditing(sec)
    resetSectionForm(sec.type)
    setSecType(sec.type)
    setTitle(sec.title || '')
    setSubtitle(sec.subtitle || '')
    setCollectionId(sec.collection_id ? String(sec.collection_id) : '')
    setSecActive(Boolean(sec.is_active))
    const cfg = (sec.config || {}) as Record<string, unknown>

    if (sec.type === 'statement') {
      setHeadline(String(cfg.headline || sec.title || ''))
      setLinkLabel(String(cfg.link_label || ''))
      setLinkType((cfg.link_type as BannerLinkType) || 'none')
      setLinkTarget(String(cfg.link_target || ''))
      setLinkUrl(String(cfg.link_url || ''))
      setOpenInNewTab(Boolean(cfg.open_in_new_tab))
    } else if (sec.type === 'collection_tiles') {
      setTileColIds(Array.isArray(cfg.collection_ids) ? cfg.collection_ids.map(Number) : [])
    } else if (sec.type === 'promo_tiles') {
      const tiles = Array.isArray(cfg.tiles) ? (cfg.tiles as PromoTileDraft[]) : []
      setPromoTiles(tiles.length >= 2 ? tiles.map((t) => ({ ...emptyPromoTile(), ...t })) : [emptyPromoTile(), emptyPromoTile()])
    } else if (sec.type === 'wide_banner') {
      setWideDesktop(String(cfg.desktop_image || ''))
      setWideMobile(String(cfg.mobile_image || ''))
      setLinkType((cfg.link_type as BannerLinkType) || 'none')
      setLinkTarget(String(cfg.link_target || ''))
      setLinkUrl(String(cfg.link_url || ''))
      setOpenInNewTab(Boolean(cfg.open_in_new_tab))
    } else if (sec.type === 'usp_strip') {
      const items = Array.isArray(cfg.items) ? (cfg.items as Array<{ title: string; detail?: string }>) : []
      if (items.length >= 3) {
        setUspItems(items.map((it) => ({ title: it.title || '', detail: it.detail || '' })))
      }
    } else if (sec.type === 'commission_cta') {
      setCtaLabel(String(cfg.cta_label || 'Request custom quote'))
      setCtaHref(String(cfg.href || '/custom-order'))
    } else if (sec.type === 'workshop_gallery') {
      const imgs = Array.isArray(cfg.images) ? (cfg.images as WorkshopGalleryImage[]) : []
      setWorkshopImages(
        imgs.map((img) => ({
          url: String(img.url || ''),
          caption: img.caption ? String(img.caption) : '',
          aspect: (img.aspect as WorkshopGalleryImage['aspect']) || 'auto',
        }))
      )
    }
    setModalOpen(true)
  }

  const handleWorkshopUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    setWorkshopUploading(true)
    setErrMsg('')
    try {
      for (let i = 0; i < files.length; i++) {
        const fd = new FormData()
        fd.append('file', files[i])
        fd.append('folder', 'protokeylabs/workshop')
        const res = await adminApi.uploadMedia(fd)
        if (res?.url) {
          setWorkshopImages((prev) => [
            ...prev,
            { url: String(res.url), caption: '', aspect: 'auto' as const },
          ].slice(0, 24))
        }
      }
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setErrMsg(apiMsg || 'Workshop photo upload failed.')
    } finally {
      setWorkshopUploading(false)
      if (workshopFileInputRef.current) workshopFileInputRef.current.value = ''
    }
  }

  const buildConfig = (): Record<string, unknown> | null => {
    switch (secType) {
      case 'statement':
        return {
          headline: headline.trim(),
          link_label: linkLabel.trim() || null,
          link_type: linkType,
          link_target: linkTarget.trim() || null,
          link_url: linkUrl.trim() || null,
          open_in_new_tab: openInNewTab,
        }
      case 'collection_tiles':
        return { collection_ids: tileColIds }
      case 'promo_tiles':
        return { tiles: promoTiles }
      case 'wide_banner':
        return {
          desktop_image: wideDesktop.trim(),
          mobile_image: wideMobile.trim(),
          link_type: linkType,
          link_target: linkTarget.trim() || null,
          link_url: linkUrl.trim() || null,
          open_in_new_tab: openInNewTab,
        }
      case 'usp_strip':
        return { items: uspItems }
      case 'commission_cta':
        return { cta_label: ctaLabel.trim() || 'Request custom quote', href: ctaHref.trim() || '/custom-order' }
      case 'workshop_gallery':
        return {
          images: workshopImages
            .filter((img) => img.url.trim() !== '')
            .slice(0, 24)
            .map((img) => ({
              url: img.url.trim(),
              caption: img.caption?.trim() || null,
              aspect: img.aspect || 'auto',
            })),
        }
      default:
        return null
    }
  }

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFieldErrors({})
    setErrMsg('')

    const payload: Record<string, unknown> = {
      ...(editing ? {} : { type: secType }),
      title: title.trim() || null,
      subtitle: subtitle.trim() || null,
      collection_id: ['product_grid', 'product_carousel'].includes(secType) && collectionId ? Number(collectionId) : null,
      config: buildConfig(),
      is_active: secActive,
    }

    try {
      if (editing) {
        await adminApi.updateHomeSection(editing.id, payload)
        setMsg('Section updated.')
      } else {
        await adminApi.createHomeSection(payload)
        setMsg('Section added to layout.')
      }
      setModalOpen(false)
      await loadAll()
      setTimeout(() => setMsg(''), 4000)
    } catch (err: unknown) {
      const errData = (err as { response?: { data?: { message?: string; errors?: FieldErrors } } })?.response?.data
      if (errData?.errors) setFieldErrors(errData.errors)
      setErrMsg(errData?.message || 'Could not save section.')
    } finally {
      setSaving(false)
    }
  }

  const handleMove = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir
    // Index 0 is banner_hero and stays fixed first
    if (idx === 0 || target <= 0 || target >= sections.length) return
    const next = [...sections]
    const [moved] = next.splice(idx, 1)
    next.splice(target, 0, moved)
    setSections(next)
    try {
      await adminApi.reorderHomeSections(next.map((s) => s.id))
      await loadAll()
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setErrMsg(apiMsg || 'Could not reorder sections.')
      await loadAll()
    }
  }

  const handleToggleSection = async (sec: AdminHomeSection) => {
    try {
      await adminApi.updateHomeSection(sec.id, { is_active: !sec.is_active })
      await loadAll()
    } catch {
      setErrMsg('Could not toggle section.')
    }
  }

  const handleDeleteSection = async (sec: AdminHomeSection) => {
    if (!confirm(`Remove "${sec.title || SECTION_LABELS[sec.type]}" from layout?`)) return
    setErrMsg('')
    try {
      await adminApi.deleteHomeSection(sec.id)
      setMsg('Section removed.')
      await loadAll()
      setTimeout(() => setMsg(''), 4000)
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setErrMsg(apiMsg || 'Could not delete section.')
    }
  }

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setErrMsg('')
    try {
      if (faqEditing) {
        await adminApi.updateFaq(faqEditing.id, { question: faqQ, answer: faqA, is_active: true })
        setMsg('FAQ updated.')
      } else {
        await adminApi.createFaq({ question: faqQ, answer: faqA, is_active: true })
        setMsg('FAQ created.')
      }
      setFaqEditing(null)
      setFaqQ('')
      setFaqA('')
      await loadAll()
      setTimeout(() => setMsg(''), 4000)
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setErrMsg(apiMsg || 'Could not save FAQ.')
    } finally {
      setSaving(false)
    }
  }

  const toggleCollectionTileId = (id: number) => {
    setTileColIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 6 ? [...prev, id] : prev
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">Home layout</h1>
          <p className="text-sm text-[#A09FA8] mt-1">Manage homepage section order, configuration, and FAQs</p>
        </div>

        {tab === 'sections' && (
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2 min-h-[44px] rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-sm cursor-pointer w-fit"
          >
            Add section
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 border-b border-[#262626] pb-3">
        <button
          type="button"
          onClick={() => setTab('sections')}
          className={`px-4 py-2 rounded-[6px] text-sm cursor-pointer border ${
            tab === 'sections'
              ? 'bg-[#E8A03A] text-[#0A0A0A] border-[#E8A03A] font-semibold'
              : 'bg-[#121212] text-[#A09FA8] border-[#262626]'
          }`}
        >
          Sections ({sections.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('faqs')}
          className={`px-4 py-2 rounded-[6px] text-sm cursor-pointer border ${
            tab === 'faqs'
              ? 'bg-[#E8A03A] text-[#0A0A0A] border-[#E8A03A] font-semibold'
              : 'bg-[#121212] text-[#A09FA8] border-[#262626]'
          }`}
        >
          FAQs ({faqs.length})
        </button>
      </div>

      {msg && (
        <div className="p-3.5 rounded-[6px] bg-[#181818] border border-[#4CAF7D] text-[#4CAF7D] text-sm">
          {msg}
        </div>
      )}

      {errMsg && !modalOpen && (
        <div className="p-3.5 rounded-[6px] bg-[#181818] border border-[#E5605A] text-[#E5605A] text-sm">
          {errMsg}
        </div>
      )}

      {tab === 'sections' ? (
        loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-[10px]" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {sections.map((sec, idx) => {
              const isHero = sec.type === 'banner_hero'
              return (
                <div
                  key={sec.id}
                  className="p-4 rounded-[10px] bg-[#121212] border border-[#262626] flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-[#E8A03A] px-2 py-0.5 rounded-[6px] bg-[#181818] border border-[#262626]">
                        {sec.type}
                      </span>
                      <span className="text-base font-semibold text-[#F4F2EE] truncate">
                        {sec.title || SECTION_LABELS[sec.type] || sec.type}
                      </span>
                    </div>
                    <div className="text-xs text-[#A09FA8]">
                      {sec.collection ? `Collection: ${sec.collection.name}` : sec.subtitle || SECTION_LABELS[sec.type]}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {!isHero && (
                      <>
                        <button
                          type="button"
                          disabled={idx <= 1}
                          onClick={() => handleMove(idx, -1)}
                          className="px-3 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#F4F2EE] disabled:opacity-40 cursor-pointer"
                        >
                          Up
                        </button>
                        <button
                          type="button"
                          disabled={idx === sections.length - 1}
                          onClick={() => handleMove(idx, 1)}
                          className="px-3 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#F4F2EE] disabled:opacity-40 cursor-pointer"
                        >
                          Down
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => handleToggleSection(sec)}
                      className={`px-3 py-1.5 rounded-[6px] border text-xs font-mono cursor-pointer ${
                        sec.is_active
                          ? 'bg-[#181818] border-[#4CAF7D] text-[#4CAF7D]'
                          : 'bg-[#181818] border-[#262626] text-[#A09FA8]'
                      }`}
                    >
                      {sec.is_active ? 'Active' : 'Hidden'}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEdit(sec)}
                      className="px-3 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
                    >
                      Edit
                    </button>

                    {!isHero ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteSection(sec)}
                        className="px-3 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#E5605A] hover:border-[#E5605A] cursor-pointer"
                      >
                        Delete
                      </button>
                    ) : (
                      <span className="text-xs font-mono text-[#A09FA8] px-2">Fixed first</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSaveFaq} className="lg:col-span-5 p-5 rounded-[10px] bg-[#121212] border border-[#262626] space-y-4 text-sm">
            <h2 className="text-base font-semibold text-[#F4F2EE]">{faqEditing ? 'Edit FAQ' : 'Add FAQ'}</h2>
            <div>
              <label className="block text-[#A09FA8] mb-1">Question</label>
              <input
                type="text"
                required
                value={faqQ}
                onChange={(e) => setFaqQ(e.target.value)}
                className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
              />
            </div>
            <div>
              <label className="block text-[#A09FA8] mb-1">Answer</label>
              <textarea
                required
                rows={4}
                value={faqA}
                onChange={(e) => setFaqA(e.target.value)}
                className="w-full bg-[#181818] border border-[#262626] rounded-[6px] p-3 text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold cursor-pointer"
              >
                {faqEditing ? 'Update FAQ' : 'Add FAQ'}
              </button>
              {faqEditing && (
                <button
                  type="button"
                  onClick={() => {
                    setFaqEditing(null)
                    setFaqQ('')
                    setFaqA('')
                  }}
                  className="px-4 py-2 rounded-[6px] bg-[#181818] border border-[#262626] text-[#A09FA8] cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {faqs.length === 0 ? (
              <div className="p-8 rounded-[10px] bg-[#121212] border border-[#262626] text-center text-sm text-[#A09FA8]">
                No FAQs created yet.
              </div>
            ) : (
              faqs.map((faq) => (
                <div key={faq.id} className="p-4 rounded-[10px] bg-[#121212] border border-[#262626] space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="text-base font-semibold text-[#F4F2EE]">{faq.question}</h3>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setFaqEditing(faq)
                          setFaqQ(faq.question)
                          setFaqA(faq.answer)
                        }}
                        className="px-2.5 py-1 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#F4F2EE] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminApi.deleteFaq(faq.id)
                          await loadAll()
                        }}
                        className="px-2.5 py-1 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#E5605A] cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-[#A09FA8]">{faq.answer}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#121212] border border-[#262626] rounded-[10px] w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-[#262626]">
              <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">
                {editing ? `Edit section (${secType})` : 'Add homepage section'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-9 h-9 inline-flex items-center justify-center rounded-[6px] bg-[#181818] border border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            {errMsg && (
              <div className="p-3 rounded-[6px] bg-[#181818] border border-[#E5605A] text-sm text-[#E5605A]">
                {errMsg}
              </div>
            )}

            <form onSubmit={handleSaveSection} className="space-y-4 text-sm">
              {!editing && (
                <div>
                  <label className="block text-[#A09FA8] mb-1">Section type</label>
                  <select
                    value={secType}
                    onChange={(e) => setSecType(e.target.value as HomeSectionType)}
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  >
                    {Object.entries(SECTION_LABELS)
                      .filter(([key]) => key !== 'banner_hero')
                      .map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#A09FA8] mb-1">Heading (optional)</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  />
                  {fieldErrors.title && <p className="text-xs text-[#E5605A] mt-1">{fieldErrors.title[0]}</p>}
                </div>

                <div>
                  <label className="block text-[#A09FA8] mb-1">Subtitle (optional)</label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  />
                </div>
              </div>

              {(secType === 'product_grid' || secType === 'product_carousel') && (
                <div>
                  <label className="block text-[#A09FA8] mb-1">Collection</label>
                  <select
                    value={collectionId}
                    onChange={(e) => setCollectionId(e.target.value)}
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  >
                    <option value="">Select collection...</option>
                    {collections.map((c) => (
                      <option key={c.id} value={String(c.id)}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.collection_id && (
                    <p className="text-xs text-[#E5605A] mt-1">{fieldErrors.collection_id[0]}</p>
                  )}
                </div>
              )}

              {secType === 'collection_tiles' && (
                <div className="p-4 rounded-[6px] bg-[#181818] border border-[#262626] space-y-2">
                  <div className="text-[#F4F2EE] font-medium">Select 3 to 6 collections ({tileColIds.length} chosen)</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {collections.map((c) => (
                      <label key={c.id} className="flex items-center gap-2 text-xs text-[#F4F2EE] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={tileColIds.includes(c.id)}
                          onChange={() => toggleCollectionTileId(c.id)}
                          className="accent-[#E8A03A]"
                        />
                        <span>{c.name}</span>
                      </label>
                    ))}
                  </div>
                  {fieldErrors['config.collection_ids'] && (
                    <p className="text-xs text-[#E5605A] mt-1">{fieldErrors['config.collection_ids'][0]}</p>
                  )}
                </div>
              )}

              {secType === 'statement' && (
                <div className="p-4 rounded-[6px] bg-[#181818] border border-[#262626] space-y-3">
                  <div>
                    <label className="block text-[#A09FA8] mb-1">Statement line</label>
                    <input
                      type="text"
                      required
                      maxLength={200}
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      placeholder="Hand-painted in small production batches"
                      className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE]"
                    />
                    {fieldErrors['config.headline'] && (
                      <p className="text-xs text-[#E5605A] mt-1">{fieldErrors['config.headline'][0]}</p>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[#A09FA8] mb-1">Button text (optional)</label>
                      <input
                        type="text"
                        value={linkLabel}
                        onChange={(e) => setLinkLabel(e.target.value)}
                        className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE]"
                      />
                    </div>
                    <div>
                      <label className="block text-[#A09FA8] mb-1">Link type</label>
                      <select
                        value={linkType}
                        onChange={(e) => setLinkType(e.target.value as BannerLinkType)}
                        className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE]"
                      >
                        <option value="none">None</option>
                        <option value="url">URL</option>
                        <option value="collection">Collection</option>
                      </select>
                    </div>
                    {linkType === 'url' && (
                      <div>
                        <label className="block text-[#A09FA8] mb-1">Link URL</label>
                        <input
                          type="text"
                          value={linkUrl}
                          onChange={(e) => setLinkUrl(e.target.value)}
                          placeholder="/shop or https://..."
                          className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE] font-mono"
                        />
                        {fieldErrors['config.link_url'] && (
                          <p className="text-xs text-[#E5605A] mt-1">{fieldErrors['config.link_url'][0]}</p>
                        )}
                      </div>
                    )}
                    {linkType === 'collection' && (
                      <div>
                        <label className="block text-[#A09FA8] mb-1">Collection slug</label>
                        <input
                          type="text"
                          value={linkTarget}
                          onChange={(e) => setLinkTarget(e.target.value)}
                          placeholder="featured"
                          className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE] font-mono"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {secType === 'wide_banner' && (
                <div className="p-4 rounded-[6px] bg-[#181818] border border-[#262626] space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[#A09FA8] mb-1">Desktop image URL</label>
                      <input
                        type="text"
                        required
                        value={wideDesktop}
                        onChange={(e) => setWideDesktop(e.target.value)}
                        className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE] font-mono"
                      />
                      {fieldErrors['config.desktop_image'] && (
                        <p className="text-xs text-[#E5605A] mt-1">{fieldErrors['config.desktop_image'][0]}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-[#A09FA8] mb-1">Mobile image URL</label>
                      <input
                        type="text"
                        required
                        value={wideMobile}
                        onChange={(e) => setWideMobile(e.target.value)}
                        className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE] font-mono"
                      />
                      {fieldErrors['config.mobile_image'] && (
                        <p className="text-xs text-[#E5605A] mt-1">{fieldErrors['config.mobile_image'][0]}</p>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[#A09FA8] mb-1">Link type</label>
                      <select
                        value={linkType}
                        onChange={(e) => setLinkType(e.target.value as BannerLinkType)}
                        className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE]"
                      >
                        <option value="none">None</option>
                        <option value="url">URL</option>
                        <option value="collection">Collection</option>
                        <option value="series">Series</option>
                      </select>
                    </div>
                    {linkType === 'url' && (
                      <div>
                        <label className="block text-[#A09FA8] mb-1">URL</label>
                        <input
                          type="text"
                          value={linkUrl}
                          onChange={(e) => setLinkUrl(e.target.value)}
                          placeholder="/shop or https://..."
                          className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE] font-mono"
                        />
                        {fieldErrors['config.link_url'] && (
                          <p className="text-xs text-[#E5605A] mt-1">{fieldErrors['config.link_url'][0]}</p>
                        )}
                      </div>
                    )}
                    {(linkType === 'collection' || linkType === 'series') && (
                      <div>
                        <label className="block text-[#A09FA8] mb-1">Target slug</label>
                        <input
                          type="text"
                          value={linkTarget}
                          onChange={(e) => setLinkTarget(e.target.value)}
                          className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE] font-mono"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {secType === 'promo_tiles' && (
                <div className="p-4 rounded-[6px] bg-[#181818] border border-[#262626] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-[#F4F2EE]">Promo tiles (2 to 4)</span>
                    <div className="flex gap-2">
                      {promoTiles.length < 4 && (
                        <button
                          type="button"
                          onClick={() => setPromoTiles((prev) => [...prev, emptyPromoTile()])}
                          className="px-2.5 py-1 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#E8A03A] cursor-pointer"
                        >
                          Add tile
                        </button>
                      )}
                    </div>
                  </div>
                  {promoTiles.map((tile, idx) => (
                    <div key={idx} className="p-3 rounded-[6px] bg-[#121212] border border-[#262626] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-[#A09FA8]">Tile {idx + 1}</span>
                        {promoTiles.length > 2 && (
                          <button
                            type="button"
                            onClick={() => setPromoTiles((prev) => prev.filter((_, i) => i !== idx))}
                            className="text-xs text-[#E5605A] cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Label (optional)"
                          value={tile.label}
                          onChange={(e) => {
                            const next = [...promoTiles]
                            next[idx] = { ...next[idx], label: e.target.value }
                            setPromoTiles(next)
                          }}
                          className="bg-[#181818] border border-[#262626] rounded-[6px] px-3 py-1.5 text-xs text-[#F4F2EE]"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Image URL"
                          value={tile.desktop_image}
                          onChange={(e) => {
                            const next = [...promoTiles]
                            next[idx] = { ...next[idx], desktop_image: e.target.value, mobile_image: next[idx].mobile_image || e.target.value }
                            setPromoTiles(next)
                          }}
                          className="bg-[#181818] border border-[#262626] rounded-[6px] px-3 py-1.5 text-xs font-mono text-[#F4F2EE]"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <select
                          value={tile.link_type}
                          onChange={(e) => {
                            const next = [...promoTiles]
                            next[idx] = { ...next[idx], link_type: e.target.value as BannerLinkType }
                            setPromoTiles(next)
                          }}
                          className="bg-[#181818] border border-[#262626] rounded-[6px] px-3 py-1.5 text-xs text-[#F4F2EE]"
                        >
                          <option value="none">No link</option>
                          <option value="url">Custom URL</option>
                          <option value="collection">Collection</option>
                          <option value="series">Series</option>
                        </select>
                        {tile.link_type === 'url' ? (
                          <input
                            type="text"
                            placeholder="/shop or https://..."
                            value={tile.link_url}
                            onChange={(e) => {
                              const next = [...promoTiles]
                              next[idx] = { ...next[idx], link_url: e.target.value }
                              setPromoTiles(next)
                            }}
                            className="bg-[#181818] border border-[#262626] rounded-[6px] px-3 py-1.5 text-xs font-mono text-[#F4F2EE]"
                          />
                        ) : tile.link_type !== 'none' ? (
                          <input
                            type="text"
                            placeholder="Target slug"
                            value={tile.link_target}
                            onChange={(e) => {
                              const next = [...promoTiles]
                              next[idx] = { ...next[idx], link_target: e.target.value }
                              setPromoTiles(next)
                            }}
                            className="bg-[#181818] border border-[#262626] rounded-[6px] px-3 py-1.5 text-xs font-mono text-[#F4F2EE]"
                          />
                        ) : null}
                      </div>
                    </div>
                  ))}
                  {fieldErrors['config.tiles'] && (
                    <p className="text-xs text-[#E5605A]">{fieldErrors['config.tiles'][0]}</p>
                  )}
                </div>
              )}

              {secType === 'usp_strip' && (
                <div className="p-4 rounded-[6px] bg-[#181818] border border-[#262626] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-[#F4F2EE]">Value propositions (3 to 4)</span>
                    {uspItems.length < 4 && (
                      <button
                        type="button"
                        onClick={() => setUspItems((prev) => [...prev, { title: '', detail: '' }])}
                        className="px-2.5 py-1 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#E8A03A] cursor-pointer"
                      >
                        Add item
                      </button>
                    )}
                  </div>
                  {uspItems.map((it, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Title"
                        value={it.title}
                        onChange={(e) => {
                          const next = [...uspItems]
                          next[idx] = { ...next[idx], title: e.target.value }
                          setUspItems(next)
                        }}
                        className="bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-1.5 text-xs text-[#F4F2EE]"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Detail"
                          value={it.detail}
                          onChange={(e) => {
                            const next = [...uspItems]
                            next[idx] = { ...next[idx], detail: e.target.value }
                            setUspItems(next)
                          }}
                          className="flex-1 bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-1.5 text-xs text-[#F4F2EE]"
                        />
                        {uspItems.length > 3 && (
                          <button
                            type="button"
                            onClick={() => setUspItems((prev) => prev.filter((_, i) => i !== idx))}
                            className="text-xs text-[#E5605A] cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {fieldErrors['config.items'] && (
                    <p className="text-xs text-[#E5605A]">{fieldErrors['config.items'][0]}</p>
                  )}
                </div>
              )}

              {secType === 'commission_cta' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-[6px] bg-[#181818] border border-[#262626]">
                  <div>
                    <label className="block text-[#A09FA8] mb-1">Button label</label>
                    <input
                      type="text"
                      value={ctaLabel}
                      onChange={(e) => setCtaLabel(e.target.value)}
                      className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#A09FA8] mb-1">Link path</label>
                    <input
                      type="text"
                      value={ctaHref}
                      onChange={(e) => setCtaHref(e.target.value)}
                      className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE] font-mono"
                    />
                  </div>
                </div>
              )}

              {secType === 'workshop_gallery' && (
                <div className="p-4 rounded-[6px] bg-[#181818] border border-[#262626] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-medium text-[#F4F2EE]">Workshop masonry photos (1 to 24)</span>
                      <p className="text-xs text-[#A09FA8] mt-0.5">
                        Uploaded directly to Cloudinary (<span className="font-mono">protokeylabs/workshop</span>). Auto-watermarked if logo watermark is enabled in Settings.
                      </p>
                    </div>
                    <div>
                      <input
                        ref={workshopFileInputRef}
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleWorkshopUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={workshopUploading || workshopImages.length >= 24}
                        onClick={() => workshopFileInputRef.current?.click()}
                        className="px-3.5 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        {workshopUploading ? 'Uploading...' : 'Upload workshop photos'}
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={workshopUrlInput}
                      onChange={(e) => setWorkshopUrlInput(e.target.value)}
                      placeholder="Or paste https:// image URL..."
                      className="flex-1 bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-1.5 text-xs text-[#F4F2EE] font-mono"
                    />
                    <button
                      type="button"
                      disabled={!workshopUrlInput.trim() || workshopImages.length >= 24}
                      onClick={() => {
                        setWorkshopImages((prev) => [
                          ...prev,
                          { url: workshopUrlInput.trim(), caption: '', aspect: 'auto' as const },
                        ])
                        setWorkshopUrlInput('')
                      }}
                      className="px-3 py-1.5 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#E8A03A] cursor-pointer disabled:opacity-50"
                    >
                      Add URL
                    </button>
                  </div>

                  {workshopImages.length > 0 && (
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                      {workshopImages.map((img, idx) => (
                        <div
                          key={`${img.url}-${idx}`}
                          className="flex items-start gap-2.5 p-2.5 rounded-[6px] bg-[#121212] border border-[#262626]"
                        >
                          <img
                            src={img.url}
                            alt={img.caption || `Workshop photo ${idx + 1}`}
                            className="w-14 h-14 rounded-[4px] object-cover border border-[#262626] shrink-0"
                          />
                          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <input
                              type="text"
                              maxLength={140}
                              value={img.caption || ''}
                              onChange={(e) => {
                                const next = [...workshopImages]
                                next[idx] = { ...next[idx], caption: e.target.value }
                                setWorkshopImages(next)
                              }}
                              placeholder="Caption (e.g. 8K Resin Curing Bay)"
                              className="sm:col-span-2 bg-[#181818] border border-[#262626] rounded-[6px] px-2.5 py-1.5 text-xs text-[#F4F2EE]"
                            />
                            <select
                              value={img.aspect || 'auto'}
                              onChange={(e) => {
                                const next = [...workshopImages]
                                next[idx] = { ...next[idx], aspect: e.target.value as WorkshopGalleryImage['aspect'] }
                                setWorkshopImages(next)
                              }}
                              className="bg-[#181818] border border-[#262626] rounded-[6px] px-2 py-1.5 text-xs text-[#F4F2EE]"
                            >
                              <option value="auto">Natural aspect</option>
                              <option value="portrait">Portrait (3:4)</option>
                              <option value="landscape">Landscape (4:3)</option>
                              <option value="square">Square (1:1)</option>
                            </select>
                          </div>
                          <button
                            type="button"
                            aria-label="Remove workshop image"
                            onClick={() => setWorkshopImages((prev) => prev.filter((_, i) => i !== idx))}
                            className="p-1.5 rounded-[6px] text-[#E5605A] hover:bg-[#181818] cursor-pointer"
                          >
                            <CloseIcon size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {fieldErrors['config.images'] && (
                    <p className="text-xs text-[#E5605A]">{fieldErrors['config.images'][0]}</p>
                  )}
                </div>
              )}

              <label className="flex items-center gap-2 text-[#F4F2EE] cursor-pointer">
                <input
                  type="checkbox"
                  checked={secActive}
                  onChange={(e) => setSecActive(e.target.checked)}
                  className="accent-[#E8A03A]"
                />
                Visible on homepage
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#262626]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-[6px] bg-[#181818] border border-[#262626] text-[#A09FA8] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editing ? 'Save section' : 'Add section'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
