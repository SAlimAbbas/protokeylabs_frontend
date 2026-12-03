import React from 'react'
import { HomeSectionPayload } from '@/types'

export const CommissionCtaSection: React.FC<{ section: HomeSectionPayload }> = ({ section }) => {
  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#262626]">
      <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase tracking-wide">
            {section.title || 'Custom character commissions'}
          </h2>
          <p className="text-base text-[#A09FA8] leading-relaxed">
            {section.subtitle ||
              'Submit reference art, choose scale and finish preferences, and request a sculpted quote from our workshop.'}
          </p>
        </div>
        <a
          href={section.href || '/custom-order'}
          className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-base shrink-0"
        >
          {section.cta_label || 'Request custom quote'}
        </a>
      </div>
    </section>
  );
};
