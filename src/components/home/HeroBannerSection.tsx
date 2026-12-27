import React, { useState, useEffect, useRef } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { HomeBanner } from "@/types";
import { cloudinaryImageUrl } from "@/lib/images";

interface HeroBannerSectionProps {
  banners: HomeBanner[];
}

export const HeroBannerSection: React.FC<HeroBannerSectionProps> = ({
  banners,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setActiveIndex(0);
  }, [banners.length]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (banners.length <= 1 || isPaused || prefersReducedMotion) return;

    let tabVisible =
      typeof document === "undefined"
        ? true
        : document.visibilityState === "visible";
    const onVis = () => {
      tabVisible = document.visibilityState === "visible";
    };
    document.addEventListener("visibilitychange", onVis);

    const id = window.setInterval(() => {
      if (tabVisible) {
        setActiveIndex((prev) => (prev + 1) % banners.length);
      }
    }, 5000);

    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [banners.length, isPaused, prefersReducedMotion]);

  if (!banners || banners.length === 0) {
    return null;
  }

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + banners.length) % banners.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % banners.length);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || banners.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 40) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  return (
    <section
      className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="Featured promotions"
    >
      <div className="relative w-full aspect-[4/5] md:aspect-[8/3] rounded-[10px] overflow-hidden bg-[#121212]">
        {banners.map((banner, idx) => {
          const isCurrent = idx === activeIndex;
          const picture = (
            <picture className="block w-full h-full">
              <source
                media="(min-width: 768px)"
                srcSet={cloudinaryImageUrl(banner.desktop_url, 1920)}
              />
              <img
                src={cloudinaryImageUrl(banner.mobile_url, 1080)}
                alt={banner.alt || banner.title}
                loading={idx === 0 ? "eager" : "lazy"}
                fetchPriority={idx === 0 ? "high" : "auto"}
                decoding="async"
                className="w-full h-full object-cover"
              />
            </picture>
          );

          return (
            <div
              key={banner.id}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 w-full h-full ${
                prefersReducedMotion ? "" : "transition-opacity duration-400"
              } ${isCurrent ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"}`}
            >
              {banner.href ? (
                <a
                  href={banner.href}
                  target={banner.open_in_new_tab ? "_blank" : undefined}
                  rel={banner.external ? "noopener noreferrer" : undefined}
                  tabIndex={isCurrent ? 0 : -1}
                  className="block w-full h-full"
                >
                  {picture}
                </a>
              ) : (
                picture
              )}
            </div>
          );
        })}
      </div>

      {banners.length > 1 && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div
            className="flex items-center gap-2 flex-1 max-w-sm"
            role="tablist"
            aria-label="Banner slides"
          >
            {banners.map((b, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={b.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show banner ${idx + 1}: ${b.title}`}
                  onClick={() => setActiveIndex(idx)}
                  className="flex-1 min-h-[44px] flex items-center cursor-pointer focus:outline-none"
                >
                  <span
                    className={`block w-full h-1 rounded-[6px] ${
                      active
                        ? "bg-[#E8A03A]"
                        : "bg-[#262626] hover:bg-[#A09FA8]"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="w-11 h-11 inline-flex items-center justify-center rounded-full bg-[#121212] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
            >
              <ChevronLeftIcon size={18} />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="w-11 h-11 inline-flex items-center justify-center rounded-full bg-[#121212] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
            >
              <ChevronRightIcon size={18} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
