import React from 'react'
import { HomeSectionPayload } from '@/types'
import { ProductCard } from '@/components/ProductCard'

export const ProductGridSection: React.FC<{ section: HomeSectionPayload }> = ({ section }) => {
  const products = section.products || [];
  if (products.length === 0) return null;

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-[#262626]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase tracking-wide">
            {section.title || section.collection?.name || 'Collection'}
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

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};
