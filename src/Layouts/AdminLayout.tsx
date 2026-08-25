import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  Sparkles,
  ShoppingBag,
  Users,
  Paintbrush,
  MessageSquare,
  Ticket,
  FolderTree,
  Tags,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Bell,
  CheckCircle2,
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth'

interface AdminLayoutProps {
  children: React.ReactNode
  currentPath: string
  onNavigate: (path: string) => void
}

const navItems = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { label: 'Figures & Catalog', path: '/admin/products', icon: Sparkles },
  { label: 'Orders & Fulfillment', path: '/admin/orders', icon: ShoppingBag },
  { label: 'Customers', path: '/admin/customers', icon: Users },
  { label: 'Custom Commissions', path: '/admin/custom-orders', icon: Paintbrush },
  { label: 'Review Moderation', path: '/admin/reviews', icon: MessageSquare },
  { label: 'Discount Coupons', path: '/admin/coupons', icon: Ticket },
  { label: 'Anime Series', path: '/admin/series', icon: Tags },
  { label: 'Categories', path: '/admin/categories', icon: FolderTree },
  { label: 'Studio Settings', path: '/admin/settings', icon: Settings },
]

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children, currentPath, onNavigate }) => {
  const { admin, logoutAdmin } = useAuthStore()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    await logoutAdmin()
    onNavigate('/admin/login')
  }

  return (
    <div className="min-h-screen bg-[#0A0A0E] text-[#F4F2EF] flex font-sans">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col bg-[#121217] border-r border-[#2A2A35] shrink-0 sticky top-0 h-screen z-30">
        {/* Brand Header */}
        <div className="p-6 border-b border-[#2A2A35] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#E8A03A] to-[#C94040] flex items-center justify-center font-serif text-xl font-bold text-[#0E0E12] shadow-lg shadow-[#E8A03A]/20">
              P
            </div>
            <div>
              <div className="font-serif text-lg tracking-wider text-white">PROTOKEY</div>
              <div className="text-[10px] font-mono tracking-widest text-[#E8A03A] uppercase">Studio Admin</div>
            </div>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = currentPath === item.path || (item.path !== '/admin' && currentPath.startsWith(item.path))
            return (
              <button
                key={item.path}
                onClick={() => {
                  onNavigate(item.path)
                  setMobileOpen(false)
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all text-left ${
                  isActive
                    ? 'bg-[#E8A03A]/15 text-[#E8A03A] border border-[#E8A03A]/30 shadow-inner'
                    : 'text-[#8A8A9A] hover:text-[#F4F2EF] hover:bg-[#1E1E26]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#E8A03A]' : 'text-[#8A8A9A]'}`} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* User Footer */}
        <div className="p-4 border-t border-[#2A2A35] bg-[#0E0E12]/50 space-y-3">
          <button
            onClick={() => onNavigate('/')}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-mono text-[#8A8A9A] hover:text-[#E8A03A] hover:bg-[#1E1E26] border border-[#2A2A35] transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Live Store</span>
          </button>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={admin?.avatar || 'https://ui-avatars.com/api/?name=Admin&background=E8A03A&color=0E0E12'}
                alt="Admin"
                className="w-8 h-8 rounded-full border border-[#E8A03A]/40 object-cover shrink-0"
              />
              <div className="truncate">
                <div className="text-xs font-semibold truncate text-[#F4F2EF]">{admin?.name || 'Administrator'}</div>
                <div className="text-[10px] font-mono text-[#8A8A9A] truncate">{admin?.email || 'admin@protokeylab.com'}</div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="p-1.5 rounded-lg text-[#8A8A9A] hover:text-[#C94040] hover:bg-[#1E1E26] transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-16 bg-[#121217]/90 backdrop-blur-md border-b border-[#2A2A35] px-4 lg:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg bg-[#1E1E26] text-[#8A8A9A] hover:text-white"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-2 text-xs font-mono text-[#8A8A9A]">
              <span className="text-[#E8A03A] font-semibold">PORTAL</span>
              <span>/</span>
              <span className="text-white uppercase font-sans">
                {navItems.find((n) => n.path === currentPath)?.label || 'Administration'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-[#4ECDC4]/10 border border-[#4ECDC4]/30 text-[#4ECDC4] text-xs font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4ECDC4] animate-ping" />
              API Connected (:8000)
            </div>
            <button
              onClick={() => onNavigate('/')}
              className="px-3 py-1.5 rounded-xl bg-[#E8A03A]/10 border border-[#E8A03A]/30 text-[#E8A03A] text-xs font-medium hover:bg-[#E8A03A]/20 transition-all flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Storefront</span>
            </button>
          </div>
        </header>

        {/* Mobile Sidebar Overlay */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, x: -100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              className="fixed inset-0 z-40 bg-[#0E0E12]/90 backdrop-blur-lg lg:hidden flex flex-col p-6"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#2A2A35]">
                <div className="font-serif text-xl font-bold text-[#E8A03A]">PROTOKEY ADMIN</div>
                <button onClick={() => setMobileOpen(false)} className="p-2 text-[#8A8A9A]">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="flex-1 py-6 space-y-2 overflow-y-auto">
                {navItems.map((item) => (
                  <button
                    key={item.path}
                    onClick={() => {
                      onNavigate(item.path)
                      setMobileOpen(false)
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-left text-[#8A8A9A] hover:text-[#E8A03A] hover:bg-[#1E1E26]"
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content Body */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  )
}
