import React from 'react'
import * as Accordion from '@radix-ui/react-accordion'
import { HomeSectionPayload } from '@/types'

export const FaqSection: React.FC<{ section: HomeSectionPayload }> = ({ section }) => {
  const faqs = section.faqs || [];
  if (faqs.length === 0) return null;

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-[#262626]">
      <div className="max-w-3xl">
        <div className="mb-8">
          <h2 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase tracking-wide">
            {section.title || 'Frequently asked questions'}
          </h2>
          {section.subtitle && (
            <p className="text-base text-[#A09FA8] mt-1">{section.subtitle}</p>
          )}
        </div>

        <Accordion.Root type="single" collapsible className="space-y-3">
          {faqs.map((faq) => (
            <Accordion.Item
              key={faq.id}
              value={`faq-${faq.id}`}
              className="bg-[#121212] border border-[#262626] rounded-[10px] overflow-hidden"
            >
              <Accordion.Header>
                <Accordion.Trigger className="w-full min-h-[44px] p-5 flex items-center justify-between gap-4 text-left text-base font-semibold text-[#F4F2EE] hover:text-[#E8A03A] cursor-pointer">
                  <span>{faq.question}</span>
                  <span className="text-xs font-mono text-[#A09FA8] shrink-0">Toggle</span>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="px-5 pb-5 text-base text-[#A09FA8] leading-relaxed">
                {faq.answer}
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </div>
    </section>
  );
};
