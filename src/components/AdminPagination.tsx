import React from 'react'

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
          className="px-3 py-1.5 rounded-[6px] bg-[#121212] border border-[#262626] text-sm text-[#F4F2EE] hover:border-[#E8A03A] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={current_page >= last_page}
          onClick={() => onPageChange(current_page + 1)}
          className="px-3 py-1.5 rounded-[6px] bg-[#121212] border border-[#262626] text-sm text-[#F4F2EE] hover:border-[#E8A03A] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          Next
        </button>
      </div>
    </div>
  )
}
