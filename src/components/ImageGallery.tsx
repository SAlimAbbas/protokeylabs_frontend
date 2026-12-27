import React, { useState, useEffect } from "react";
import { ProductImage } from "@/types";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  ExpandIcon,
} from "@/components/icons";
import {
  cloudinaryImageUrl,
  cloudinarySrcSet,
  FALLBACK_IMAGE,
} from "@/lib/images";

export interface ImageGalleryProps {
  images?: ProductImage[];
  productName: string;
  preferredImageUrls?: string[];
}

function normalizeImageMatchKey(url?: string | null): string {
  if (!url) return "";
  try {
    const clean = url.split("?")[0];
    const parts = clean.split("/");
    return parts[parts.length - 1] || clean;
  } catch {
    return url;
  }
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({
  images = [],
  productName,
  preferredImageUrls = [],
}) => {
  const fallbackList: ProductImage[] =
    images.length > 0
      ? images
      : [
          {
            id: 1,
            url: FALLBACK_IMAGE,
            media_type: "image",
            sort_order: 0,
            is_primary: true,
          },
        ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const preferredKey = (preferredImageUrls || []).join("|");
  useEffect(() => {
    if (!preferredImageUrls || preferredImageUrls.length === 0) return;
    const matchIndex = fallbackList.findIndex((media) => {
      const mKey = normalizeImageMatchKey(media.url);
      return preferredImageUrls.some(
        (u) => u === media.url || (mKey && mKey === normalizeImageMatchKey(u)),
      );
    });
    if (matchIndex >= 0) {
      setActiveIndex(matchIndex);
    }
  }, [preferredKey]);

  const activeMedia = fallbackList[activeIndex] || fallbackList[0];
  const isVideo =
    activeMedia.media_type === "video" ||
    activeMedia.url?.endsWith(".mp4") ||
    activeMedia.url?.endsWith(".webm") ||
    activeMedia.url?.includes("/video/");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev + 1) % fallbackList.length);
      } else if (e.key === "ArrowLeft") {
        setActiveIndex(
          (prev) => (prev - 1 + fallbackList.length) % fallbackList.length,
        );
      } else if (e.key === "Escape") {
        setIsLightboxOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [fallbackList.length]);

  return (
    <div className="flex flex-col sm:flex-row gap-4 w-full items-start">
      {fallbackList.length > 1 && (
        <div
          aria-label="Product image thumbnails"
          className="order-2 sm:order-1 w-full sm:w-[88px] shrink-0 flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto sm:max-h-[560px] pb-1 sm:pb-0 sm:pr-1"
        >
          {fallbackList.map((media, idx) => {
            const isActive = idx === activeIndex;
            const itemIsVideo =
              media.media_type === "video" ||
              media.url?.endsWith(".mp4") ||
              media.url?.includes("/video/");

            return (
              <button
                key={media.id || idx}
                type="button"
                aria-label={`View image ${idx + 1} of ${fallbackList.length}`}
                aria-pressed={isActive}
                onClick={() => setActiveIndex(idx)}
                className={`relative w-[72px] h-[84px] sm:w-[80px] sm:h-[92px] shrink-0 rounded-[6px] bg-[#121212] border overflow-hidden cursor-pointer transition-colors ${
                  isActive
                    ? "border-[#E8A03A]"
                    : "border-[#262626] hover:border-[#A09FA8]"
                }`}
              >
                {itemIsVideo ? (
                  <div className="w-full h-full flex items-center justify-center bg-[#181818] text-xs font-mono text-[#E8A03A]">
                    Video
                  </div>
                ) : (
                  <img
                    src={cloudinaryImageUrl(
                      media.thumbnail_url || media.url,
                      200,
                    )}
                    loading="lazy"
                    decoding="async"
                    alt={media.alt_text || `${productName} view ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className="order-1 sm:order-2 flex-1 min-w-0 relative w-full aspect-[4/5] sm:aspect-auto min-h-[300px] sm:min-h-[420px] max-h-[580px] rounded-[10px] overflow-hidden flex items-center justify-center bg-[#121212]/40">
        {isVideo ? (
          <video
            src={activeMedia.url}
            controls
            muted
            loop
            playsInline
            className="w-full h-full object-contain rounded-[6px]"
          />
        ) : (
          <img
            src={cloudinaryImageUrl(activeMedia.url, 900)}
            srcSet={cloudinarySrcSet(activeMedia.url, [500, 900, 1200])}
            sizes="(max-width: 1024px) 100vw, 50vw"
            decoding="async"
            loading="eager"
            alt={activeMedia.alt_text || productName}
            onClick={() => setIsLightboxOpen(true)}
            className="w-full h-full max-h-[580px] object-contain cursor-zoom-in"
          />
        )}

        {!isVideo && (
          <button
            type="button"
            onClick={() => setIsLightboxOpen(true)}
            aria-label="Expand image"
            title="Expand image"
            className="absolute bottom-3 right-3 w-10 h-10 inline-flex items-center justify-center bg-[#181818]/90 border border-[#262626] text-[#F4F2EE] hover:border-[#E8A03A] hover:text-[#E8A03A] rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
          >
            <ExpandIcon size={16} />
          </button>
        )}
      </div>

      {isLightboxOpen && !isVideo && (
        <div className="fixed inset-0 z-[250] bg-black/95 flex items-center justify-center p-4">
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 inline-flex items-center justify-center rounded-full bg-[#121212] border border-[#262626] text-[#F4F2EE] hover:border-[#E8A03A] hover:text-[#E8A03A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
          >
            <CloseIcon size={20} />
          </button>

          {fallbackList.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex(
                    (prev) =>
                      (prev - 1 + fallbackList.length) % fallbackList.length,
                  )
                }
                aria-label="Previous image"
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 inline-flex items-center justify-center rounded-full bg-[#121212] border border-[#262626] text-[#F4F2EE] hover:border-[#E8A03A] hover:text-[#E8A03A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
              >
                <ChevronLeftIcon size={20} />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev + 1) % fallbackList.length)
                }
                aria-label="Next image"
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 inline-flex items-center justify-center rounded-full bg-[#121212] border border-[#262626] text-[#F4F2EE] hover:border-[#E8A03A] hover:text-[#E8A03A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
              >
                <ChevronRightIcon size={20} />
              </button>
            </>
          )}

          <img
            src={cloudinaryImageUrl(activeMedia.url, 1400)}
            alt={activeMedia.alt_text || productName}
            className="max-w-full max-h-[85vh] object-contain"
          />
        </div>
      )}
    </div>
  );
};
