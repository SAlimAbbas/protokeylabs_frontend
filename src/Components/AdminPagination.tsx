import React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

interface AdminPaginationProps {
  pagination: PaginationMeta | null
  onPageChange: (page: number) => void
  itemLabel?: string
}

export const AdminPagination: React.FC<AdminPaginationProps> = ({
  pagination,
  onPageChange,
  itemLabel = 'records',
}) => {
  if (!pagination || pagination.last_page <= 1) {
    return null
  }

  const { current_page, last_page, total } = pagination

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 px-1">
      <p className="text-xs font-mono text-[#8A8A9A]">
        Page <span className="text-white font-semibold">{current_page}</span> of{' '}
        <span className="text-white font-semibold">{last_page}</span> • {total} total {itemLabel}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={current_page <= 1}
          onClick={() => onPageChange(current_page - 1)}
          className="px-3 py-1.5 rounded-lg bg-[#16161C] border border-[#2A2A35] text-xs font-mono text-white hover:border-[#E8A03A] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Prev
        </button>
        <button
          type="button"
          disabled={current_page >= last_page}
          onClick={() => onPageChange(current_page + 1)}
          className="px-3 py-1.5 rounded-lg bg-[#16161C] border border-[#2A2A35] text-xs font-mono text-white hover:border-[#E8A03A] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer transition-colors"
        >
          Next <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
