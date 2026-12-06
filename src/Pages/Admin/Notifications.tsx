import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminApi } from '@/services/api'
import { AdminPagination, PaginationMeta } from '@/components/AdminPagination'
import { Skeleton } from '@/components/ui/skeleton'
import { AppNotification } from '@/types'

const TYPE_FILTERS = [
  { value: '', label: 'All events' },
  { value: 'new_order', label: 'New orders' },
  { value: 'out_of_stock', label: 'Out of stock' },
  { value: 'low_stock', label: 'Low stock' },
  { value: 'new_customer', label: 'New customers' },
  { value: 'new_contact', label: 'Contact messages' },
  { value: 'new_commission', label: 'Commissions' },
  { value: 'new_review', label: 'Reviews' },
  { value: 'payment_refund_failed', label: 'Refund alerts' },
]

export const AdminNotifications: React.FC = () => {
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [unreadCount, setUnreadCount] = useState(0)
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [typeFilter, setTypeFilter] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadNotifications = async (
    targetPage = page,
    onlyUnread = unreadOnly,
    selectedType = typeFilter
  ) => {
    setLoading(true)
    setError('')
    try {
      const res = await adminApi.getNotifications(targetPage, onlyUnread, selectedType)
      setNotifications(res.notifications || [])
      setUnreadCount(res.unread_count ?? 0)
      setPagination(res.pagination || null)
      setPage(targetPage)
    } catch {
      setError('Unable to load admin notifications.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadNotifications(1, unreadOnly, typeFilter)
  }, [unreadOnly, typeFilter])

  const handleMarkRead = async (item: AppNotification, followLink = false) => {
    if (!item.read_at) {
      try {
        const res = await adminApi.markNotificationRead(item.id)
        setNotifications((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, read_at: new Date().toISOString() } : n))
        )
        setUnreadCount(res.unread_count ?? Math.max(0, unreadCount - 1))
      } catch {
        // non-blocking
      }
    }
    if (followLink && item.link) {
      navigate(item.link)
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await adminApi.markAllNotificationsRead()
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() }))
      )
      setUnreadCount(0)
    } catch {
      setError('Could not mark notifications as read.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[#F4F2EE] tracking-wide">
            Notifications
          </h1>
          <p className="text-sm text-[#A09FA8] mt-1">
            Real-time operational alerts for orders, inventory thresholds, customers, and inquiries ({unreadCount} unread).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadNotifications(page, unreadOnly, typeFilter)}
            className="px-3.5 py-2 rounded-[6px] text-sm font-medium bg-[#181818] border border-[#262626] text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
          >
            Refresh
          </button>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => void handleMarkAllRead()}
              className="px-3.5 py-2 rounded-[6px] text-sm font-semibold bg-[#E8A03A] text-[#0A0A0A] cursor-pointer hover:opacity-90"
            >
              Mark all read
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#121212] border border-[#262626] rounded-[10px] p-4">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setUnreadOnly(false)}
            className={`px-3 py-1.5 rounded-[6px] text-xs font-medium border cursor-pointer ${
              !unreadOnly
                ? 'bg-[#E8A03A] text-[#0A0A0A] border-[#E8A03A]'
                : 'bg-[#181818] text-[#A09FA8] border-[#262626]'
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setUnreadOnly(true)}
            className={`px-3 py-1.5 rounded-[6px] text-xs font-medium border cursor-pointer ${
              unreadOnly
                ? 'bg-[#E8A03A] text-[#0A0A0A] border-[#E8A03A]'
                : 'bg-[#181818] text-[#A09FA8] border-[#262626]'
            }`}
          >
            Unread ({unreadCount})
          </button>
        </div>

        <select
          aria-label="Filter notifications by event type"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#F4F2EE] focus:outline-none focus:border-[#E8A03A]"
        >
          {TYPE_FILTERS.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="p-3 bg-[#121212] border border-[#E5605A] rounded-[6px] text-sm text-[#E5605A]">
          {error}
        </div>
      )}

      <div className="bg-[#121212] border border-[#262626] rounded-[10px] overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#A09FA8]">
            No notifications match this filter.
          </div>
        ) : (
          <div className="divide-y divide-[#262626]">
            {notifications.map((item) => {
              const isUnread = !item.read_at
              const isAlert = item.type === 'out_of_stock' || item.type === 'payment_refund_failed'
              return (
                <div
                  key={item.id}
                  className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isUnread ? 'bg-[#181818]/70' : ''
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {isUnread && (
                        <span className="inline-block w-2 h-2 rounded-full bg-[#E8A03A] shrink-0" />
                      )}
                      <span
                        className={`text-[11px] font-mono uppercase px-2 py-0.5 rounded-[4px] border ${
                          isAlert
                            ? 'border-[#E5605A] text-[#E5605A] bg-[#181818]'
                            : 'border-[#262626] text-[#E8A03A] bg-[#181818]'
                        }`}
                      >
                        {item.type.replace(/_/g, ' ')}
                      </span>
                      <span className="text-sm font-semibold text-[#F4F2EE]">
                        {item.title}
                      </span>
                    </div>
                    <p className="text-sm text-[#A09FA8]">{item.message}</p>
                    <p className="text-xs font-mono text-[#A09FA8]">
                      {new Date(item.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.link && (
                      <button
                        type="button"
                        onClick={() => void handleMarkRead(item, true)}
                        className="px-3 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#E8A03A] hover:border-[#E8A03A] cursor-pointer"
                      >
                        Open
                      </button>
                    )}
                    {isUnread && (
                      <button
                        type="button"
                        onClick={() => void handleMarkRead(item, false)}
                        className="px-3 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <div className="p-4 border-t border-[#262626]">
          <AdminPagination
            pagination={pagination}
            onPageChange={(p) => void loadNotifications(p, unreadOnly, typeFilter)}
          />
        </div>
      </div>
    </div>
  )
}
