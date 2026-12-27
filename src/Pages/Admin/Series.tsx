import React, { useState, useEffect, useRef } from 'react'
import { adminApi } from '@/services/api'
import { CloseIcon } from '@/components/icons'
import { Skeleton } from '@/components/ui/skeleton'
import { RichTextEditor } from '@/components/ui/RichTextEditor'

interface AdminSeriesRow {
  id: number
  name: string
  slug?: string
  accent_color?: string
  cover_image?: string | null
  description?: string | null
  is_active?: boolean
  sort_order?: number
  products_count?: number
}

const emptyForm = () => ({
  name: '',
  slug: '',
  accent_color: '#E8A03A',
  cover_image: '',
  description: '',
  is_active: true,
  sort_order: 0,
})

export const AdminSeries: React.FC = () => {
  const [series, setSeries] = useState<AdminSeriesRow[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<AdminSeriesRow | null>(null)
  const [formData, setFormData] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)
  const coverInputRef = useRef<HTMLInputElement | null>(null)
  const [msg, setMsg] = useState('')
  const [errMsg, setErrMsg] = useState('')

  const loadSeries = async () => {
    try {
      setLoading(true)
      const res = await adminApi.getSeries()
      setSeries(res.series || [])
    } catch {
      setErrMsg('Failed to load series.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSeries()
  }, [])

  const openCreate = () => {
    setEditing(null)
    setFormData({
      ...emptyForm(),
      sort_order: series.length + 1,
    })
    setErrMsg('')
    setModalOpen(true)
  }

  const openEdit = (item: AdminSeriesRow) => {
    setEditing(item)
    setFormData({
      name: item.name || '',
      slug: item.slug || '',
      accent_color: item.accent_color || '#E8A03A',
      cover_image: item.cover_image || '',
      description: item.description || '',
      is_active: item.is_active !== false,
      sort_order: Number(item.sort_order ?? 0),
    })
    setErrMsg('')
    setModalOpen(true)
  }

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingCover(true)
    setErrMsg('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('folder', 'protokeylabs/series')
      const res = await adminApi.uploadMedia(fd)
      if (res?.url) {
        setFormData((prev) => ({ ...prev, cover_image: String(res.url) }))
      }
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setErrMsg(apiMsg || 'Cover image upload failed.')
    } finally {
      setUploadingCover(false)
      if (coverInputRef.current) coverInputRef.current.value = ''
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setErrMsg('')
    const payload = {
      name: formData.name.trim(),
      slug: formData.slug.trim() || null,
      accent_color: formData.accent_color.trim() || '#E8A03A',
      cover_image: formData.cover_image.trim() || null,
      description: formData.description || null,
      is_active: formData.is_active,
      sort_order: Number(formData.sort_order) || 0,
    }
    try {
      if (editing) {
        await adminApi.updateSeries(editing.id, payload)
        setMsg('Series updated.')
      } else {
        await adminApi.createSeries(payload)
        setMsg('Series created.')
      }
      setModalOpen(false)
      await loadSeries()
      setTimeout(() => setMsg(''), 4000)
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setErrMsg(apiMsg || 'Could not save series.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (confirm('Delete this series?')) {
      try {
        await adminApi.deleteSeries(id)
        setSeries((prev) => prev.filter((s) => s.id !== id))
        setMsg('Series deleted.')
        setTimeout(() => setMsg(''), 4000)
      } catch {
        setErrMsg('Error deleting series.')
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">Series</h1>
          <p className="text-sm text-[#A09FA8] mt-1">Manage anime and gaming series tags and cover imagery</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="px-4 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-sm cursor-pointer w-fit"
        >
          New series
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, idx) => <Skeleton key={idx} className="h-24 w-full rounded-[10px]" />)
        ) : (
          series.map((s) => (
            <div
              key={s.id}
              className="p-5 rounded-[10px] bg-[#121212] border border-[#262626] flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                {s.cover_image ? (
                  <img
                    src={s.cover_image}
                    alt={s.name}
                    className="w-12 h-12 rounded-[6px] object-cover border border-[#262626] shrink-0"
                  />
                ) : (
                  <div
                    className="w-12 h-12 rounded-[6px] border border-[#262626] bg-[#181818] flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full"
                      style={{ backgroundColor: s.accent_color || '#E8A03A' }}
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="font-semibold text-[#F4F2EE] text-base truncate">{s.name}</div>
                  <div className="text-xs font-mono text-[#A09FA8] flex items-center gap-2">
                    <span>{s.products_count || 0} items</span>
                    {s.is_active === false && (
                      <span className="text-[#E5605A]">Hidden</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(s)}
                  className="px-2.5 py-1 rounded-[6px] border border-[#262626] text-xs text-[#F4F2EE] hover:border-[#E8A03A] hover:text-[#E8A03A] cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(s.id)}
                  className="px-2.5 py-1 rounded-[6px] border border-[#262626] text-xs text-[#E5605A] hover:border-[#E5605A] cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 overflow-y-auto">
          <div className="w-full max-w-lg bg-[#121212] border border-[#262626] rounded-[10px] p-6 text-sm space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-[#262626]">
              <h2 className="text-lg font-semibold text-[#F4F2EE]">
                {editing ? `Edit series: ${editing.name}` : 'Add series'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-9 h-9 inline-flex items-center justify-center rounded-[6px] border border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
              >
                <CloseIcon size={16} />
              </button>
            </div>

            {errMsg && (
              <div className="p-3 rounded-[6px] bg-[#181818] border border-[#E5605A] text-[#E5605A] text-xs">
                {errMsg}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-[#A09FA8] mb-1">Series name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-base text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#A09FA8] mb-1">Slug (optional)</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                    placeholder="auto-from-name"
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-sm text-[#F4F2EE] font-mono focus:outline-none focus:border-[#E8A03A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-[#A09FA8] mb-1">Accent hex color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(formData.accent_color) ? formData.accent_color : '#E8A03A'}
                      onChange={(e) => setFormData({ ...formData, accent_color: e.target.value })}
                      className="w-10 h-10 rounded-[6px] border border-[#262626] bg-[#181818] p-0.5 cursor-pointer shrink-0"
                    />
                    <input
                      type="text"
                      required
                      value={formData.accent_color}
                      onChange={(e) => setFormData({ ...formData, accent_color: e.target.value })}
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-sm text-[#F4F2EE] font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#A09FA8] mb-1">Sort order</label>
                  <input
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) => setFormData({ ...formData, sort_order: Number(e.target.value) || 0 })}
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-sm text-[#F4F2EE] font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-[#A09FA8]">Cover image</label>
                <div className="flex items-center gap-3">
                  {formData.cover_image && (
                    <img
                      src={formData.cover_image}
                      alt="Series cover preview"
                      className="w-14 h-14 rounded-[6px] object-cover border border-[#262626] shrink-0"
                    />
                  )}
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleCoverUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingCover}
                    onClick={() => coverInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-xs font-medium text-[#F4F2EE] cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    {uploadingCover ? 'Uploading...' : 'Upload cover'}
                  </button>
                  <input
                    type="url"
                    value={formData.cover_image}
                    onChange={(e) => setFormData({ ...formData, cover_image: e.target.value })}
                    placeholder="https://... or upload"
                    className="flex-1 bg-[#181818] border border-[#262626] rounded-[6px] px-3 py-2 text-xs text-[#F4F2EE] font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#A09FA8] mb-1">Description (optional)</label>
                <RichTextEditor
                  value={formData.description}
                  onChange={(html) => setFormData({ ...formData, description: html })}
                  placeholder="Series backstory or notes..."
                  minHeight={100}
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-[#F4F2EE] cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="accent-[#E8A03A]"
                />
                Active on storefront
              </label>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#262626]">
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
                  {saving ? 'Saving...' : editing ? 'Save changes' : 'Create series'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
