import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Maximize2, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { ProductImage } from '@/types'

export interface ImageGalleryProps {
  images?: ProductImage[];
  productName: string;
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({
  images = [],
  productName,
}) => {
  const fallbackList: ProductImage[] =
    images.length > 0
      ? images
      : [
          {
            id: 1,
            url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80',
            sort_order: 0,
            is_primary: true,
          },
        ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const activeImage = fallbackList[activeIndex] || fallbackList[0];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % fallbackList.length);
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + fallbackList.length) % fallbackList.length);
      } else if (e.key === 'Escape') {
        setIsLightboxOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fallbackList.length]);

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Main Image */}
      <div
        onClick={() => setIsLightboxOpen(true)}
        className="group relative aspect-[3/4] w-full bg-[#16161C] border border-[#2A2A34] rounded-2xl overflow-hidden cursor-zoom-in flex items-center justify-center p-6"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(232,160,58,0.1)_0%,transparent_70%)] pointer-events-none" />

        <AnimatePresence mode="wait">
          <motion.img
            key={activeImage.url}
            src={activeImage.url}
            alt={activeImage.alt_text || productName}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.3 }}
            className="w-full h-full object-contain filter drop-shadow-[0_20px_35px_rgba(0,0,0,0.85)] transition-transform duration-500 group-hover:scale-110"
          />
        </AnimatePresence>

        {/* Zoom Hint */}
        <div className="absolute bottom-4 right-4 bg-[#16161C]/80 backdrop-blur-md border border-[#2A2A34] text-[#8A8794] group-hover:text-[#E8A03A] p-2.5 rounded-xl transition-colors">
          <Maximize2 className="w-4 h-4" />
        </div>
      </div>

      {/* Thumbnails */}
      {fallbackList.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
          {fallbackList.map((img, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={img.id || idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`relative w-[72px] h-[90px] shrink-0 rounded-xl bg-[#16161C] border-2 overflow-hidden transition-all cursor-pointer p-1.5 ${
                  isActive
                    ? 'border-[#E8A03A] shadow-[0_0_15px_rgba(232,160,58,0.3)]'
                    : 'border-[#2A2A34] hover:border-[#3A3A48]'
                }`}
              >
                <img
                  src={img.url}
                  alt={img.alt_text || `${productName} thumbnail ${idx + 1}`}
                  className="w-full h-full object-contain"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      <AnimatePresence>
        {isLightboxOpen && (
          <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-lg flex items-center justify-center p-4">
            {/* Header controls */}
            <div className="absolute top-6 left-6 text-sm font-mono text-[#8A8794]">
              {activeIndex + 1} / {fallbackList.length}
            </div>

            <button
              onClick={() => setIsLightboxOpen(false)}
              className="absolute top-6 right-6 p-2 rounded-xl bg-[#16161C] border border-[#2A2A34] text-[#8A8794] hover:text-[#F4F2EE] hover:border-[#E8A03A] transition-colors cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Prev/Next Buttons */}
            {fallbackList.length > 1 && (
              <>
                <button
                  onClick={() =>
                    setActiveIndex(
                      (prev) => (prev - 1 + fallbackList.length) % fallbackList.length
                    )
                  }
                  className="absolute left-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-[#16161C]/80 border border-[#2A2A34] text-[#8A8794] hover:text-[#E8A03A] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={() => setActiveIndex((prev) => (prev + 1) % fallbackList.length)}
                  className="absolute right-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-[#16161C]/80 border border-[#2A2A34] text-[#8A8794] hover:text-[#E8A03A] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            {/* Fullscreen Figure Image */}
            <div className="max-w-4xl max-h-[85vh] w-full h-full flex items-center justify-center p-4">
              <motion.img
                key={activeImage.url}
                src={activeImage.url}
                alt={productName}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                className="max-w-full max-h-full object-contain filter drop-shadow-[0_25px_50px_rgba(0,0,0,0.9)]"
              />
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
