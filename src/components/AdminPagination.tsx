import React from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/icons'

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
      <p className="text-sm font-mono text-[#A09FA8]">
        Page <span className="text-[#F4F2EE] font-semibold">{current_page}</span> of{' '}
        <span className="text-[#F4F2EE] font-semibold">{last_page}</span> - {total} {itemLabel}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={current_page <= 1}
          onClick={() => onPageChange(current_page - 1)}
          aria-label="Previous page"
          className="w-10 h-10 inline-flex items-center justify-center rounded-[6px] bg-[#121212] border border-[#262626] text-[#F4F2EE] hover:border-[#E8A03A] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
        >
          <ChevronLeftIcon size={18} />
        </button>
        <button
          type="button"
          disabled={current_page >= last_page}
          onClick={() => onPageChange(current_page + 1)}
          aria-label="Next page"
          className="w-10 h-10 inline-flex items-center justify-center rounded-[6px] bg-[#121212] border border-[#262626] text-[#F4F2EE] hover:border-[#E8A03A] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
        >
          <ChevronRightIcon size={18} />
        </button>
      </div>
    </div>
  )
}
