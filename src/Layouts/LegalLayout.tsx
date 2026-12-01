import React from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { Breadcrumb } from '@/components/Breadcrumb'

export interface LegalLayoutProps {
  title: string;
  lastUpdated?: string;
  sections?: { id: string; title: string }[];
  children: React.ReactNode;
}

export const LegalLayout: React.FC<LegalLayoutProps> = ({
  title,
  lastUpdated = 'August 2025',
  sections = [],
  children,
}) => {
  return (
    <AppLayout>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="mb-8">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Legal' },
              { label: title },
            ]}
          />
          <h1 className="font-display text-4xl sm:text-5xl text-[#F4F2EE] uppercase tracking-wide mt-4">
            {title}
          </h1>
          <p className="text-sm text-[#A09FA8] mt-1 font-mono">Updated: {lastUpdated}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {sections.length > 0 && (
            <aside className="lg:col-span-4 hidden lg:block">
              <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-5 sticky top-24 space-y-3">
                <h4 className="text-sm font-semibold text-[#E8A03A]">Contents</h4>
                <nav className="space-y-2">
                  {sections.map((sec) => (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      className="block text-sm text-[#A09FA8] hover:text-[#F4F2EE] py-1"
                    >
                      {sec.title}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>
          )}

          <article
            className={`${
              sections.length > 0 ? 'lg:col-span-8' : 'lg:col-span-12'
            } max-w-none text-[#A09FA8] text-base leading-relaxed space-y-6`}
          >
            {children}
          </article>
        </div>
      </div>
    </AppLayout>
  );
};
