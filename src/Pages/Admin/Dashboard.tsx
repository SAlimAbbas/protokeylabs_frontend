import React, { useState, useEffect } from 'react'
import { adminApi } from '@/services/api'
import { FALLBACK_IMAGE } from '@/lib/images'
import { formatConvertedAmount } from '@/lib/money'
import { Skeleton } from '@/components/ui/skeleton'

interface DashboardProps {
  onNavigate: (path: string) => void
}

interface RecentOrderRow {
  id: number
  order_number: string
  shipping_name: string
  items?: Array<{ id: number }>
  total: number
  status: string
}

interface LowStockRow {
  id: number
  name: string
  stock_qty: number
  primary_image?: { url?: string } | null
  series?: { name?: string } | null
}

export const AdminDashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [data, setData] = useState<{
    inr_rate?: number
    metrics?: {
      totalRevenue?: number
      totalOrders?: number
      totalCustomers?: number
      openCommissions?: number
      lowStockCount?: number
    }
    recentOrders?: RecentOrderRow[]
    lowStockProducts?: LowStockRow[]
  } | null>(null)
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
      <div className="space-y-6">
        <Skeleton className="h-9 w-56" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-[10px]" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="lg:col-span-2 h-80 w-full rounded-[10px]" />
          <Skeleton className="h-80 w-full rounded-[10px]" />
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

  const inrRate = Number(data?.inr_rate || 85)
  const cards = [
    {
      label: 'Total revenue (INR)',
      value: formatConvertedAmount(Number(metrics.totalRevenue || 0) * inrRate, 'INR'),
      accent: 'text-[#E8A03A]',
      note: `Cumulative studio sales ($${Number(metrics.totalRevenue || 0).toFixed(2)} USD)`,
    },
    {
      label: 'Orders recorded',
      value: String(metrics.totalOrders || 0),
      accent: 'text-[#F4F2EE]',
      note: 'All statuses combined',
    },
    {
      label: 'Registered customers',
      value: String(metrics.totalCustomers || 0),
      accent: 'text-[#4CAF7D]',
      note: 'Active customer accounts',
    },
    {
      label: 'Open commissions',
      value: String(metrics.openCommissions || 0),
      accent: 'text-[#E5605A]',
      note: 'Custom figure inquiries',
    },
  ]

  const getStatusClass = (status: string) => {
    if (status === 'delivered') return 'border-[#4CAF7D] text-[#4CAF7D]'
    if (status === 'shipped' || status === 'confirmed' || status === 'processing') {
      return 'border-[#E8A03A] text-[#E8A03A]'
    }
    if (status === 'cancelled') return 'border-[#E5605A] text-[#E5605A]'
    return 'border-[#262626] text-[#A09FA8]'
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">Dashboard</h1>
          <p className="text-sm text-[#A09FA8] mt-1">Store metrics, orders, and stock alerts</p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/admin/products')}
          className="px-4 py-2 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-sm cursor-pointer w-fit"
        >
          Manage catalog
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="p-5 rounded-[10px] bg-[#121212] border border-[#262626] space-y-2"
          >
            <div className="text-sm text-[#A09FA8]">{card.label}</div>
            <div className={`font-mono text-2xl font-bold ${card.accent}`}>{card.value}</div>
            <div className="text-xs text-[#A09FA8]">{card.note}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#121212] border border-[#262626] rounded-[10px] p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-[#F4F2EE]">Recent orders</h2>
            <button
              type="button"
              onClick={() => onNavigate('/admin/orders')}
              className="text-sm text-[#E8A03A] hover:underline cursor-pointer"
            >
              View all orders
            </button>
          </div>

          {data?.recentOrders && data.recentOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-[#A09FA8] border-b border-[#262626]">
                    <th className="pb-3 font-medium">Order</th>
                    <th className="pb-3 font-medium">Customer</th>
                    <th className="pb-3 font-medium">Items</th>
                    <th className="pb-3 font-medium">Total</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#262626]">
                  {data.recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#181818]">
                      <td className="py-3 font-mono text-[#E8A03A]">{order.order_number}</td>
                      <td className="py-3 text-[#F4F2EE]">{order.shipping_name}</td>
                      <td className="py-3 font-mono text-[#A09FA8]">{order.items?.length || 1}</td>
                      <td className="py-3 font-mono text-[#F4F2EE] font-semibold">
                        {formatConvertedAmount(Number(order.total) * inrRate, 'INR')}
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded-[6px] text-xs font-mono border bg-[#181818] ${getStatusClass(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onNavigate('/admin/orders')}
                          className="px-2.5 py-1 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-10 text-center text-sm text-[#A09FA8]">
              No orders recorded yet.
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-6 space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-[#F4F2EE]">Low stock alert</h2>
              <p className="text-sm text-[#A09FA8] mt-1">Figures with low workshop inventory.</p>
            </div>

            {data?.lowStockProducts && data.lowStockProducts.length > 0 ? (
              <div className="space-y-3">
                {data.lowStockProducts.map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-[6px] bg-[#181818] border border-[#262626] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={p.primary_image?.url || FALLBACK_IMAGE}
                        alt={p.name}
                        className="w-10 h-10 rounded-[6px] object-contain bg-[#0A0A0A]"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#F4F2EE] truncate">{p.name}</div>
                        <div className="text-xs text-[#A09FA8] truncate">{p.series?.name || 'Catalog figure'}</div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-[6px] bg-[#0A0A0A] border border-[#E5605A] text-[#E5605A] font-mono text-xs shrink-0">
                      {p.stock_qty} left
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-[6px] bg-[#181818] border border-[#4CAF7D] text-[#4CAF7D] text-sm text-center">
                All figures have healthy inventory reserves.
              </div>
            )}
          </div>

          <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-6 space-y-3">
            <h3 className="text-base font-semibold text-[#F4F2EE]">Quick navigation</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { path: '/admin/custom-orders', title: 'Custom orders', sub: 'Quotes and references' },
                { path: '/admin/coupons', title: 'Coupons', sub: 'Promo discounts' },
                { path: '/admin/reviews', title: 'Reviews', sub: 'Buyer moderation' },
                { path: '/admin/settings', title: 'Settings', sub: 'Shipping and MFA' },
              ].map((link) => (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => onNavigate(link.path)}
                  className="p-3 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-left cursor-pointer"
                >
                  <div className="text-sm font-medium text-[#F4F2EE]">{link.title}</div>
                  <div className="text-xs text-[#A09FA8] mt-0.5">{link.sub}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
