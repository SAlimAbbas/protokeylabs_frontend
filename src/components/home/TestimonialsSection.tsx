import React from 'react'
import { HomeSectionPayload } from '@/types'

export const TestimonialsSection: React.FC<{ section: HomeSectionPayload }> = ({ section }) => {
  const reviews = section.reviews || [];
  if (reviews.length < 3) return null;

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-[#262626]">
      <div className="mb-8">
        <h2 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase tracking-wide">
          {section.title || 'Collector reviews'}
        </h2>
        {section.subtitle && (
          <p className="text-base text-[#A09FA8] mt-1">{section.subtitle}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reviews.map((rev) => (
          <article
            key={rev.id}
            className="bg-[#121212] border border-[#262626] rounded-[10px] p-6 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-semibold text-[#E8A03A]">
                  {rev.rating}.0 / 5
                </span>
                <span className="text-xs text-[#4CAF7D] font-mono">Verified buyer</span>
              </div>
              {rev.title && (
                <h3 className="text-base font-semibold text-[#F4F2EE]">{rev.title}</h3>
              )}
              <p className="text-sm text-[#A09FA8] leading-relaxed">{rev.body}</p>
            </div>

            <div className="pt-3 border-t border-[#262626] flex items-center justify-between gap-2 text-xs">
              <span className="text-[#F4F2EE] font-medium">{rev.author_name}</span>
              {rev.product_name && rev.product_slug && (
                <a href={`/shop/${rev.product_slug}`} className="text-[#E8A03A] hover:underline truncate">
                  {rev.product_name}
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
