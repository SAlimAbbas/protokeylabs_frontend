import React from 'react'
import { HomeSectionPayload, PromoTileItem } from '@/types'
import { cloudinaryImageUrl } from '@/lib/images'

export const PromoTilesSection: React.FC<{ section: HomeSectionPayload }> = ({ section }) => {
  const tiles = (section.tiles || []) as PromoTileItem[];
  if (tiles.length === 0) return null;

  const gridCols =
    tiles.length === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : tiles.length === 3
      ? 'grid-cols-1 md:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-[#262626]">
      {section.title && (
        <div className="mb-8">
          <h2 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase tracking-wide">
            {section.title}
          </h2>
          {section.subtitle && (
            <p className="text-base text-[#A09FA8] mt-1">{section.subtitle}</p>
          )}
        </div>
      )}

      <div className={`grid ${gridCols} gap-6`}>
        {tiles.map((tile, idx) => {
          const inner = (
            <div className="bg-[#121212] border border-[#262626] hover:border-[#E8A03A] rounded-[10px] overflow-hidden">
              <div className="w-full aspect-[4/3] bg-[#181818]">
                <picture className="block w-full h-full">
                  <source media="(min-width: 768px)" srcSet={cloudinaryImageUrl(tile.desktop_url, 900)} />
                  <img
                    src={cloudinaryImageUrl(tile.mobile_url || tile.desktop_url, 720)}
                    alt={tile.alt || tile.label || 'Promotional showcase'}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </picture>
              </div>
              {tile.label && (
                <div className="p-4">
                  <span className="text-base font-medium text-[#F4F2EE]">{tile.label}</span>
                </div>
              )}
            </div>
          );

          return tile.href ? (
            <a
              key={idx}
              href={tile.href}
              target={tile.open_in_new_tab ? '_blank' : undefined}
              rel={tile.external ? 'noopener noreferrer' : undefined}
              className="block"
            >
              {inner}
            </a>
          ) : (
            <div key={idx}>{inner}</div>
          );
        })}
      </div>
    </section>
  );
};
