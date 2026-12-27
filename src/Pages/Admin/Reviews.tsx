import React, { useState, useEffect } from 'react'
import { adminApi, resolveApiMediaUrl } from '@/services/api'
import { AdminPagination, PaginationMeta } from '@/components/AdminPagination'
import { Skeleton } from '@/components/ui/skeleton'

interface AdminReviewRow {
  id: number
  rating: number
  title?: string
  body: string
  image_url?: string | null
  order_id?: number | null
  is_approved: boolean
  admin_reply?: string
  created_at: string
  product?: { name?: string }
  user?: { name?: string }
}

export const AdminReviews: React.FC = () => {
  const [reviews, setReviews] = useState<AdminReviewRow[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [replyId, setReplyId] = useState<number | null>(null)
  const [replyText, setReplyText] = useState('')
  const [msg, setMsg] = useState('')

  const loadReviews = async (targetPage = page) => {
    try {
      setLoading(true)
      const res = await adminApi.getReviews(targetPage)
      setReviews(res.reviews || [])
      setPagination(res.pagination || null)
      setPage(targetPage)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReviews(1)
  }, [])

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
      <div>
        <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">Reviews</h1>
        <p className="text-sm text-[#A09FA8] mt-1">Moderate customer reviews and post replies</p>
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
                    <span>{r.user?.name || 'Customer'} - {new Date(r.created_at).toLocaleDateString()}</span>
                    {r.order_id && (
                      <span className="text-[#4CAF7D]">Verified delivered purchase</span>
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
    </div>
  )
}
