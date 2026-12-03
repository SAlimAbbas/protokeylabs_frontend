import React from 'react'
import { HomeSectionPayload } from '@/types'

export const UspStripSection: React.FC<{ section: HomeSectionPayload }> = ({ section }) => {
  const items = section.items || [];
  if (items.length === 0) return null;

  const cols = items.length <= 3 ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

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

      <div className={`grid ${cols} gap-4`}>
        {items.map((item, idx) => (
          <div
            key={idx}
            className="bg-[#121212] border border-[#262626] rounded-[10px] p-5 space-y-1.5"
          >
            <h3 className="text-base font-semibold text-[#F4F2EE]">{item.title}</h3>
            {item.detail && (
              <p className="text-sm text-[#A09FA8] leading-relaxed">{item.detail}</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};
