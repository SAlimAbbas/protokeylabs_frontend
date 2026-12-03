import React, { useState, useEffect, useRef, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Product } from '@/types'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { useUIStore } from '@/stores/ui'
import { storefrontApi } from '@/services/api'
import { cloudinaryImageUrl, cloudinarySrcSet, FALLBACK_IMAGE } from '@/lib/images'
import { allocateCardStaggerSlot, subscribeCardTicker } from '@/lib/cardTicker'
import { Skeleton } from '@/components/ui/skeleton'

export interface ProductCardProps {
  product: Product;
  onNavigate?: (slug: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onNavigate,
}) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const cardRef = useRef<HTMLElement | null>(null);
  const [isAdded, setIsAdded] = useState(false);
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [loadedIndices, setLoadedIndices] = useState<number[]>([0]);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false
  );
  const staggerSlotRef = useRef<number | null>(null);
  if (staggerSlotRef.current === null) {
    staggerSlotRef.current = allocateCardStaggerSlot();
  }

  const addItem = useCartStore((state) => state.addItem);
  const { toggle, isWishlisted } = useWishlistStore();
  const { addToast, openCartDrawer } = useUIStore();

  const wishlisted = isWishlisted(product.id);

  const imageList = useMemo(() => {
    const list: string[] = [];
    if (product.primary_image_url) {
      list.push(product.primary_image_url);
    }
    if (product.images && product.images.length > 0) {
      product.images.forEach((img) => {
        if (img.url && (img.media_type ?? 'image') === 'image' && !list.includes(img.url)) {
          list.push(img.url);
        }
      });
    }
    if (list.length === 0) {
      list.push(FALLBACK_IMAGE);
    }
    return list.slice(0, 6);
  }, [product]);

  // Reset image index when product image list changes
  useEffect(() => {
    setCurrentImgIndex(0);
    setLoadedIndices([0]);
  }, [product.id]);

  // Honor prefers-reduced-motion dynamically
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      setPrefersReducedMotion(mq.matches);
      if (mq.matches) {
        setCurrentImgIndex(0);
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Track viewport visibility so off-screen cards never request later images or cycle timers
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || !cardRef.current) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);

  // Subscribe to shared ticker only while visible, multi-image, and motion is allowed
  useEffect(() => {
    if (!isVisible || prefersReducedMotion || imageList.length <= 1) {
      return;
    }

    // Queue image index 1 only after card becomes visible on screen
    setLoadedIndices((prev) => (prev.includes(1) ? prev : [...prev, 1]));

    const staggerOffset = staggerSlotRef.current ?? 0;
    let firstVisibleTick: number | null = null;

    return subscribeCardTicker((tick) => {
      if (firstVisibleTick === null) {
        firstVisibleTick = tick;
      }
      const elapsed = tick - firstVisibleTick;
      // Cycle ~2.5s (5 ticks of 500ms) staggered per card slot
      if (elapsed > 0 && (elapsed + staggerOffset) % 5 === 0) {
        setCurrentImgIndex((prev) => {
          const next = (prev + 1) % imageList.length;
          const afterNext = (next + 1) % imageList.length;
          setLoadedIndices((curr) => {
            const set = new Set(curr);
            set.add(next);
            set.add(afterNext);
            return Array.from(set);
          });
          return next;
        });
      }
    });
  }, [isVisible, prefersReducedMotion, imageList.length]);

  const handlePrefetch = () => {
    if (product.slug) {
      queryClient.prefetchQuery({
        queryKey: ['product', product.slug],
        queryFn: () => storefrontApi.getProduct(product.slug),
        staleTime: 60_000,
      });
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    const variations = product.variations || [];
    const defaultVar = variations.find((v) => v.is_default) || variations[0];

    if (variations.length > 0 && !defaultVar?.id) {
      navigate(`/shop/${product.slug}`);
      return;
    }

    const effectiveStock = defaultVar ? defaultVar.stock_qty : product.stock_qty;
    if (effectiveStock <= 0) return;

    const currentImg = imageList[currentImgIndex] || imageList[0] || FALLBACK_IMAGE;

    addItem({
      product_id: product.id,
      variation_id: defaultVar?.id,
      scale: defaultVar?.scale,
      height_cm: defaultVar?.height_cm,
      name: product.name,
      slug: product.slug,
      image: currentImg,
      price: defaultVar ? Number(defaultVar.price) : Number(product.price),
      compare_price: defaultVar?.compare_price
        ? Number(defaultVar.compare_price)
        : product.compare_price
          ? Number(product.compare_price)
          : null,
      qty: 1,
      stock_qty: effectiveStock,
      series: product.series?.name || 'ProtoKeyLabs',
    });

    setIsAdded(true);
    addToast({
      type: 'success',
      title: 'Added to cart',
      message: `${product.name} added to your cart.`,
    });
    openCartDrawer();

    setTimeout(() => {
      setIsAdded(false);
    }, 1500);
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggle(product.id);
    addToast({
      type: 'info',
      title: wishlisted ? 'Removed from saved' : 'Saved',
      message: `${product.name} ${wishlisted ? 'removed from' : 'added to'} your saved list.`,
    });
  };

  const handleClick = () => {
    if (onNavigate) {
      onNavigate(product.slug);
    } else {
      navigate(`/shop/${product.slug}`);
    }
  };

  const isOnSale = Boolean(product.compare_price && Number(product.compare_price) > Number(product.price));

  return (
    <article
      ref={cardRef}
      onClick={handleClick}
      onMouseEnter={handlePrefetch}
      className="group flex flex-col justify-between cursor-pointer"
      aria-label={product.name}
    >
      <div>
        <div className="relative w-full aspect-[4/5] overflow-hidden bg-[#121212] mb-3">
          {imageList.map((imgUrl, idx) => {
            if (!loadedIndices.includes(idx)) {
              return null;
            }
            const isCurrent = idx === currentImgIndex;
            return (
              <img
                key={`${imgUrl}-${idx}`}
                src={cloudinaryImageUrl(imgUrl, 600)}
                srcSet={cloudinarySrcSet(imgUrl, [400, 600, 800])}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                width={400}
                height={500}
                decoding="async"
                loading="lazy"
                alt={product.name}
                className={`absolute inset-0 w-full h-full object-cover ${
                  prefersReducedMotion ? '' : 'transition-opacity duration-400'
                } ${isCurrent ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
              />
            );
          })}

          {isOnSale && (
            <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-[4px] bg-[#E5605A] text-[#0A0A0A] font-mono text-[11px] font-semibold">
              SALE
            </span>
          )}

          <button
            type="button"
            onClick={handleWishlistToggle}
            title={wishlisted ? 'Remove from saved' : 'Save to wishlist'}
            aria-label={wishlisted ? 'Remove from saved' : 'Save to wishlist'}
            className={`absolute top-2.5 right-2.5 z-10 w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
              wishlisted
                ? 'bg-[#E8A03A] text-[#0A0A0A]'
                : 'bg-[#F4F2EE] text-[#0A0A0A] hover:bg-[#E8A03A]'
            }`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill={wishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 21s-7-4.35-9.33-8.36C.79 9.42 2.41 5.5 6.3 4.74c2.17-.42 4.35.42 5.7 2.09 1.35-1.67 3.53-2.51 5.7-2.09 3.89.76 5.51 4.68 3.63 7.9C19 16.65 12 21 12 21Z" />
            </svg>
          </button>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-sm sm:text-base font-semibold text-[#F4F2EE] group-hover:text-[#E8A03A] transition-colors line-clamp-2 leading-snug">
            {product.name}
          </h3>

          <div className="flex flex-wrap items-baseline gap-2">
            <span className={`font-mono text-sm sm:text-base font-semibold ${isOnSale ? 'text-[#E5605A]' : 'text-[#F4F2EE]'}`}>
              ${Number(product.price).toFixed(2)}
            </span>
            {isOnSale && (
              <span className="font-mono text-xs text-[#A09FA8] line-through">
                ${Number(product.compare_price).toFixed(2)}
              </span>
            )}
            {product.stock_qty <= 5 && product.stock_qty > 0 && (
              <span className="text-xs text-[#E5605A] font-mono ml-auto">
                {product.stock_qty} left
              </span>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleAddToCart}
        disabled={product.stock_qty <= 0}
        className={`mt-3 w-full px-3 py-2 min-h-[40px] rounded-[6px] text-xs sm:text-sm font-medium cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
          isAdded
            ? 'bg-[#4CAF7D] text-[#0A0A0A]'
            : 'bg-[#181818] text-[#E8A03A] hover:bg-[#E8A03A] hover:text-[#0A0A0A]'
        }`}
      >
        {isAdded ? 'Added' : product.stock_qty <= 0 ? 'Out of stock' : 'Add to cart'}
      </button>
    </article>
  );
};

export const ProductCardSkeleton: React.FC = () => (
  <div className="flex flex-col gap-3">
    <Skeleton className="w-full aspect-[4/5] rounded-none" />
    <div className="space-y-2">
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="h-4 w-1/3" />
    </div>
    <Skeleton className="h-10 w-full" />
  </div>
);
