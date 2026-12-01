import React, { useState, useEffect } from 'react'
import { adminApi } from '@/services/api'
import { AdminPagination, PaginationMeta } from '@/components/AdminPagination'
import { Skeleton } from '@/components/ui/skeleton'

interface CustomerRow {
  id: number
  name: string
  email: string
  phone?: string
  orders_count?: number
  created_at: string
  is_active: boolean
}

export const AdminCustomers: React.FC = () => {
  const [customers, setCustomers] = useState<CustomerRow[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const loadCustomers = async (targetPage = page) => {
    try {
      setLoading(true)
      const res = await adminApi.getCustomers(targetPage)
      setCustomers(res.customers || [])
      setPagination(res.pagination || null)
      setPage(targetPage)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCustomers(1)
  }, [])

  const handleToggleActive = async (id: number) => {
    try {
      const res = await adminApi.toggleCustomerActive(id)
      setCustomers(customers.map((c) => (c.id === id ? { ...c, is_active: res.is_active } : c)))
    } catch {
      alert('Error updating status.')
    }
  }

  const filtered = customers.filter(
    (c) =>
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wide">Customers</h1>
        <p className="text-sm text-[#A09FA8] mt-1">Registered customer accounts</p>
      </div>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or email..."
        className="w-full max-w-sm bg-[#121212] border border-[#262626] rounded-[6px] px-3.5 py-2 text-base text-[#F4F2EE] placeholder-[#A09FA8] focus:outline-none focus:border-[#E8A03A]"
      />

      <div className="bg-[#121212] border border-[#262626] rounded-[10px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-base">
            <thead>
              <tr className="bg-[#181818] text-[#A09FA8] text-sm border-b border-[#262626]">
                <th className="py-3 px-4 font-medium">Name</th>
                <th className="py-3 px-4 font-medium">Contact</th>
                <th className="py-3 px-4 font-medium">Orders</th>
                <th className="py-3 px-4 font-medium">Joined</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262626]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-6">
                    <Skeleton className="h-10 w-full" />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#A09FA8] text-sm">
                    No customers match your search.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#181818]">
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#F4F2EE]">{c.name}</div>
                      <div className="text-xs font-mono text-[#A09FA8]">#{c.id}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm text-[#F4F2EE]">{c.email}</div>
                      {c.phone && <div className="text-xs font-mono text-[#A09FA8]">{c.phone}</div>}
                    </td>
                    <td className="py-3 px-4 font-mono text-sm text-[#F4F2EE]">{c.orders_count || 0}</td>
                    <td className="py-3 px-4 font-mono text-sm text-[#A09FA8]">
                      {new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-[6px] text-xs font-medium border ${
                          c.is_active
                            ? 'bg-[#181818] border-[#4CAF7D] text-[#4CAF7D]'
                            : 'bg-[#181818] border-[#E5605A] text-[#E5605A]'
                        }`}
                      >
                        {c.is_active ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(c.id)}
                        className={`px-3 py-1 rounded-[6px] text-xs font-medium border cursor-pointer ${
                          c.is_active
                            ? 'bg-[#181818] border-[#E5605A] text-[#E5605A]'
                            : 'bg-[#181818] border-[#4CAF7D] text-[#4CAF7D]'
                        }`}
                      >
                        {c.is_active ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminPagination pagination={pagination} onPageChange={(p) => loadCustomers(p)} itemLabel="customers" />
    </div>
  )
}
