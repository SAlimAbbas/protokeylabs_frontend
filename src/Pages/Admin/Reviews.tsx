import React, { useState, useEffect } from 'react'
import { MessageSquare, Star, Check, X, Trash2, Reply, CheckCircle2 } from 'lucide-react'
import { adminApi } from '@/services/api'
import { AdminPagination, PaginationMeta } from '@/Components/AdminPagination'

export const AdminReviews: React.FC = () => {
  const [reviews, setReviews] = useState<any[]>([])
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
    } catch (e) {
      alert('Error updating approval.')
    }
  }

  const handleSendReply = async (id: number) => {
    try {
      await adminApi.replyReview(id, replyText)
      setMsg('Studio reply posted!')
      setReplyId(null)
      setReplyText('')
      loadReviews()
      setTimeout(() => setMsg(''), 4000)
    } catch (e) {
      alert('Error posting reply.')
    }
  }

  const handleDelete = async (id: number) => {
    if (confirm('Delete this review?')) {
      try {
        await adminApi.deleteReview(id)
        setReviews(reviews.filter((r) => r.id !== id))
      } catch (e) {
        alert('Error deleting review.')
      }
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-wide text-white uppercase">Collector Reviews</h1>
        <p className="text-xs font-mono text-[#8A8A9A] mt-1">MODERATION & OFFICIAL STUDIO REPLIES</p>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-[#4ECDC4]/15 border border-[#4ECDC4]/30 text-[#4ECDC4] text-xs font-mono flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      <div className="space-y-4">
        {loading ? (
          <div className="py-12 text-center text-[#8A8A9A] font-mono text-xs">
            Loading reviews from database...
          </div>
        ) : reviews.length === 0 ? (
          <div className="py-12 text-center text-[#8A8A9A] font-mono text-xs">
            No customer reviews submitted yet.
          </div>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="p-5 rounded-2xl bg-[#16161C] border border-[#2A2A35] space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center text-[#E8A03A]">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < r.rating ? 'fill-[#E8A03A] text-[#E8A03A]' : 'text-[#2A2A35]'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-semibold text-white text-xs">{r.title || 'Collector Review'}</span>
                    <span className="text-[10px] font-mono text-[#8A8A9A]">
                      for <span className="text-[#E8A03A]">{r.product?.name}</span>
                    </span>
                  </div>
                  <div className="text-xs text-[#F4F2EF] mt-2">{r.body}</div>
                  <div className="text-[10px] font-mono text-[#8A8A9A] mt-1">
                    By {r.user?.name || 'Verified Collector'} • {new Date(r.created_at).toLocaleDateString()}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleToggleApproved(r.id)}
                    className={`px-3 py-1 rounded-lg text-[10px] font-mono font-semibold border transition-all ${
                      r.is_approved
                        ? 'bg-[#4ECDC4]/10 border-[#4ECDC4]/30 text-[#4ECDC4]'
                        : 'bg-[#C94040]/10 border-[#C94040]/30 text-[#C94040]'
                    }`}
                  >
                    {r.is_approved ? 'Approved' : 'Pending Approval'}
                  </button>
                  <button
                    onClick={() => setReplyId(replyId === r.id ? null : r.id)}
                    className="p-1.5 rounded-lg bg-[#1E1E26] hover:bg-[#2A2A35] text-[#8A8A9A] hover:text-[#E8A03A]"
                    title="Studio Reply"
                  >
                    <Reply className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(r.id)}
                    className="p-1.5 rounded-lg bg-[#1E1E26] hover:bg-[#C94040]/20 text-[#8A8A9A] hover:text-[#C94040]"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Existing Reply */}
              {r.admin_reply && (
                <div className="p-3 rounded-xl bg-[#1E1E26] border-l-2 border-[#E8A03A] text-xs">
                  <div className="font-mono text-[10px] text-[#E8A03A] font-bold uppercase mb-0.5">
                    Official Studio Response
                  </div>
                  <div className="text-[#8A8A9A]">{r.admin_reply}</div>
                </div>
              )}

              {/* Reply Input */}
              {replyId === r.id && (
                <div className="pt-2 flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write official artisan response..."
                    className="flex-1 bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E8A03A]"
                  />
                  <button
                    onClick={() => handleSendReply(r.id)}
                    className="px-4 py-2 rounded-xl bg-[#E8A03A] text-[#0E0E12] font-semibold text-xs shrink-0"
                  >
                    Post Reply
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
