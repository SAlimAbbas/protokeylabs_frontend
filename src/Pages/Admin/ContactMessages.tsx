import React, { useEffect, useState } from 'react'
import { adminApi } from '@/services/api'
import { AdminPagination, PaginationMeta } from '@/components/AdminPagination'
import { Skeleton } from '@/components/ui/skeleton'
import { ContactMessageRow } from '@/types'

export const AdminContactMessages: React.FC = () => {
  const [messages, setMessages] = useState<ContactMessageRow[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [unreadCount, setUnreadCount] = useState(0)
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<ContactMessageRow | null>(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [workingId, setWorkingId] = useState<number | null>(null)

  const loadMessages = async (targetPage = page, filterUnread = unreadOnly) => {
    setLoading(true)
    setError('')
    try {
      const res = await adminApi.getContactMessages(targetPage, filterUnread)
      setMessages(res.messages || [])
      setUnreadCount(res.unread_count ?? 0)
      setPagination(res.pagination || null)
      setPage(targetPage)
    } catch {
      setError('Failed to load contact form submissions.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadMessages(1, unreadOnly)
  }, [unreadOnly])

  const handleMarkRead = async (item: ContactMessageRow) => {
    if (item.read_at) return
    setWorkingId(item.id)
    setError('')
    try {
      const res = await adminApi.markContactMessageRead(item.id)
      const updated = res.contactMessage || { ...item, read_at: new Date().toISOString() }
      setMessages((prev) => prev.map((m) => (m.id === item.id ? updated : m)))
      setSelected((curr) => (curr?.id === item.id ? updated : curr))
      setUnreadCount((prev) => res.unread_count ?? Math.max(0, prev - 1))
    } catch {
      setError('Unable to mark message as read.')
    } finally {
      setWorkingId(null)
    }
  }

  const handleOpen = (item: ContactMessageRow) => {
    setSelected(item)
    if (!item.read_at) {
      void handleMarkRead(item)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this contact inquiry permanently?')) return
    setWorkingId(id)
    setError('')
    setNotice('')
    try {
      const res = await adminApi.deleteContactMessage(id)
      setMessages((prev) => prev.filter((m) => m.id !== id))
      setUnreadCount(res.unread_count ?? unreadCount)
      if (selected?.id === id) {
        setSelected(null)
      }
      setNotice('Contact inquiry deleted.')
    } catch {
      setError('Unable to delete contact inquiry.')
    } finally {
      setWorkingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[#F4F2EE] tracking-wide">
            Contact Messages
          </h1>
          <p className="text-sm text-[#A09FA8] mt-1">
            Customer inquiries submitted from the storefront contact form ({unreadCount} unread).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setUnreadOnly(false)}
            className={`px-3.5 py-2 rounded-[6px] text-sm font-medium border cursor-pointer ${
              !unreadOnly
                ? 'bg-[#E8A03A] text-[#0A0A0A] border-[#E8A03A]'
                : 'bg-[#121212] text-[#A09FA8] border-[#262626] hover:text-[#F4F2EE]'
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setUnreadOnly(true)}
            className={`px-3.5 py-2 rounded-[6px] text-sm font-medium border cursor-pointer ${
              unreadOnly
                ? 'bg-[#E8A03A] text-[#0A0A0A] border-[#E8A03A]'
                : 'bg-[#121212] text-[#A09FA8] border-[#262626] hover:text-[#F4F2EE]'
            }`}
          >
            Unread ({unreadCount})
          </button>
          <button
            type="button"
            onClick={() => void loadMessages(page, unreadOnly)}
            className="px-3.5 py-2 rounded-[6px] text-sm font-medium bg-[#181818] border border-[#262626] text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
          >
            Refresh
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3 bg-[#121212] border border-[#4CAF7D] rounded-[6px] text-sm text-[#4CAF7D]">
          {notice}
        </div>
      )}
      {error && (
        <div className="p-3 bg-[#121212] border border-[#E5605A] rounded-[6px] text-sm text-[#E5605A]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-[#121212] border border-[#262626] rounded-[10px] overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : messages.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#A09FA8]">
              {unreadOnly ? 'No unread contact messages.' : 'No contact messages yet.'}
            </div>
          ) : (
            <div className="divide-y divide-[#262626]">
              {messages.map((item) => {
                const isSelected = selected?.id === item.id
                const isUnread = !item.read_at
                return (
                  <div
                    key={item.id}
                    onClick={() => handleOpen(item)}
                    className={`p-4 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#181818]'
                        : 'hover:bg-[#181818]/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          {isUnread && (
                            <span className="inline-block w-2 h-2 rounded-full bg-[#E8A03A] shrink-0" />
                          )}
                          <span className="font-medium text-sm text-[#F4F2EE] truncate">
                            {item.subject || 'General inquiry'}
                          </span>
                          <span className="text-xs font-mono text-[#A09FA8]">
                            from {item.name}
                          </span>
                        </div>
                        <p className="text-xs font-mono text-[#A09FA8] truncate">
                          {item.email}
                        </p>
                        <p className="text-sm text-[#A09FA8] line-clamp-2">
                          {item.message}
                        </p>
                      </div>
                      <span className="text-xs font-mono text-[#A09FA8] shrink-0">
                        {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
          <div className="p-4 border-t border-[#262626]">
            <AdminPagination pagination={pagination} onPageChange={(p) => void loadMessages(p, unreadOnly)} />
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#121212] border border-[#262626] rounded-[10px] p-6">
          {selected ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#262626]">
                <div className="min-w-0">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-[4px] text-[11px] font-mono border mb-2 ${
                      selected.read_at
                        ? 'border-[#262626] text-[#A09FA8] bg-[#181818]'
                        : 'border-[#E8A03A] text-[#E8A03A] bg-[#181818]'
                    }`}
                  >
                    {selected.read_at ? 'Read' : 'Unread'}
                  </span>
                  <h2 className="text-lg font-semibold text-[#F4F2EE]">
                    {selected.subject || 'Contact inquiry'}
                  </h2>
                  <p className="text-xs font-mono text-[#A09FA8] mt-1">
                    {new Date(selected.created_at).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="bg-[#181818] border border-[#262626] rounded-[6px] p-3.5 space-y-1 text-sm">
                <div className="text-[#F4F2EE] font-medium">{selected.name}</div>
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject || 'ProtoKeyLabs inquiry'}`)}`}
                  className="text-xs font-mono text-[#E8A03A] hover:underline break-all block"
                >
                  {selected.email}
                </a>
              </div>

              <div className="bg-[#0A0A0A] border border-[#262626] rounded-[6px] p-4 text-sm text-[#F4F2EE] whitespace-pre-wrap leading-relaxed">
                {selected.message}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject || 'ProtoKeyLabs inquiry'}`)}`}
                  className="px-3.5 py-2 rounded-[6px] bg-[#E8A03A] text-[#0A0A0A] text-sm font-semibold hover:opacity-90"
                >
                  Reply via email
                </a>
                {!selected.read_at && (
                  <button
                    type="button"
                    disabled={workingId === selected.id}
                    onClick={() => void handleMarkRead(selected)}
                    className="px-3.5 py-2 rounded-[6px] bg-[#181818] border border-[#262626] text-sm text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
                  >
                    Mark as read
                  </button>
                )}
                <button
                  type="button"
                  disabled={workingId === selected.id}
                  onClick={() => void handleDelete(selected.id)}
                  className="px-3.5 py-2 rounded-[6px] bg-[#181818] border border-[#262626] text-sm text-[#E5605A] hover:border-[#E5605A] cursor-pointer ml-auto"
                >
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-sm text-[#A09FA8]">
              Select a message from the list to inspect details and reply.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
