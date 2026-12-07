import React, { useState, useEffect } from 'react'
import { adminApi } from '@/services/api'
import { AdminBanner, BannerLinkType } from '@/types'
import { CloseIcon } from '@/components/icons'
import { Skeleton } from '@/components/ui/skeleton'

interface LookupOption {
  value: string
  label: string
}

interface FieldErrors {
  [key: string]: string[]
}

const formatLocalInput = (iso?: string | null) => {
  if (!iso) return ''
  return iso.slice(0, 16)
}

export const AdminBanners: React.FC = () => {
  const [banners, setBanners] = useState<AdminBanner[]>([])
  const [activeCount, setActiveCount] = useState(0)
  const [maxActive, setMaxActive] = useState(5)
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<AdminBanner | null>(null)

  const [collections, setCollections] = useState<LookupOption[]>([])
  const [seriesList, setSeriesList] = useState<LookupOption[]>([])
  const [categories, setCategories] = useState<LookupOption[]>([])
  const [products, setProducts] = useState<LookupOption[]>([])

  const [title, setTitle] = useState('')
  const [desktopImage, setDesktopImage] = useState('')
  const [mobileImage, setMobileImage] = useState('')
  const [linkType, setLinkType] = useState<BannerLinkType>('none')
  const [linkTarget, setLinkTarget] = useState('')
  const [linkUrl, setLinkUrl] = useState('')
  const [openInNewTab, setOpenInNewTab] = useState(false)
  const [startsAt, setStartsAt] = useState('')
  const [endsAt, setEndsAt] = useState('')
  const [isActive, setIsActive] = useState(true)

  const [uploadingVariant, setUploadingVariant] = useState<'desktop' | 'mobile' | null>(null)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [errMsg, setErrMsg] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  const loadAll = async () => {
    try {
      setLoading(true)
      const [bRes, cRes, sRes, catRes, pRes] = await Promise.all([
        adminApi.getBanners(),
        adminApi.getCollections(),
        adminApi.getSeries(),
        adminApi.getCategories(),
        adminApi.getProducts(1),
      ])
      setBanners(bRes.banners || [])
      setActiveCount(bRes.active_count ?? 0)
      setMaxActive(bRes.max_active ?? 5)
      setCollections((cRes.collections || []).map((c: { slug: string; name: string }) => ({ value: c.slug, label: c.name })))
      setSeriesList((sRes.series || []).map((s: { slug: string; name: string }) => ({ value: s.slug, label: s.name })))
      setCategories((catRes.categories || []).map((c: { slug: string; name: string }) => ({ value: c.slug, label: c.name })))
      setProducts((pRes.products || []).map((p: { slug: string; name: string }) => ({ value: p.slug, label: p.name })))
    } catch {
      setErrMsg('Failed to load banners.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const atLimit = activeCount >= maxActive

  const openCreate = () => {
    if (atLimit) return
    setEditing(null)
    setTitle('')
    setDesktopImage('')
    setMobileImage('')
    setLinkType('none')
    setLinkTarget('')
    setLinkUrl('')
    setOpenInNewTab(false)
    setStartsAt('')
    setEndsAt('')
    setIsActive(true)
    setFieldErrors({})
    setErrMsg('')
    setModalOpen(true)
  }

  const openEdit = (b: AdminBanner) => {
    setEditing(b)
    setTitle(b.title)
    setDesktopImage(b.desktop_image)
    setMobileImage(b.mobile_image)
    setLinkType(b.link_type)
    setLinkTarget(b.link_target || '')
    setLinkUrl(b.link_url || '')
    setOpenInNewTab(Boolean(b.open_in_new_tab))
    setStartsAt(formatLocalInput(b.starts_at))
    setEndsAt(formatLocalInput(b.ends_at))
    setIsActive(Boolean(b.is_active))
    setFieldErrors({})
    setErrMsg('')
    setModalOpen(true)
  }

  const handleUpload = async (variant: 'desktop' | 'mobile', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadingVariant(variant)
    setFieldErrors({})
    setErrMsg('')
    try {
      const fd = new FormData()
      fd.append('variant', variant)
      fd.append('file', file)
      const res = await adminApi.uploadBannerImage(fd)
      if (res?.url) {
        if (variant === 'desktop') setDesktopImage(res.url)
        else setMobileImage(res.url)
      }
    } catch (err: unknown) {
      const errData = (err as { response?: { data?: { message?: string; errors?: FieldErrors } } })?.response?.data
      const fieldKey = variant === 'desktop' ? 'desktop_image' : 'mobile_image'
      const msgText = errData?.errors?.file?.[0] || errData?.message || 'Image upload failed.'
      setFieldErrors((prev) => ({ ...prev, [fieldKey]: [msgText] }))
    } finally {
      setUploadingVariant(null)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFieldErrors({})
    setErrMsg('')

    const payload: Record<string, unknown> = {
      title: title.trim(),
      desktop_image: desktopImage.trim(),
      mobile_image: mobileImage.trim(),
      link_type: linkType,
      link_target: ['collection', 'series', 'category', 'product'].includes(linkType) ? linkTarget.trim() : null,
      link_url: linkType === 'url' ? linkUrl.trim() : null,
      open_in_new_tab: linkType === 'url' ? openInNewTab : false,
      starts_at: startsAt ? startsAt : null,
      ends_at: endsAt ? endsAt : null,
      is_active: isActive,
    }

    try {
      if (editing) {
        await adminApi.updateBanner(editing.id, payload)
        setMsg('Banner updated.')
      } else {
        await adminApi.createBanner(payload)
        setMsg('Banner created.')
      }
      setModalOpen(false)
      await loadAll()
      setTimeout(() => setMsg(''), 4000)
    } catch (err: unknown) {
      const errData = (err as { response?: { data?: { message?: string; errors?: FieldErrors } } })?.response?.data
      if (errData?.errors) setFieldErrors(errData.errors)
      setErrMsg(errData?.message || 'Could not save banner.')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (b: AdminBanner) => {
    setErrMsg('')
    try {
      await adminApi.updateBanner(b.id, { is_active: !b.is_active })
      await loadAll()
    } catch (err: unknown) {
      const errData = (err as { response?: { data?: { message?: string; errors?: FieldErrors } } })?.response?.data
      setErrMsg(errData?.errors?.is_active?.[0] || errData?.message || 'Could not update banner status.')
    }
  }

  const handleDelete = async (b: AdminBanner) => {
    if (!confirm(`Delete banner "${b.title}"?`)) return
    setErrMsg('')
    try {
      await adminApi.deleteBanner(b.id)
      setMsg('Banner deleted.')
      await loadAll()
      setTimeout(() => setMsg(''), 4000)
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setErrMsg(apiMsg || 'Could not delete banner.')
    }
  }

  const handleMove = async (index: number, dir: -1 | 1) => {
    const target = index + dir
    if (target < 0 || target >= banners.length) return
    const next = [...banners]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    setBanners(next)
    try {
      await adminApi.reorderBanners(next.map((b) => b.id))
      await loadAll()
    } catch {
      setErrMsg('Failed to update banner order.')
      await loadAll()
    }
  }

  const targetOptions =
    linkType === 'collection'
      ? collections
      : linkType === 'series'
      ? seriesList
      : linkType === 'category'
      ? categories
      : products

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">Banners</h1>
          <p className="text-sm text-[#A09FA8] mt-1">
            Homepage hero banners. <span className="font-mono text-[#E8A03A]">{activeCount} of {maxActive} active</span>
          </p>
        </div>

        <button
          type="button"
          disabled={atLimit}
          onClick={openCreate}
          className="px-4 py-2 min-h-[44px] rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed w-fit"
        >
          Add banner
        </button>
      </div>

      {atLimit && (
        <div className="p-3.5 rounded-[6px] bg-[#181818] border border-[#E8A03A] text-[#E8A03A] text-sm">
          Maximum of {maxActive} active banners reached. Deactivate an existing banner before adding another.
        </div>
      )}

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

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-[10px]" />
          ))}
        </div>
      ) : banners.length === 0 ? (
        <div className="p-10 rounded-[10px] bg-[#121212] border border-[#262626] text-center text-sm text-[#A09FA8]">
          No banners configured yet. The hero block stays hidden on the storefront until an active banner is added.
        </div>
      ) : (
        <div className="space-y-4">
          {banners.map((b, idx) => (
            <div
              key={b.id}
              className="p-4 rounded-[10px] bg-[#121212] border border-[#262626] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
                <div className="flex items-center gap-2 shrink-0">
                  <img
                    src={b.desktop_image}
                    alt={`${b.title} desktop`}
                    className="w-32 aspect-[8/3] rounded-[6px] object-cover bg-[#181818] border border-[#262626]"
                  />
                  <img
                    src={b.mobile_image}
                    alt={`${b.title} mobile`}
                    className="w-12 aspect-[4/5] rounded-[6px] object-cover bg-[#181818] border border-[#262626]"
                  />
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="text-base font-semibold text-[#F4F2EE] truncate">{b.title}</div>
                  <div className="text-xs font-mono text-[#A09FA8] truncate">
                    Link: {b.link_type} {b.link_target ? `(${b.link_target})` : b.link_url ? `(${b.link_url})` : ''}
                  </div>
                  {(b.starts_at || b.ends_at) && (
                    <div className="text-xs font-mono text-[#A09FA8]">
                      Schedule: {b.starts_at ? b.starts_at.slice(0, 16).replace('T', ' ') : 'Immediate'} to{' '}
                      {b.ends_at ? b.ends_at.slice(0, 16).replace('T', ' ') : 'No end'}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  className="px-3 py-1.5 min-h-[36px] rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#F4F2EE] disabled:opacity-40 cursor-pointer"
                >
                  Up
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === banners.length - 1}
                  className="px-3 py-1.5 min-h-[36px] rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#F4F2EE] disabled:opacity-40 cursor-pointer"
                >
                  Down
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleActive(b)}
                  className={`px-3 py-1.5 min-h-[36px] rounded-[6px] border text-xs font-mono cursor-pointer ${
                    b.is_active
                      ? 'bg-[#181818] border-[#4CAF7D] text-[#4CAF7D]'
                      : 'bg-[#181818] border-[#262626] text-[#A09FA8]'
                  }`}
                >
                  {b.is_active ? 'Active' : 'Inactive'}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(b)}
                  className="px-3 py-1.5 min-h-[36px] rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(b)}
                  className="px-3 py-1.5 min-h-[36px] rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#E5605A] hover:border-[#E5605A] cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#121212] border border-[#262626] rounded-[10px] w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#262626]">
              <div>
                <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">
                  {editing ? 'Edit banner' : 'New banner'}
                </h2>
                <p className="text-xs text-[#A09FA8] mt-1">
                  Recommended desktop: 1920 x 720 (8:3). Mobile: 1080 x 1350 (4:5). JPG, PNG, or WEBP, 2 MB max.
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

            {errMsg && (
              <div className="p-3 rounded-[6px] bg-[#181818] border border-[#E5605A] text-sm text-[#E5605A]">
                {errMsg}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-5 text-sm">
              <div>
                <label className="block text-[#A09FA8] mb-1">Title (admin label & alt text)</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Autumn 8K resin release"
                  className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                />
                {fieldErrors.title && <p className="text-xs text-[#E5605A] mt-1">{fieldErrors.title[0]}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2 p-4 rounded-[6px] bg-[#181818] border border-[#262626]">
                  <div className="flex items-center justify-between gap-2">
                    <label className="font-medium text-[#F4F2EE]">Desktop image (8:3)</label>
                    <label className="px-2.5 py-1 rounded-[6px] bg-[#121212] border border-[#E8A03A] text-xs text-[#E8A03A] cursor-pointer">
                      {uploadingVariant === 'desktop' ? 'Uploading...' : 'Upload desktop'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handleUpload('desktop', e)}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    required
                    value={desktopImage}
                    onChange={(e) => setDesktopImage(e.target.value)}
                    placeholder="https://... or /images/..."
                    className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-xs font-mono text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  />
                  {fieldErrors.desktop_image && (
                    <p className="text-xs text-[#E5605A]">{fieldErrors.desktop_image[0]}</p>
                  )}
                  <div className="w-full aspect-[8/3] rounded-[6px] bg-[#0A0A0A] border border-[#262626] overflow-hidden flex items-center justify-center">
                    {desktopImage ? (
                      <img src={desktopImage} alt="Desktop preview" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs text-[#A09FA8]">Desktop preview (8:3)</span>
                    )}
                  </div>
                </div>

                <div className="space-y-2 p-4 rounded-[6px] bg-[#181818] border border-[#262626]">
                  <div className="flex items-center justify-between gap-2">
                    <label className="font-medium text-[#F4F2EE]">Mobile image (4:5)</label>
                    <label className="px-2.5 py-1 rounded-[6px] bg-[#121212] border border-[#E8A03A] text-xs text-[#E8A03A] cursor-pointer">
                      {uploadingVariant === 'mobile' ? 'Uploading...' : 'Upload mobile'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handleUpload('mobile', e)}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    required
                    value={mobileImage}
                    onChange={(e) => setMobileImage(e.target.value)}
                    placeholder="https://... or /images/..."
                    className="w-full bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-2 text-xs font-mono text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  />
                  {fieldErrors.mobile_image && (
                    <p className="text-xs text-[#E5605A]">{fieldErrors.mobile_image[0]}</p>
                  )}
                  <div className="w-28 mx-auto aspect-[4/5] rounded-[6px] bg-[#0A0A0A] border border-[#262626] overflow-hidden flex items-center justify-center">
                    {mobileImage ? (
                      <img src={mobileImage} alt="Mobile preview" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs text-[#A09FA8] text-center px-2">Mobile (4:5)</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#A09FA8] mb-1">Link type</label>
                  <select
                    value={linkType}
                    onChange={(e) => {
                      setLinkType(e.target.value as BannerLinkType)
                      setLinkTarget('')
                    }}
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  >
                    <option value="none">No link</option>
                    <option value="collection">Collection</option>
                    <option value="series">Series</option>
                    <option value="category">Category</option>
                    <option value="product">Product</option>
                    <option value="url">Custom URL</option>
                  </select>
                </div>

                {['collection', 'series', 'category', 'product'].includes(linkType) && (
                  <div>
                    <label className="block text-[#A09FA8] mb-1">Target {linkType}</label>
                    <select
                      value={linkTarget}
                      onChange={(e) => setLinkTarget(e.target.value)}
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                    >
                      <option value="">Select {linkType}...</option>
                      {targetOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.link_target && (
                      <p className="text-xs text-[#E5605A] mt-1">{fieldErrors.link_target[0]}</p>
                    )}
                  </div>
                )}

                {linkType === 'url' && (
                  <div>
                    <label className="block text-[#A09FA8] mb-1">URL (https:// or /path)</label>
                    <input
                      type="text"
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      placeholder="https://example.com or /shop"
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-[#F4F2EE] font-mono focus:border-[#E8A03A] outline-none"
                    />
                    {fieldErrors.link_url && (
                      <p className="text-xs text-[#E5605A] mt-1">{fieldErrors.link_url[0]}</p>
                    )}
                    <label className="flex items-center gap-2 mt-2 text-xs text-[#A09FA8] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={openInNewTab}
                        onChange={(e) => setOpenInNewTab(e.target.checked)}
                        className="accent-[#E8A03A]"
                      />
                      Open external URL in new tab
                    </label>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#A09FA8] mb-1">Starts at (optional)</label>
                  <input
                    type="datetime-local"
                    value={startsAt}
                    onChange={(e) => setStartsAt(e.target.value)}
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-[#F4F2EE] font-mono focus:border-[#E8A03A] outline-none"
                  />
                  {fieldErrors.starts_at && (
                    <p className="text-xs text-[#E5605A] mt-1">{fieldErrors.starts_at[0]}</p>
                  )}
                </div>

                <div>
                  <label className="block text-[#A09FA8] mb-1">Ends at (optional)</label>
                  <input
                    type="datetime-local"
                    value={endsAt}
                    onChange={(e) => setEndsAt(e.target.value)}
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-[#F4F2EE] font-mono focus:border-[#E8A03A] outline-none"
                  />
                  {fieldErrors.ends_at && (
                    <p className="text-xs text-[#E5605A] mt-1">{fieldErrors.ends_at[0]}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-[#F4F2EE] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="accent-[#E8A03A]"
                  />
                  Active banner
                </label>
                {fieldErrors.is_active && (
                  <p className="text-xs text-[#E5605A] mt-1">{fieldErrors.is_active[0]}</p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#262626]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-[6px] bg-[#181818] border border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editing ? 'Save banner' : 'Create banner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
