import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AccountLayout } from '@/Layouts/AccountLayout'
import { Button } from '@/components/Button'
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/icons'
import { Skeleton } from '@/components/ui/skeleton'
import { customerApi } from '@/services/api'
import { AppNotification, User } from '@/types'

export interface AccountNotificationsProps {
  user?: User | null
}

export const AccountNotifications: React.FC<AccountNotificationsProps> = ({ user }) => {
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [loading, setLoading] = useState(true)

  const loadNotifications = async (targetPage = page) => {
    setLoading(true)
    try {
      const res = await customerApi.getNotifications(targetPage)
      setNotifications(res.notifications || [])
      setUnreadCount(res.unread_count ?? 0)
      setPage(res.pagination?.current_page ?? targetPage)
      setLastPage(res.pagination?.last_page ?? 1)
    } catch {
      // handled cleanly by empty state
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadNotifications(1)
  }, [])

  const handleMarkRead = async (item: AppNotification, followLink = false) => {
    if (!item.read_at) {
      try {
        const res = await customerApi.markNotificationRead(item.id)
        setNotifications((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, read_at: new Date().toISOString() } : n))
        )
        setUnreadCount(res.unread_count ?? Math.max(0, unreadCount - 1))
      } catch {
        // ignore
      }
    }
    if (followLink && item.link) {
      navigate(item.link)
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await customerApi.markAllNotificationsRead()
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() }))
      )
      setUnreadCount(0)
    } catch {
      // ignore
    }
  }

  const safeUser: User = user || { id: 0, name: 'Account', email: '' }

  return (
    <AccountLayout user={safeUser} currentTab="notifications">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">
              Notifications
            </h1>
            <p className="text-sm text-[#A09FA8] mt-1">
              Order updates, shipping tracking alerts, custom commission quotes, and account notices ({unreadCount} unread).
            </p>
          </div>

          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={() => void handleMarkAllRead()}>
              Mark all read
            </Button>
          )}
        </div>

        <div className="bg-[#121212] border border-[#262626] rounded-[10px] overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-base text-[#A09FA8]">
                No notifications yet. Order status updates and tracking alerts will appear here.
              </p>
              <Button variant="primary" size="sm" onClick={() => navigate('/shop')}>
                Browse figures
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-[#262626]">
              {notifications.map((item) => {
                const isUnread = !item.read_at
                return (
                  <div
                    key={item.id}
                    className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isUnread ? 'bg-[#181818]/70' : ''
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {isUnread && (
                          <span className="inline-block w-2 h-2 rounded-full bg-[#E8A03A] shrink-0" />
                        )}
                        <span className="text-xs font-mono uppercase px-2 py-0.5 rounded-[4px] bg-[#181818] border border-[#262626] text-[#E8A03A]">
                          {item.type.replace(/_/g, ' ')}
                        </span>
                        <span className="font-semibold text-sm text-[#F4F2EE]">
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
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => void handleMarkRead(item, true)}
                        >
                          View details
                        </Button>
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

          {lastPage > 1 && (
            <div className="p-4 border-t border-[#262626] flex items-center justify-between text-xs font-mono text-[#A09FA8]">
              <span>
                Page {page} of {lastPage}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => void loadNotifications(page - 1)}
                  aria-label="Previous page"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-[6px] bg-[#181818] border border-[#262626] text-[#F4F2EE] disabled:opacity-40 cursor-pointer hover:border-[#E8A03A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
                >
                  <ChevronLeftIcon size={16} />
                </button>
                <button
                  type="button"
                  disabled={page >= lastPage}
                  onClick={() => void loadNotifications(page + 1)}
                  aria-label="Next page"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-[6px] bg-[#181818] border border-[#262626] text-[#F4F2EE] disabled:opacity-40 cursor-pointer hover:border-[#E8A03A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
                >
                  <ChevronRightIcon size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AccountLayout>
  )
}
