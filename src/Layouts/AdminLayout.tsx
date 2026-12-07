import React, { useState, useEffect, useCallback } from 'react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { useAuthStore } from '@/stores/auth'
import { adminApi } from '@/services/api'
import { BellIcon, CloseIcon, MenuIcon } from '@/components/icons'
import { AppNotification } from '@/types'

interface AdminLayoutProps {
  children: React.ReactNode
  currentPath: string
  onNavigate: (path: string) => void
}

const navItems = [
  { label: 'Dashboard', path: '/admin' },
  { label: 'Banners', path: '/admin/banners' },
  { label: 'Collections', path: '/admin/collections' },
  { label: 'Home layout', path: '/admin/home-layout' },
  { label: 'Catalog', path: '/admin/products' },
  { label: 'Orders', path: '/admin/orders' },
  { label: 'Customers', path: '/admin/customers' },
  { label: 'Custom orders', path: '/admin/custom-orders' },
  { label: 'Contact messages', path: '/admin/contact-messages' },
  { label: 'Notifications', path: '/admin/notifications' },
  { label: 'Reviews', path: '/admin/reviews' },
  { label: 'Coupons', path: '/admin/coupons' },
  { label: 'Series', path: '/admin/series' },
  { label: 'Categories', path: '/admin/categories' },
  { label: 'Shipping', path: '/admin/shipping' },
  { label: 'Settings', path: '/admin/settings' },
]

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children, currentPath, onNavigate }) => {
  const { admin, logoutAdmin } = useAuthStore()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  const refreshNotifications = useCallback(async () => {
    try {
      const res = await adminApi.getNotifications(1, false)
      setNotifications((res.notifications || []).slice(0, 6))
      setUnreadCount(res.unread_count ?? 0)
    } catch {
      // silent polling failure
    }
  }, [])

  useEffect(() => {
    void refreshNotifications()
    const interval = window.setInterval(() => {
      void refreshNotifications()
    }, 45000)
    return () => window.clearInterval(interval)
  }, [currentPath, refreshNotifications])

  const handleOpenNotification = async (item: AppNotification) => {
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
    onNavigate(item.link || '/admin/notifications')
  }

  const handleMarkAllRead = async () => {
    try {
      await adminApi.markAllNotificationsRead()
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() }))
      )
      setUnreadCount(0)
    } catch {
      // non-blocking
    }
  }

  const handleLogout = async () => {
    await logoutAdmin()
    onNavigate('/admin/login')
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F4F2EE] flex font-sans">
      <aside className="hidden lg:flex w-64 flex-col bg-[#121212] border-r border-[#262626] shrink-0 sticky top-0 h-screen z-30">
        <div className="p-6 border-b border-[#262626]">
          <div className="font-display text-2xl tracking-wider text-[#F4F2EE]">PROTOKEYLABS</div>
          <div className="text-sm text-[#E8A03A]">Operations Admin</div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive =
              currentPath === item.path ||
              (item.path !== '/admin' && currentPath.startsWith(item.path))
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => {
                  onNavigate(item.path)
                  setMobileOpen(false)
                }}
                className={`w-full px-3.5 py-2.5 rounded-[6px] text-base font-medium text-left cursor-pointer border ${
                  isActive
                    ? 'bg-[#181818] text-[#E8A03A] border-[#E8A03A]'
                    : 'text-[#A09FA8] border-transparent hover:text-[#F4F2EE] hover:bg-[#181818]'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="p-4 border-t border-[#262626] bg-[#121212] space-y-3">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="w-full px-3 py-2 rounded-[6px] text-sm text-[#A09FA8] hover:text-[#E8A03A] bg-[#181818] border border-[#262626] cursor-pointer"
          >
            View storefront
          </button>

          <div className="flex items-center justify-between gap-2 pt-2">
            <div className="min-w-0">
              <div className="text-sm font-medium truncate text-[#F4F2EE]">
                {admin?.name || 'Administrator'}
              </div>
              <div className="text-xs font-mono text-[#A09FA8] truncate">
                {admin?.email || ''}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="px-2.5 py-1 rounded-[6px] border border-[#262626] text-xs text-[#E5605A] hover:border-[#E5605A] cursor-pointer shrink-0"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[#121212] border-b border-[#262626] px-4 lg:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              title={mobileOpen ? 'Close' : 'Menu'}
              className="lg:hidden w-10 h-10 inline-flex items-center justify-center rounded-[6px] bg-[#181818] border border-[#262626] text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
            >
              {mobileOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
            </button>
            <div className="flex items-center gap-2 text-base text-[#A09FA8]">
              <span className="text-[#E8A03A] font-medium">Admin</span>
              <span>/</span>
              <span className="text-[#F4F2EE]">
                {navItems.find((n) => n.path === currentPath)?.label || 'Overview'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  aria-label={`Notifications (${unreadCount} unread)`}
                  title={`Notifications (${unreadCount} unread)`}
                  className="relative w-10 h-10 inline-flex items-center justify-center rounded-[6px] bg-[#181818] border border-[#262626] text-[#F4F2EE] hover:border-[#E8A03A] hover:text-[#E8A03A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
                >
                  <BellIcon size={18} filled={unreadCount > 0} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E8A03A] text-[#0A0A0A] font-mono text-[10px] font-bold flex items-center justify-center leading-none">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={8}
                  className="z-[120] w-80 max-w-[92vw] bg-[#121212] border border-[#262626] rounded-[10px] p-2 shadow-xl shadow-black/50"
                >
                  <div className="flex items-center justify-between px-2 py-2 border-b border-[#262626]">
                    <span className="text-xs font-mono uppercase tracking-wider text-[#F4F2EE]">
                      Admin alerts ({unreadCount})
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => void handleMarkAllRead()}
                        className="text-xs text-[#E8A03A] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-[#262626]/60 my-1">
                    {notifications.length === 0 ? (
                      <div className="px-3 py-6 text-center text-xs text-[#A09FA8]">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((item) => (
                        <DropdownMenu.Item
                          key={item.id}
                          onSelect={() => void handleOpenNotification(item)}
                          className={`block px-3 py-2.5 rounded-[6px] cursor-pointer outline-none hover:bg-[#181818] ${
                            !item.read_at ? 'bg-[#181818]/60' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {!item.read_at && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#E8A03A] shrink-0" />
                            )}
                            <span className="text-xs font-semibold text-[#F4F2EE] truncate">
                              {item.title}
                            </span>
                          </div>
                          <p className="text-xs text-[#A09FA8] line-clamp-2 mt-0.5">
                            {item.message}
                          </p>
                        </DropdownMenu.Item>
                      ))
                    )}
                  </div>

                  <div className="pt-1 border-t border-[#262626]">
                    <DropdownMenu.Item
                      onSelect={() => onNavigate('/admin/notifications')}
                      className="block w-full text-center px-3 py-2 rounded-[6px] text-xs font-medium text-[#E8A03A] hover:bg-[#181818] cursor-pointer outline-none"
                    >
                      View all notifications
                    </DropdownMenu.Item>
                  </div>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>

            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="px-3 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] text-sm text-[#E8A03A] hover:border-[#E8A03A] cursor-pointer"
            >
              Storefront
            </button>
          </div>
        </header>

        {mobileOpen && (
          <div className="fixed inset-0 z-40 bg-[#0A0A0A] lg:hidden flex flex-col p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#262626]">
              <div className="font-display text-2xl text-[#E8A03A]">PROTOKEYLABS</div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                title="Close"
                className="w-10 h-10 inline-flex items-center justify-center rounded-[6px] border border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
              >
                <CloseIcon size={20} />
              </button>
            </div>
            <div className="flex-1 py-6 space-y-2 overflow-y-auto">
              {navItems.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => {
                    onNavigate(item.path)
                    setMobileOpen(false)
                  }}
                  className="w-full px-4 py-3 rounded-[6px] text-base font-medium text-left text-[#A09FA8] hover:text-[#E8A03A] hover:bg-[#121212] cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <main className="flex-1 p-4 lg:p-8 overflow-y-auto max-w-[1280px] w-full mx-auto">
          {admin && !admin.mfa_enabled && (
            <div
              role="alert"
              className="mb-6 p-3.5 rounded-[8px] bg-[#181818] border border-[#E8A03A] flex flex-wrap items-center justify-between gap-3 text-sm"
            >
              <span className="text-[#F4F2EE]">
                Two-factor authentication (MFA) is recommended and required in production for administrator accounts.
              </span>
              {currentPath !== '/admin/settings' && (
                <button
                  type="button"
                  onClick={() => onNavigate('/admin/settings')}
                  className="px-3 py-1.5 rounded-[6px] bg-[#E8A03A] text-[#0A0A0A] font-semibold text-xs cursor-pointer"
                >
                  Enable MFA in Settings
                </button>
              )}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  )
}
