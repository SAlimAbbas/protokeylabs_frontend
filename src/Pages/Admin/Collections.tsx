import React, { useState, useEffect } from 'react'
import { adminApi } from '@/services/api'
import { AdminCollection, Product } from '@/types'
import { CloseIcon } from '@/components/icons'
import { Skeleton } from '@/components/ui/skeleton'
import { RichTextEditor } from '@/components/ui/RichTextEditor'

interface SourceOption {
  id: number
  name: string
}

interface FieldErrors {
  [key: string]: string[]
}

export const AdminCollections: React.FC = () => {
  const [collections, setCollections] = useState<AdminCollection[]>([])
  const [seriesList, setSeriesList] = useState<SourceOption[]>([])
  const [categories, setCategories] = useState<SourceOption[]>([])
  const [tags, setTags] = useState<SourceOption[]>([])
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<AdminCollection | null>(null)

  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [type, setType] = useState<'manual' | 'series' | 'category' | 'tag' | 'rule'>('rule')
  const [rule, setRule] = useState<'new_arrivals' | 'sale' | 'featured' | 'bestsellers'>('featured')
  const [sourceId, setSourceId] = useState('')
  const [productLimit, setProductLimit] = useState('12')
  const [isActive, setIsActive] = useState(true)
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([])
  const [productSearch, setProductSearch] = useState('')

  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [errMsg, setErrMsg] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  const loadAll = async () => {
    try {
      setLoading(true)
      const [cRes, sRes, catRes, pRes] = await Promise.all([
        adminApi.getCollections(),
        adminApi.getSeries(),
        adminApi.getCategories(),
        adminApi.getProducts(1),
      ])
      setCollections(cRes.collections || [])
      setTags(cRes.tags || [])
      setSeriesList(sRes.series || [])
      setCategories(catRes.categories || [])
      setAllProducts(pRes.products || [])
    } catch {
      setErrMsg('Failed to load collections.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const openCreate = () => {
    setEditing(null)
    setName('')
    setSlug('')
    setDescription('')
    setCoverImage('')
    setType('rule')
    setRule('featured')
    setSourceId('')
    setProductLimit('12')
    setIsActive(true)
    setSelectedProducts([])
    setProductSearch('')
    setFieldErrors({})
    setErrMsg('')
    setModalOpen(true)
  }

  const openEdit = async (c: AdminCollection) => {
    setEditing(c)
    setName(c.name)
    setSlug(c.slug)
    setDescription(c.description || '')
    setCoverImage(c.cover_image || '')
    setType(c.type)
    setRule(c.rule || 'featured')
    setSourceId(c.source_id ? String(c.source_id) : '')
    setProductLimit(String(c.product_limit || 12))
    setIsActive(Boolean(c.is_active))
    setProductSearch('')
    setFieldErrors({})
    setErrMsg('')
    setModalOpen(true)

    if (c.type === 'manual') {
      try {
        const res = await adminApi.getCollection(c.id)
        setSelectedProducts(res.collection?.products || [])
      } catch {
        setSelectedProducts([])
      }
    } else {
      setSelectedProducts([])
    }
  }

  const addManualProduct = (prod: Product) => {
    if (selectedProducts.some((p) => p.id === prod.id)) return
    setSelectedProducts((prev) => [...prev, prod])
  }

  const removeManualProduct = (id: number) => {
    setSelectedProducts((prev) => prev.filter((p) => p.id !== id))
  }

  const moveManualProduct = (idx: number, dir: -1 | 1) => {
    const target = idx + dir
    if (target < 0 || target >= selectedProducts.length) return
    const next = [...selectedProducts]
    const [item] = next.splice(idx, 1)
    next.splice(target, 0, item)
    setSelectedProducts(next)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFieldErrors({})
    setErrMsg('')

    const payload: Record<string, unknown> = {
      name: name.trim(),
      ...(slug.trim() ? { slug: slug.trim() } : {}),
      description: description.trim() || null,
      cover_image: coverImage.trim() || null,
      type,
      rule: type === 'rule' ? rule : null,
      source_id: ['series', 'category', 'tag'].includes(type) && sourceId ? Number(sourceId) : null,
      product_limit: Number(productLimit) || 12,
      is_active: isActive,
      ...(type === 'manual' ? { product_ids: selectedProducts.map((p) => p.id) } : {}),
    }

    try {
      if (editing) {
        await adminApi.updateCollection(editing.id, payload)
        setMsg('Collection updated.')
      } else {
        await adminApi.createCollection(payload)
        setMsg('Collection created.')
      }
      setModalOpen(false)
      await loadAll()
      setTimeout(() => setMsg(''), 4000)
    } catch (err: unknown) {
      const errData = (err as { response?: { data?: { message?: string; errors?: FieldErrors } } })?.response?.data
      if (errData?.errors) setFieldErrors(errData.errors)
      setErrMsg(errData?.message || 'Could not save collection.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (c: AdminCollection) => {
    if (!confirm(`Delete collection "${c.name}"?`)) return
    setErrMsg('')
    try {
      await adminApi.deleteCollection(c.id)
      setMsg('Collection deleted.')
      await loadAll()
      setTimeout(() => setMsg(''), 4000)
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setErrMsg(apiMsg || 'Could not delete collection.')
    }
  }

  const pickerMatches = allProducts.filter((p) => {
    if (selectedProducts.some((s) => s.id === p.id)) return false
    const q = productSearch.trim().toLowerCase()
    return !q || p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q)
  })

  const sourceList =
    type === 'series' ? seriesList : type === 'category' ? categories : tags

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">Collections</h1>
          <p className="text-sm text-[#A09FA8] mt-1">
            Curated groups for homepage sections and /collections pages
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="px-4 py-2 min-h-[44px] rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-sm cursor-pointer w-fit"
        >
          New collection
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

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-[10px]" />
          ))}
        </div>
      ) : collections.length === 0 ? (
        <div className="p-10 rounded-[10px] bg-[#121212] border border-[#262626] text-center text-sm text-[#A09FA8]">
          No collections created yet.
        </div>
      ) : (
        <div className="bg-[#121212] border border-[#262626] rounded-[10px] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-[#181818] text-[#A09FA8] border-b border-[#262626]">
                <th className="py-3 px-4 font-medium">Name</th>
                <th className="py-3 px-4 font-medium">Type</th>
                <th className="py-3 px-4 font-medium">Limit</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262626]">
              {collections.map((c) => (
                <tr key={c.id} className="hover:bg-[#181818]">
                  <td className="py-3 px-4">
                    <div className="font-medium text-[#F4F2EE]">{c.name}</div>
                    <div className="text-xs font-mono text-[#A09FA8]">/collections/{c.slug}</div>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-[#E8A03A]">
                    {c.type}
                    {c.rule ? ` (${c.rule})` : ''}
                    {c.type === 'manual' && typeof c.products_count === 'number' ? ` (${c.products_count} items)` : ''}
                  </td>
                  <td className="py-3 px-4 font-mono text-[#F4F2EE]">{c.product_limit}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-[6px] text-xs font-mono border bg-[#181818] ${
                        c.is_active ? 'border-[#4CAF7D] text-[#4CAF7D]' : 'border-[#262626] text-[#A09FA8]'
                      }`}
                    >
                      {c.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      className="px-3 py-1 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c)}
                      className="px-3 py-1 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#E5605A] hover:border-[#E5605A] cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#121212] border border-[#262626] rounded-[10px] w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#262626]">
              <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">
                {editing ? 'Edit collection' : 'New collection'}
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

            <form onSubmit={handleSave} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#A09FA8] mb-1">Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="New arrivals"
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  />
                  {fieldErrors.name && <p className="text-xs text-[#E5605A] mt-1">{fieldErrors.name[0]}</p>}
                </div>

                <div>
                  <label className="block text-[#A09FA8] mb-1">Slug (optional)</label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="new-arrivals"
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 font-mono text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  />
                  {fieldErrors.slug && <p className="text-xs text-[#E5605A] mt-1">{fieldErrors.slug[0]}</p>}
                </div>
              </div>

              <div>
                <label className="block text-[#A09FA8] mb-1">Description (optional)</label>
                <RichTextEditor
                  value={description}
                  onChange={setDescription}
                  placeholder="Describe what belongs in this collection..."
                  minHeight={110}
                />
                {fieldErrors.description && (
                  <p className="text-xs text-[#E5605A] mt-1">{fieldErrors.description[0]}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#A09FA8] mb-1">Cover image URL (optional)</label>
                  <input
                    type="text"
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    placeholder="https://..."
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 font-mono text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  />
                  {fieldErrors.cover_image && (
                    <p className="text-xs text-[#E5605A] mt-1">{fieldErrors.cover_image[0]}</p>
                  )}
                </div>

                <div>
                  <label className="block text-[#A09FA8] mb-1">Product limit (max 48)</label>
                  <input
                    type="number"
                    min={1}
                    max={48}
                    value={productLimit}
                    onChange={(e) => setProductLimit(e.target.value)}
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 font-mono text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  />
                  {fieldErrors.product_limit && (
                    <p className="text-xs text-[#E5605A] mt-1">{fieldErrors.product_limit[0]}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#A09FA8] mb-1">Collection type</label>
                  <select
                    value={type}
                    onChange={(e) => {
                      setType(e.target.value as 'manual' | 'series' | 'category' | 'tag' | 'rule')
                      setSourceId('')
                    }}
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  >
                    <option value="rule">Rule-based</option>
                    <option value="manual">Manual selection</option>
                    <option value="series">By series</option>
                    <option value="category">By category</option>
                    <option value="tag">By tag</option>
                  </select>
                </div>

                {type === 'rule' && (
                  <div>
                    <label className="block text-[#A09FA8] mb-1">Rule</label>
                    <select
                      value={rule}
                      onChange={(e) =>
                        setRule(e.target.value as 'new_arrivals' | 'sale' | 'featured' | 'bestsellers')
                      }
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                    >
                      <option value="featured">Featured figures</option>
                      <option value="new_arrivals">New arrivals</option>
                      <option value="sale">On sale</option>
                      <option value="bestsellers">Bestsellers (90d paid sales)</option>
                    </select>
                    {fieldErrors.rule && <p className="text-xs text-[#E5605A] mt-1">{fieldErrors.rule[0]}</p>}
                  </div>
                )}

                {['series', 'category', 'tag'].includes(type) && (
                  <div>
                    <label className="block text-[#A09FA8] mb-1">Source {type}</label>
                    <select
                      value={sourceId}
                      onChange={(e) => setSourceId(e.target.value)}
                      className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3.5 py-2 text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                    >
                      <option value="">Select {type}...</option>
                      {sourceList.map((s) => (
                        <option key={s.id} value={String(s.id)}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.source_id && (
                      <p className="text-xs text-[#E5605A] mt-1">{fieldErrors.source_id[0]}</p>
                    )}
                  </div>
                )}
              </div>

              {type === 'manual' && (
                <div className="p-4 rounded-[6px] bg-[#181818] border border-[#262626] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="font-medium text-[#F4F2EE]">
                      Selected products ({selectedProducts.length})
                    </span>
                    <input
                      type="text"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Search catalog to add..."
                      className="sm:w-64 bg-[#121212] border border-[#262626] rounded-[6px] px-3 py-1.5 text-xs text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                    />
                  </div>

                  {selectedProducts.length > 0 && (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {selectedProducts.map((p, idx) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-[6px] bg-[#121212] border border-[#262626]"
                        >
                          <span className="text-sm text-[#F4F2EE] truncate">
                            <span className="font-mono text-xs text-[#A09FA8] mr-2">{idx + 1}.</span>
                            {p.name}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveManualProduct(idx, -1)}
                              className="px-2 py-1 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#F4F2EE] disabled:opacity-40 cursor-pointer"
                            >
                              Up
                            </button>
                            <button
                              type="button"
                              disabled={idx === selectedProducts.length - 1}
                              onClick={() => moveManualProduct(idx, 1)}
                              className="px-2 py-1 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#F4F2EE] disabled:opacity-40 cursor-pointer"
                            >
                              Down
                            </button>
                            <button
                              type="button"
                              onClick={() => removeManualProduct(p.id)}
                              className="px-2 py-1 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#E5605A] cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {pickerMatches.length > 0 && (
                    <div className="border-t border-[#262626] pt-3">
                      <div className="text-xs text-[#A09FA8] mb-2">Available figures</div>
                      <div className="max-h-36 overflow-y-auto space-y-1.5">
                        {pickerMatches.slice(0, 12).map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[6px] bg-[#0A0A0A] border border-[#262626]"
                          >
                            <span className="text-xs text-[#F4F2EE] truncate">{p.name}</span>
                            <button
                              type="button"
                              onClick={() => addManualProduct(p)}
                              className="px-2.5 py-1 rounded-[6px] bg-[#181818] border border-[#E8A03A] text-xs text-[#E8A03A] cursor-pointer shrink-0"
                            >
                              Add
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <label className="flex items-center gap-2 text-[#F4F2EE] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="accent-[#E8A03A]"
                />
                Active collection
              </label>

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
                  {saving ? 'Saving...' : editing ? 'Save collection' : 'Create collection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
