import React, { useEffect, useState } from 'react'
import { HomeSectionPayload, WorkshopGalleryImage } from '@/types'
import { cloudinaryImageUrl, cloudinarySrcSet, FALLBACK_IMAGE } from '@/lib/images'
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, ExpandIcon } from '@/components/icons'

const ASPECT_CLASS: Record<string, string> = {
  portrait: 'aspect-[3/4] object-cover',
  landscape: 'aspect-[4/3] object-cover',
  square: 'aspect-square object-cover',
  auto: 'h-auto object-cover',
}

export const WorkshopMasonrySection: React.FC<{ section: HomeSectionPayload }> = ({ section }) => {
  const images: WorkshopGalleryImage[] = section.images || []
  const [activeIdx, setActiveIdx] = useState<number | null>(null)

  useEffect(() => {
    if (activeIdx === null) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIdx(null)
      if (e.key === 'ArrowRight') setActiveIdx((prev) => (prev === null ? null : (prev + 1) % images.length))
      if (e.key === 'ArrowLeft') setActiveIdx((prev) => (prev === null ? null : (prev - 1 + images.length) % images.length))
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [activeIdx, images.length])

  if (images.length === 0) return null

  const activeImage = activeIdx !== null ? images[activeIdx] : null

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-[#262626]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
        <div>
          <span className="inline-block font-mono text-xs uppercase tracking-[0.18em] text-[#E8A03A] mb-1.5">
            Behind the sculpts
          </span>
          <h2 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase tracking-wide">
            {section.title || 'Inside our workshop'}
          </h2>
          {section.subtitle && (
            <p className="text-base text-[#A09FA8] mt-1 max-w-2xl">{section.subtitle}</p>
          )}
        </div>
      </div>

      <div className="columns-2 md:columns-3 gap-3 sm:gap-4">
        {images.map((item, idx) => {
          const aspectCls = ASPECT_CLASS[item.aspect || 'auto'] || ASPECT_CLASS.auto
          return (
            <figure
              key={`${item.url}-${idx}`}
              onClick={() => setActiveIdx(idx)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setActiveIdx(idx)
                }
              }}
              className="group relative break-inside-avoid mb-3 sm:mb-4 rounded-[10px] overflow-hidden bg-[#121212] border border-[#262626] hover:border-[#E8A03A]/60 transition-colors cursor-pointer"
            >
              <img
                src={cloudinaryImageUrl(item.url, 800)}
                srcSet={cloudinarySrcSet(item.url, [400, 800, 1200])}
                sizes="(max-width: 768px) 48vw, 32vw"
                alt={item.caption || `Workshop studio photo ${idx + 1}`}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE
                }}
                className={`w-full block ${aspectCls} transition-transform duration-300 group-hover:scale-[1.03]`}
              />

              <span className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-[#0A0A0A]/75 border border-[#262626] text-[#F4F2EE] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <ExpandIcon size={14} />
              </span>

              {item.caption && (
                <figcaption className="p-2.5 sm:px-3.5 sm:py-2.5 bg-[#121212] border-t border-[#262626] text-xs text-[#A09FA8] group-hover:text-[#F4F2EE] transition-colors leading-snug">
                  {item.caption}
                </figcaption>
              )}
            </figure>
          )
        })}
      </div>

      {activeImage && activeIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Workshop gallery photo"
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveIdx(null)}
        >
          <div
            className="relative max-w-4xl w-full flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveIdx(null)}
              aria-label="Close photo preview"
              className="self-end w-10 h-10 rounded-full bg-[#121212] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] flex items-center justify-center cursor-pointer"
            >
              <CloseIcon size={18} />
            </button>

            <div className="relative w-full flex items-center justify-center">
              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() => setActiveIdx((activeIdx - 1 + images.length) % images.length)}
                  aria-label="Previous workshop photo"
                  className="absolute left-2 z-10 w-10 h-10 rounded-full bg-[#121212]/85 border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeftIcon size={18} />
                </button>
              )}

              <img
                src={cloudinaryImageUrl(activeImage.url, 1400)}
                alt={activeImage.caption || 'Workshop photo'}
                className="max-h-[78vh] w-auto max-w-full rounded-[10px] border border-[#262626] object-contain bg-[#121212]"
              />

              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() => setActiveIdx((activeIdx + 1) % images.length)}
                  aria-label="Next workshop photo"
                  className="absolute right-2 z-10 w-10 h-10 rounded-full bg-[#121212]/85 border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] flex items-center justify-center cursor-pointer"
                >
                  <ChevronRightIcon size={18} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-4 text-xs text-[#A09FA8]">
              <span className="font-mono">{activeIdx + 1} / {images.length}</span>
              {activeImage.caption && (
                <span className="text-[#F4F2EE]">{activeImage.caption}</span>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
