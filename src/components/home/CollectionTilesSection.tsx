import React from 'react'
import { CollectionTileItem, HomeSectionPayload } from '@/types'
import { cloudinaryImageUrl, FALLBACK_IMAGE } from '@/lib/images'

export const CollectionTilesSection: React.FC<{ section: HomeSectionPayload }> = ({ section }) => {
  const tiles = (section.tiles || []) as CollectionTileItem[];
  if (tiles.length === 0) return null;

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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {tiles.map((tile) => (
          <a
            key={tile.id}
            href={tile.href}
            className="bg-[#121212] border border-[#262626] hover:border-[#E8A03A] rounded-[10px] overflow-hidden flex flex-col"
          >
            <div className="w-full aspect-[4/3] bg-[#181818] overflow-hidden flex items-center justify-center">
              <img
                src={tile.cover_image ? cloudinaryImageUrl(tile.cover_image, 600) : FALLBACK_IMAGE}
                alt={tile.name}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4">
              <h3 className="text-lg font-semibold text-[#F4F2EE]">{tile.name}</h3>
              {tile.description && (
                <p className="text-sm text-[#A09FA8] mt-1 line-clamp-2">{tile.description}</p>
              )}
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};
