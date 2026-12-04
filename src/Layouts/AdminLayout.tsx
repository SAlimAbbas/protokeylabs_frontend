import React, { useState } from 'react'
import { useAuthStore } from '@/stores/auth'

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
              className="lg:hidden px-3 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] text-sm text-[#F4F2EE] cursor-pointer"
            >
              {mobileOpen ? 'Close' : 'Menu'}
            </button>
            <div className="flex items-center gap-2 text-base text-[#A09FA8]">
              <span className="text-[#E8A03A] font-medium">Admin</span>
              <span>/</span>
              <span className="text-[#F4F2EE]">
                {navItems.find((n) => n.path === currentPath)?.label || 'Overview'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="px-3 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] text-sm text-[#E8A03A] hover:border-[#E8A03A] cursor-pointer"
          >
            Storefront
          </button>
        </header>

        {mobileOpen && (
          <div className="fixed inset-0 z-40 bg-[#0A0A0A] lg:hidden flex flex-col p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#262626]">
              <div className="font-display text-2xl text-[#E8A03A]">PROTOKEYLABS</div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-1 rounded-[6px] border border-[#262626] text-sm text-[#F4F2EE] cursor-pointer"
              >
                Close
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
          {children}
        </main>
      </div>
    </div>
  )
}
