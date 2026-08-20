import React from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { Breadcrumb } from '@/Components/Breadcrumb'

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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="mb-8">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Legal & Policies', href: '#' },
              { label: title },
            ]}
          />
          <h1 className="font-display text-4xl sm:text-5xl text-[#F4F2EE] uppercase tracking-wider mt-4">
            {title}
          </h1>
          <p className="text-xs text-[#8A8794] mt-1 font-mono">Last updated: {lastUpdated}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Table of Contents (sticky on desktop) */}
          {sections.length > 0 && (
            <aside className="lg:col-span-4 hidden lg:block">
              <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sticky top-24 space-y-4">
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[#E8A03A]">
                  Table of Contents
                </h4>
                <nav className="space-y-2">
                  {sections.map((sec) => (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      className="block text-xs text-[#8A8794] hover:text-[#F4F2EE] transition-colors py-1 leading-relaxed"
                    >
                      {sec.title}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>
          )}

          {/* Document Content */}
          <article
            className={`${
              sections.length > 0 ? 'lg:col-span-8' : 'lg:col-span-12'
            } prose prose-invert max-w-none text-[#8A8794] text-sm leading-relaxed space-y-6`}
          >
            {children}
          </article>
        </div>
      </div>
    </AppLayout>
  );
};
