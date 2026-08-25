import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  DollarSign,
  ShoppingBag,
  Users,
  Paintbrush,
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  Sparkles,
  PackageCheck,
  Clock,
  ChevronRight,
} from 'lucide-react'
import { adminApi } from '@/services/api'

interface DashboardProps {
  onNavigate: (path: string) => void
}

export const AdminDashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const loadStats = async () => {
    try {
      setLoading(true)
      const res = await adminApi.getStats()
      setData(res)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStats()
  }, [])

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-[#1E1E26] rounded-xl w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-[#1E1E26] rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 bg-[#1E1E26] rounded-2xl" />
          <div className="h-96 bg-[#1E1E26] rounded-2xl" />
        </div>
      </div>
    )
  }

  const metrics = data?.metrics || {
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    openCommissions: 0,
    lowStockCount: 0,
  }

  const cards = [
    {
      label: 'Gross Studio Revenue',
      value: `$${Number(metrics.totalRevenue || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: 'text-[#E8A03A]',
      bg: 'from-[#E8A03A]/20 to-[#E8A03A]/5',
      border: 'border-[#E8A03A]/30',
      change: '+14.8% vs last month',
    },
    {
      label: 'Fulfilled & Active Orders',
      value: metrics.totalOrders || 0,
      icon: ShoppingBag,
      color: 'text-[#5B9CF6]',
      bg: 'from-[#5B9CF6]/20 to-[#5B9CF6]/5',
      border: 'border-[#5B9CF6]/30',
      change: `${metrics.totalOrders} total recorded`,
    },
    {
      label: 'Registered Collectors',
      value: metrics.totalCustomers || 0,
      icon: Users,
      color: 'text-[#4ECDC4]',
      bg: 'from-[#4ECDC4]/20 to-[#4ECDC4]/5',
      border: 'border-[#4ECDC4]/30',
      change: 'Verified buyers & members',
    },
    {
      label: 'Active Commissions',
      value: metrics.openCommissions || 0,
      icon: Paintbrush,
      color: 'text-[#C94040]',
      bg: 'from-[#C94040]/20 to-[#C94040]/5',
      border: 'border-[#C94040]/30',
      change: 'Custom figure requests',
    },
  ]

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-wide text-white uppercase">Studio Dashboard</h1>
          <p className="text-xs font-mono text-[#8A8A9A] mt-1">REAL-TIME PRODUCTION & STORE METRICS</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('/admin/products')}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E8A03A] to-[#d49030] text-[#0E0E12] font-semibold text-xs transition-all shadow-md shadow-[#E8A03A]/20 flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Add New Figure</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => {
          const Icon = card.icon
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`p-5 rounded-2xl bg-[#16161C] border ${card.border} relative overflow-hidden group hover:border-opacity-60 transition-all`}
            >
              <div className={`absolute top-0 right-0 w-28 h-28 bg-gradient-to-bl ${card.bg} rounded-bl-full pointer-events-none`} />
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono text-[#8A8A9A]">{card.label}</span>
                <div className={`p-2 rounded-xl bg-[#1E1E26] ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="font-serif text-3xl font-bold text-white tracking-wide">{card.value}</div>
              <div className="text-[11px] font-mono text-[#8A8A9A] mt-2 flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-[#4ECDC4]" />
                <span>{card.change}</span>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Main Grid: Recent Orders & Inventory Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders List (2 Columns) */}
        <div className="lg:col-span-2 bg-[#16161C] border border-[#2A2A35] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#E8A03A]" />
                <h2 className="font-serif text-xl font-bold text-white tracking-wide">Recent Orders</h2>
              </div>
              <button
                onClick={() => onNavigate('/admin/orders')}
                className="text-xs font-mono text-[#E8A03A] hover:underline flex items-center gap-1"
              >
                <span>View All Orders</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {data?.recentOrders && data.recentOrders.length > 0 ? (
              <div className="divide-y divide-[#2A2A35]/60 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-[#8A8A9A] font-mono uppercase pb-3">
                      <th className="pb-3 font-medium">Order #</th>
                      <th className="pb-3 font-medium">Customer</th>
                      <th className="pb-3 font-medium">Items</th>
                      <th className="pb-3 font-medium">Total</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2A2A35]/40">
                    {data.recentOrders.map((order: any) => (
                      <tr key={order.id} className="group hover:bg-[#1E1E26]/50 transition-colors">
                        <td className="py-3.5 font-mono text-[#E8A03A] font-medium">{order.order_number}</td>
                        <td className="py-3.5 text-white font-medium">{order.shipping_name}</td>
                        <td className="py-3.5 text-[#8A8A9A] font-mono">{order.items?.length || 1} figure(s)</td>
                        <td className="py-3.5 font-mono text-white font-semibold">${Number(order.total).toFixed(2)}</td>
                        <td className="py-3.5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-mono uppercase font-semibold ${
                              order.status === 'delivered'
                                ? 'bg-[#4ECDC4]/15 text-[#4ECDC4] border border-[#4ECDC4]/30'
                                : order.status === 'shipped'
                                ? 'bg-[#5B9CF6]/15 text-[#5B9CF6] border border-[#5B9CF6]/30'
                                : order.status === 'confirmed' || order.status === 'processing'
                                ? 'bg-[#E8A03A]/15 text-[#E8A03A] border border-[#E8A03A]/30'
                                : 'bg-[#8A8A9A]/15 text-[#8A8A9A] border border-[#8A8A9A]/30'
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            onClick={() => onNavigate('/admin/orders')}
                            className="p-1.5 rounded-lg bg-[#1E1E26] text-[#8A8A9A] hover:text-[#E8A03A] transition-colors"
                          >
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-12 text-center text-[#8A8A9A] font-mono text-xs">
                No orders placed yet. Orders will populate here in real-time.
              </div>
            )}
          </div>
        </div>

        {/* Low Stock Alerts & Fast Tools */}
        <div className="space-y-6">
          <div className="bg-[#16161C] border border-[#2A2A35] rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-[#C94040]" />
              <h2 className="font-serif text-lg font-bold text-white tracking-wide">Low Stock Alert</h2>
            </div>
            <p className="text-xs text-[#8A8A9A] mb-4">Figures with critical workshop inventory levels.</p>

            {data?.lowStockProducts && data.lowStockProducts.length > 0 ? (
              <div className="space-y-3">
                {data.lowStockProducts.map((p: any) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-xl bg-[#1E1E26] border border-[#2A2A35] flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={p.primary_image?.url || 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=200'}
                        alt={p.name}
                        className="w-10 h-10 rounded-lg object-cover bg-[#0E0E12]"
                      />
                      <div className="truncate">
                        <div className="text-xs font-semibold text-white truncate">{p.name}</div>
                        <div className="text-[10px] font-mono text-[#8A8A9A]">{p.series?.name || 'Studio Original'}</div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-[#C94040]/15 border border-[#C94040]/30 text-[#C94040] font-mono text-xs font-bold shrink-0">
                      {p.stock_qty} left
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#4ECDC4]/10 border border-[#4ECDC4]/30 text-[#4ECDC4] text-xs font-mono text-center">
                All figures have healthy inventory reserves.
              </div>
            )}
          </div>

          {/* Quick Shortcuts */}
          <div className="bg-[#16161C] border border-[#2A2A35] rounded-2xl p-6">
            <h3 className="font-serif text-base font-bold text-white mb-3">Quick Navigation</h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onNavigate('/admin/custom-orders')}
                className="p-3 rounded-xl bg-[#1E1E26] hover:bg-[#252530] text-left transition-colors border border-[#2A2A35]"
              >
                <div className="text-xs font-semibold text-white">Commissions</div>
                <div className="text-[10px] font-mono text-[#8A8A9A]">Quotes & 3D files</div>
              </button>
              <button
                onClick={() => onNavigate('/admin/coupons')}
                className="p-3 rounded-xl bg-[#1E1E26] hover:bg-[#252530] text-left transition-colors border border-[#2A2A35]"
              >
                <div className="text-xs font-semibold text-white">Promo Codes</div>
                <div className="text-[10px] font-mono text-[#8A8A9A]">Discounts & sales</div>
              </button>
              <button
                onClick={() => onNavigate('/admin/reviews')}
                className="p-3 rounded-xl bg-[#1E1E26] hover:bg-[#252530] text-left transition-colors border border-[#2A2A35]"
              >
                <div className="text-xs font-semibold text-white">Reviews</div>
                <div className="text-[10px] font-mono text-[#8A8A9A]">Buyer moderation</div>
              </button>
              <button
                onClick={() => onNavigate('/admin/settings')}
                className="p-3 rounded-xl bg-[#1E1E26] hover:bg-[#252530] text-left transition-colors border border-[#2A2A35]"
              >
                <div className="text-xs font-semibold text-white">Settings</div>
                <div className="text-[10px] font-mono text-[#8A8A9A]">Shipping & Razorpay</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
