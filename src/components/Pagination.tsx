import React from 'react'

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex items-center justify-center gap-2 my-8">
      <button
        type="button"
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className="px-3 py-1.5 rounded-[6px] bg-[#121212] border border-[#262626] text-sm text-[#A09FA8] hover:text-[#F4F2EE] hover:border-[#E8A03A] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
      >
        Previous
      </button>

      {pages.map((page) => {
        const isActive = page === currentPage;
        return (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            className={`px-3 py-1.5 rounded-[6px] font-mono text-sm cursor-pointer border ${
              isActive
                ? 'bg-[#E8A03A] text-[#0A0A0A] border-[#E8A03A] font-semibold'
                : 'bg-[#121212] border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE] hover:border-[#E8A03A]'
            }`}
          >
            {page}
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className="px-3 py-1.5 rounded-[6px] bg-[#121212] border border-[#262626] text-sm text-[#A09FA8] hover:text-[#F4F2EE] hover:border-[#E8A03A] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
      >
        Next
      </button>
    </div>
  );
};
