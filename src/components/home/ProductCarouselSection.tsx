import React, { useRef } from 'react'
import { HomeSectionPayload } from '@/types'
import { ProductCard } from '@/components/ProductCard'

export const ProductCarouselSection: React.FC<{ section: HomeSectionPayload }> = ({ section }) => {
  const products = section.products || [];
  const trackRef = useRef<HTMLDivElement | null>(null);

  if (products.length === 0) return null;

  const scrollByDirection = (dir: -1 | 1) => {
    if (!trackRef.current) return;
    const width = trackRef.current.clientWidth;
    trackRef.current.scrollBy({
      left: dir * Math.max(300, Math.round(width * 0.75)),
      behavior: 'smooth',
    });
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-[#262626]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase tracking-wide">
            {section.title || section.collection?.name || 'Featured figures'}
          </h2>
          {section.subtitle && (
            <p className="text-base text-[#A09FA8] mt-1">{section.subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {products.length > 2 && (
            <div className="hidden md:flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollByDirection(-1)}
                className="px-3.5 py-2 min-h-[44px] rounded-[6px] bg-[#121212] border border-[#262626] hover:border-[#E8A03A] text-sm text-[#F4F2EE] cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => scrollByDirection(1)}
                className="px-3.5 py-2 min-h-[44px] rounded-[6px] bg-[#121212] border border-[#262626] hover:border-[#E8A03A] text-sm text-[#F4F2EE] cursor-pointer"
              >
                Next
              </button>
            </div>
          )}

          {section.collection?.href && (
            <a
              href={section.collection.href}
              className="inline-flex items-center min-h-[44px] text-base text-[#E8A03A] hover:underline font-medium"
            >
              View all
            </a>
          )}
        </div>
      </div>

      <div
        ref={trackRef}
        className="flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory pb-2"
      >
        {products.map((product) => (
          <div key={product.id} className="w-[78%] sm:w-[46%] lg:w-[23.5%] shrink-0 snap-start">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
};
