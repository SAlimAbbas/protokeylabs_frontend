import React, { useRef } from 'react'
import { HomeSectionPayload } from '@/types'
import { ProductCard } from '@/components/ProductCard'
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/icons'

export const ProductCarouselSection: React.FC<{ section: HomeSectionPayload }> = ({ section }) => {
  const products = section.products || [];
  const trackRef = useRef<HTMLDivElement | null>(null);

  if (products.length === 0) return null;

  const scrollByDirection = (dir: -1 | 1) => {
    if (!trackRef.current) return;
    const width = trackRef.current.clientWidth;
    trackRef.current.scrollBy({
      left: dir * Math.max(260, Math.round(width * 0.78)),
      behavior: 'smooth',
    });
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-[#262626]">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase tracking-wide">
            {section.title || section.collection?.name || 'Featured figures'}
          </h2>
          {section.subtitle && (
            <p className="text-base text-[#A09FA8] mt-1">{section.subtitle}</p>
          )}
        </div>

        {section.collection?.href && (
          <a
            href={section.collection.href}
            className="inline-flex items-center min-h-[44px] text-base text-[#E8A03A] hover:underline font-medium shrink-0"
          >
            View all
          </a>
        )}
      </div>

      <div className="relative">
        {products.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => scrollByDirection(-1)}
              aria-label="Scroll featured products left"
              title="Previous"
              className="absolute left-2 top-[38%] -translate-y-1/2 z-10 w-10 h-10 min-w-[40px] min-h-[40px] rounded-full bg-[#181818]/90 border border-[#262626] text-[#F4F2EE] hover:border-[#E8A03A] hover:text-[#E8A03A] shadow-lg shadow-black/60 inline-flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
            >
              <ChevronLeftIcon size={20} />
            </button>
            <button
              type="button"
              onClick={() => scrollByDirection(1)}
              aria-label="Scroll featured products right"
              title="Next"
              className="absolute right-2 top-[38%] -translate-y-1/2 z-10 w-10 h-10 min-w-[40px] min-h-[40px] rounded-full bg-[#181818]/90 border border-[#262626] text-[#F4F2EE] hover:border-[#E8A03A] hover:text-[#E8A03A] shadow-lg shadow-black/60 inline-flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
            >
              <ChevronRightIcon size={20} />
            </button>
          </>
        )}

        <div
          ref={trackRef}
          className="flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory pb-2"
        >
          {products.map((product) => (
            <div key={product.id} className="w-[74%] sm:w-[46%] lg:w-[23.5%] shrink-0 snap-start">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
