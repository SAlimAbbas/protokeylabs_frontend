import React from 'react'
import { HomeSectionPayload } from '@/types'
import { cloudinaryImageUrl } from '@/lib/images'

export const WideBannerSection: React.FC<{ section: HomeSectionPayload }> = ({ section }) => {
  if (!section.desktop_url && !section.mobile_url) return null;

  const desktopSrc = cloudinaryImageUrl(section.desktop_url || section.mobile_url, 1920);
  const mobileSrc = cloudinaryImageUrl(section.mobile_url || section.desktop_url, 1080);

  const picture = (
    <div className="w-full aspect-[4/5] md:aspect-[8/3] rounded-[10px] overflow-hidden bg-[#121212] border border-[#262626]">
      <picture className="block w-full h-full">
        <source media="(min-width: 768px)" srcSet={desktopSrc} />
        <img
          src={mobileSrc}
          alt={section.alt || section.title || 'Studio showcase'}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover"
        />
      </picture>
    </div>
  );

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

      {section.href ? (
        <a
          href={section.href}
          target={section.open_in_new_tab ? '_blank' : undefined}
          rel={section.external ? 'noopener noreferrer' : undefined}
          className="block"
        >
          {picture}
        </a>
      ) : (
        picture
      )}
    </section>
  );
};
