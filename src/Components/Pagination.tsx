import React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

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
    <div className="flex items-center justify-center space-x-2 my-8">
      <button
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className="p-2 rounded-lg bg-[#16161C] border border-[#2A2A34] text-[#8A8794] hover:text-[#F4F2EE] hover:border-[#E8A03A] disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
        aria-label="Previous page"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      {pages.map((page) => {
        const isActive = page === currentPage;
        return (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`w-9 h-9 rounded-lg font-mono text-xs font-bold transition-all cursor-pointer ${
              isActive
                ? 'bg-[#E8A03A] text-[#0E0E12] shadow-[0_0_12px_rgba(232,160,58,0.4)]'
                : 'bg-[#16161C] border border-[#2A2A34] text-[#8A8794] hover:text-[#F4F2EE] hover:border-[#E8A03A]'
            }`}
          >
            {page}
          </button>
        );
      })}

      <button
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className="p-2 rounded-lg bg-[#16161C] border border-[#2A2A34] text-[#8A8794] hover:text-[#F4F2EE] hover:border-[#E8A03A] disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
        aria-label="Next page"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
};
