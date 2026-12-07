import React from 'react'
import { HomeSectionPayload } from '@/types'
import { cloudinaryImageUrl, FALLBACK_IMAGE } from '@/lib/images'

export const SeriesStripSection: React.FC<{ section: HomeSectionPayload }> = ({ section }) => {
  const series = section.series || [];
  if (series.length === 0) return null;

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-[#262626]">
      {section.title && (
        <div className="mb-6">
          <h2 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase tracking-wide">
            {section.title}
          </h2>
          {section.subtitle && (
            <p className="text-base text-[#A09FA8] mt-1">{section.subtitle}</p>
          )}
        </div>
      )}

      <div className="flex md:grid md:grid-cols-3 lg:grid-cols-6 gap-4 overflow-x-auto pb-2 md:overflow-visible md:pb-0">
        {series.map((item) => (
          <a
            key={item.id}
            href={`/shop?series=${encodeURIComponent(item.slug)}`}
            className="w-40 md:w-auto shrink-0 bg-[#121212] border border-[#262626] hover:border-[#E8A03A] rounded-[10px] overflow-hidden flex flex-col min-h-[44px]"
          >
            <div className="w-full aspect-[4/3] bg-[#181818] overflow-hidden flex items-center justify-center">
              <img
                src={item.cover_image ? cloudinaryImageUrl(item.cover_image, 400) : FALLBACK_IMAGE}
                alt={item.name}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="px-3 py-2.5 flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-[#F4F2EE] truncate">{item.name}</span>
              {typeof item.products_count === 'number' && (
                <span className="font-mono text-xs text-[#A09FA8] shrink-0">{item.products_count}</span>
              )}
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};
