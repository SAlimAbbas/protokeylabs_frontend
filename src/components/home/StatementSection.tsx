import React from 'react'
import { HomeSectionPayload } from '@/types'

export const StatementSection: React.FC<{ section: HomeSectionPayload }> = ({ section }) => {
  const headline = section.headline || section.title;
  if (!headline) return null;

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#262626]">
      <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-8 sm:p-12 text-center space-y-4">
        <h2 className="font-display text-3xl sm:text-5xl text-[#F4F2EE] uppercase tracking-wide leading-tight max-w-4xl mx-auto">
          {headline}
        </h2>
        {section.subtitle && (
          <p className="text-base text-[#A09FA8] max-w-2xl mx-auto">{section.subtitle}</p>
        )}
        {section.href && (
          <div className="pt-2">
            <a
              href={section.href}
              target={section.open_in_new_tab ? '_blank' : undefined}
              rel={section.external ? 'noopener noreferrer' : undefined}
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-base"
            >
              {section.link_label || 'Learn more'}
            </a>
          </div>
        )}
      </div>
    </section>
  );
};
