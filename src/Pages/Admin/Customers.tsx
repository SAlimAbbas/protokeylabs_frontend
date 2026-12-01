import React, { useState, useEffect } from 'react'
import { Users, Search, Shield, Check, X, Mail, Phone, Calendar } from 'lucide-react'
import { adminApi } from '@/services/api'
import { AdminPagination, PaginationMeta } from '@/Components/AdminPagination'

export const AdminCustomers: React.FC = () => {
  const [customers, setCustomers] = useState<any[]>([])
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
    } catch (e) {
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
        <h1 className="font-serif text-3xl font-bold tracking-wide text-white uppercase">Collectors Directory</h1>
        <p className="text-xs font-mono text-[#8A8A9A] mt-1">REGISTERED MEMBERS & VERIFIED BUYERS</p>
      </div>

      <div className="relative w-full max-w-sm">
        <Search className="w-4 h-4 text-[#8A8A9A] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by collector name or email..."
          className="w-full bg-[#16161C] border border-[#2A2A35] rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-[#8A8A9A] focus:outline-none focus:border-[#E8A03A]"
        />
      </div>

      <div className="bg-[#16161C] border border-[#2A2A35] rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#1E1E26] text-[#8A8A9A] font-mono uppercase border-b border-[#2A2A35]">
                <th className="py-3.5 px-4 font-medium">Collector</th>
                <th className="py-3.5 px-4 font-medium">Contact</th>
                <th className="py-3.5 px-4 font-medium">Orders Placed</th>
                <th className="py-3.5 px-4 font-medium">Member Since</th>
                <th className="py-3.5 px-4 font-medium">Status</th>
                <th className="py-3.5 px-4 font-medium text-right">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2A35]/50">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#8A8A9A] font-mono">
                    Loading collectors from database...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#8A8A9A] font-mono">
                    No collectors match your search.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#1E1E26]/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={c.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=1E1E26&color=E8A03A`}
                          alt={c.name}
                          className="w-9 h-9 rounded-full object-cover border border-[#2A2A35]"
                        />
                        <div>
                          <div className="font-semibold text-white">{c.name}</div>
                          <div className="text-[10px] font-mono text-[#8A8A9A]">ID: #{c.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-white flex items-center gap-1.5">
                        <Mail className="w-3 h-3 text-[#8A8A9A]" />
                        <span>{c.email}</span>
                      </div>
                      {c.phone && (
                        <div className="text-[10px] font-mono text-[#8A8A9A] flex items-center gap-1.5 mt-0.5">
                          <Phone className="w-3 h-3" />
                          <span>{c.phone}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-white">{c.orders_count || 0} order(s)</td>
                    <td className="py-3 px-4 font-mono text-[#8A8A9A]">
                      {new Date(c.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-semibold ${
                          c.is_active ? 'bg-[#4ECDC4]/15 text-[#4ECDC4]' : 'bg-[#C94040]/15 text-[#C94040]'
                        }`}
                      >
                        {c.is_active ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleToggleActive(c.id)}
                        className={`px-3 py-1 rounded-lg text-[10px] font-mono font-semibold border transition-all ${
                          c.is_active
                            ? 'bg-[#C94040]/10 border-[#C94040]/30 text-[#C94040] hover:bg-[#C94040]/20'
                            : 'bg-[#4ECDC4]/10 border-[#4ECDC4]/30 text-[#4ECDC4] hover:bg-[#4ECDC4]/20'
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

      <AdminPagination pagination={pagination} onPageChange={(p) => loadCustomers(p)} itemLabel="collectors" />
    </div>
  )
}
