import React, { useState, useEffect } from 'react'
import { adminApi, resolveApiMediaUrl } from '@/services/api'
import { AdminPagination, PaginationMeta } from '@/components/AdminPagination'
import { CloseIcon } from '@/components/icons'
import { Skeleton } from '@/components/ui/skeleton'

interface AdminReviewRow {
  id: number
  rating: number
  title?: string
  body: string
  author_name?: string | null
  image_url?: string | null
  order_id?: number | null
  is_approved: boolean
  is_verified?: boolean
  admin_reply?: string
  created_at: string
  product?: { id?: number; name?: string }
  user?: { name?: string }
}

interface AdminProductOption {
  id: number
  name: string
}

export const AdminReviews: React.FC = () => {
  const [reviews, setReviews] = useState<AdminReviewRow[]>([])
  const [products, setProducts] = useState<AdminProductOption[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [replyId, setReplyId] = useState<number | null>(null)
  const [replyText, setReplyText] = useState('')
  const [msg, setMsg] = useState('')
  const [errMsg, setErrMsg] = useState('')

  const [createOpen, setCreateOpen] = useState(false)
  const [savingReview, setSavingReview] = useState(false)
  const [productId, setProductId] = useState('')
  const [authorName, setAuthorName] = useState('')
  const [rating, setRating] = useState(5)
  const [reviewTitle, setReviewTitle] = useState('')
  const [reviewBody, setReviewBody] = useState('')
  const [isApproved, setIsApproved] = useState(true)
  const [isVerified, setIsVerified] = useState(true)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState('')

  const loadReviews = async (targetPage = page) => {
    try {
      setLoading(true)
      const [res, pRes] = await Promise.all([
        adminApi.getReviews(targetPage),
        products.length === 0 ? adminApi.getProducts(1, 48).catch(() => null) : Promise.resolve(null),
      ])
      setReviews(res.reviews || [])
      setPagination(res.pagination || null)
      setPage(targetPage)
      if (pRes?.products) {
        setProducts(pRes.products.map((p: { id: number; name: string }) => ({ id: p.id, name: p.name })))
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReviews(1)
  }, [])

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview)
    }
  }, [imagePreview])

  const openCreateModal = () => {
    setErrMsg('')
    setProductId(products[0]?.id ? String(products[0].id) : '')
    setAuthorName('')
    setRating(5)
    setReviewTitle('')
    setReviewBody('')
    setIsApproved(true)
    setIsVerified(true)
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    setImageFile(null)
    setImagePreview('')
    setCreateOpen(true)
  }

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    e.target.value = ''
  }

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!productId || !authorName.trim() || !reviewBody.trim()) {
      setErrMsg('Product, customer name, and review comment are required.')
      return
    }
    setSavingReview(true)
    setErrMsg('')
    try {
      const fd = new FormData()
      fd.append('product_id', productId)
      fd.append('author_name', authorName.trim())
      fd.append('rating', String(rating))
      if (reviewTitle.trim()) fd.append('title', reviewTitle.trim())
      fd.append('body', reviewBody.trim())
      fd.append('is_approved', isApproved ? '1' : '0')
      fd.append('is_verified', isVerified ? '1' : '0')
      if (imageFile) fd.append('image', imageFile)

      await adminApi.createReview(fd)
      setCreateOpen(false)
      setMsg('Customer review added.')
      loadReviews(1)
      setTimeout(() => setMsg(''), 4000)
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } }
      const firstErr = errObj?.response?.data?.errors
        ? Object.values(errObj.response.data.errors)[0]?.[0]
        : null
      setErrMsg(firstErr || errObj?.response?.data?.message || 'Failed to add review.')
    } finally {
      setSavingReview(false)
    }
  }

  const handleToggleApproved = async (id: number) => {
    try {
      const res = await adminApi.toggleReviewApproved(id)
      setReviews(reviews.map((r) => (r.id === id ? { ...r, is_approved: res.is_approved } : r)))
    } catch {
      alert('Error updating approval.')
    }
  }

  const handleSendReply = async (id: number) => {
    try {
      await adminApi.replyReview(id, replyText)
      setMsg('Reply saved.')
      setReplyId(null)
      setReplyText('')
      loadReviews()
      setTimeout(() => setMsg(''), 4000)
    } catch {
      alert('Error posting reply.')
    }
  }

  const handleDelete = async (id: number) => {
    if (confirm('Delete this review?')) {
      try {
        await adminApi.deleteReview(id)
        setReviews(reviews.filter((r) => r.id !== id))
      } catch {
        alert('Error deleting review.')
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">Reviews</h1>
          <p className="text-sm text-[#A09FA8] mt-1">Moderate customer reviews, post replies, or add collector reviews with proof photos</p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-sm cursor-pointer w-fit"
        >
          Add review
        </button>
      </div>

      {msg && (
        <div className="p-3.5 rounded-[6px] bg-[#181818] border border-[#4CAF7D] text-[#4CAF7D] text-sm">
          {msg}
        </div>
      )}

      <div className="space-y-4">
        {loading ? (
          <Skeleton className="h-32 w-full rounded-[10px]" />
        ) : reviews.length === 0 ? (
          <div className="py-12 text-center text-[#A09FA8] text-sm bg-[#121212] border border-[#262626] rounded-[10px]">
            No customer reviews submitted yet.
          </div>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="p-5 rounded-[10px] bg-[#121212] border border-[#262626] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-[#E8A03A]">{r.rating} / 5</span>
                    <span className="font-semibold text-[#F4F2EE] text-base">{r.title || 'Review'}</span>
                    {r.product?.name && (
                      <span className="text-xs text-[#A09FA8]">on {r.product.name}</span>
                    )}
                  </div>
                  <p className="text-sm text-[#F4F2EE]">{r.body}</p>
                  {r.image_url && (
                    <div className="pt-1">
                      <img
                        src={resolveApiMediaUrl(r.image_url)}
                        alt={r.title || 'Customer review upload'}
                        className="h-28 w-auto rounded-[6px] border border-[#262626] object-contain bg-[#0A0A0A]"
                      />
                    </div>
                  )}
                  <div className="text-xs font-mono text-[#A09FA8] flex items-center gap-2 flex-wrap">
                    <span>{r.author_name || r.user?.name || 'Customer'} - {new Date(r.created_at).toLocaleDateString()}</span>
                    {(r.order_id || r.is_verified) && (
                      <span className="text-[#4CAF7D]">Verified collector review</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleApproved(r.id)}
                    className={`px-3 py-1 rounded-[6px] text-xs font-medium border cursor-pointer ${
                      r.is_approved
                        ? 'bg-[#181818] border-[#4CAF7D] text-[#4CAF7D]'
                        : 'bg-[#181818] border-[#E8A03A] text-[#E8A03A]'
                    }`}
                  >
                    {r.is_approved ? 'Approved' : 'Approve'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyId(replyId === r.id ? null : r.id)}
                    className="px-3 py-1 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#F4F2EE] cursor-pointer"
                  >
                    Reply
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(r.id)}
                    className="px-3 py-1 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#E5605A] cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {r.admin_reply && (
                <div className="p-3 rounded-[6px] bg-[#181818] border-l-2 border-[#E8A03A] text-sm">
                  <div className="text-xs text-[#E8A03A] font-medium mb-0.5">Studio reply</div>
                  <div className="text-[#A09FA8]">{r.admin_reply}</div>
                </div>
              )}

              {replyId === r.id && (
                <div className="pt-2 flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write reply..."
                    className="flex-1 bg-[#181818] border border-[#262626] rounded-[6px] px-3 py-2 text-sm text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
                  />
                  <button
                    type="button"
                    onClick={() => handleSendReply(r.id)}
                    className="px-4 py-2 rounded-[6px] bg-[#E8A03A] text-[#0A0A0A] font-semibold text-sm cursor-pointer shrink-0"
                  >
                    Save reply
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <AdminPagination pagination={pagination} onPageChange={(p) => loadReviews(p)} itemLabel="reviews" />

      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-[#121212] border border-[#262626] rounded-[10px] p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#262626] pb-3">
              <div>
                <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">Add customer review</h2>
                <p className="text-xs text-[#A09FA8] mt-0.5">Publish a collector review with optional photo proof</p>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Close modal"
                className="w-9 h-9 inline-flex items-center justify-center rounded-[6px] bg-[#181818] border border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
              >
                <CloseIcon size={16} />
              </button>
            </div>

            {errMsg && (
              <div className="p-3 rounded-[6px] bg-[#181818] border border-[#E5605A] text-xs text-[#E5605A]">
                {errMsg}
              </div>
            )}

            <form onSubmit={handleCreateReview} className="space-y-4 text-sm">
              <div>
                <label className="block text-[#A09FA8] mb-1">Product</label>
                <select
                  required
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                >
                  <option value="" disabled>Select product...</option>
                  {products.map((p) => (
                    <option key={p.id} value={String(p.id)}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A09FA8] mb-1">Customer name</label>
                  <input
                    type="text"
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="e.g. Aarav Mehta"
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#A09FA8] mb-1">Rating</label>
                  <div className="flex items-center gap-1.5 h-[38px]">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className={`flex-1 h-full rounded-[6px] border font-mono text-xs cursor-pointer ${
                          rating >= star
                            ? 'bg-[#E8A03A] border-[#E8A03A] text-[#0A0A0A] font-bold'
                            : 'bg-[#181818] border-[#262626] text-[#A09FA8]'
                        }`}
                      >
                        {star}★
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[#A09FA8] mb-1">Review title (optional)</label>
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Clean paintwork and packaging"
                  className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                />
              </div>

              <div>
                <label className="block text-[#A09FA8] mb-1">Customer review</label>
                <textarea
                  rows={3}
                  required
                  value={reviewBody}
                  onChange={(e) => setReviewBody(e.target.value)}
                  placeholder="Write the collector feedback..."
                  className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3 py-2 text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                />
              </div>

              <div>
                <label className="block text-[#A09FA8] mb-1">Image proof (single JPG, PNG, or WebP up to 4 MB)</label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImagePick}
                  className="block w-full text-xs text-[#A09FA8] file:mr-3 file:py-1.5 file:px-3 file:rounded-[6px] file:border file:border-[#262626] file:bg-[#181818] file:text-[#F4F2EE] file:cursor-pointer"
                />
                {imagePreview && (
                  <div className="mt-2 flex items-center gap-3">
                    <img src={imagePreview} alt="Review proof preview" className="h-20 w-auto rounded-[6px] border border-[#262626] object-contain bg-[#0A0A0A]" />
                    <button
                      type="button"
                      onClick={() => {
                        URL.revokeObjectURL(imagePreview)
                        setImagePreview('')
                        setImageFile(null)
                      }}
                      className="text-xs text-[#E5605A] hover:underline cursor-pointer"
                    >
                      Remove image
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-[#F4F2EE] pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isApproved}
                    onChange={(e) => setIsApproved(e.target.checked)}
                    className="accent-[#E8A03A]"
                  />
                  <span>Approved (publish immediately)</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isVerified}
                    onChange={(e) => setIsVerified(e.target.checked)}
                    className="accent-[#E8A03A]"
                  />
                  <span>Show verified badge</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#262626]">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-[6px] bg-[#181818] border border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingReview}
                  className="px-5 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold cursor-pointer disabled:opacity-50"
                >
                  {savingReview ? 'Saving...' : 'Save review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
