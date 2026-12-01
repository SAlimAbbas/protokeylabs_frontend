import React, { useState, useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, ShoppingBag, Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { Product } from '@/types'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { useUIStore } from '@/stores/ui'
import { storefrontApi } from '@/services/api'
import { cloudinaryImageUrl, cloudinarySrcSet, FALLBACK_IMAGE } from '@/lib/images'

export interface ProductCardProps {
  product: Product;
  onNavigate?: (slug: string) => void;
  disableTilt?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onNavigate,
}) => {
  const [isAdded, setIsAdded] = useState(false);
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const queryClient = useQueryClient();
  const addItem = useCartStore((state) => state.addItem);
  const { toggle, isWishlisted } = useWishlistStore();
  const { addToast, openCartDrawer } = useUIStore();

  const handlePrefetch = () => {
    setIsHovered(true);
    if (product.slug) {
      queryClient.prefetchQuery({
        queryKey: ['product', product.slug],
        queryFn: () => storefrontApi.getProduct(product.slug),
        staleTime: 60_000,
      });
    }
  };

  const wishlisted = isWishlisted(product.id);

  // Compile all available images for auto-scrolling
  const imageList = React.useMemo(() => {
    const list: string[] = [];
    if (product.images && product.images.length > 0) {
      product.images.forEach((img) => {
        if (img.url && !list.includes(img.url)) list.push(img.url);
      });
    }
    if (product.primary_image_url && !list.includes(product.primary_image_url)) {
      list.unshift(product.primary_image_url);
    }
    return list;
  }, [product]);

  // Auto-scroll / cycle through multiple images
  useEffect(() => {
    if (imageList.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentImgIndex((prev) => (prev + 1) % imageList.length);
    }, isHovered ? 2500 : 4500);

    return () => clearInterval(interval);
  }, [imageList.length, isHovered]);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    const variations = product.variations || [];
    const defaultVar = variations.find((v) => v.is_default) || variations[0];

    if (variations.length > 0 && !defaultVar?.id) {
      window.location.href = `/shop/${product.slug}`;
      return;
    }

    const effectiveStock = defaultVar ? defaultVar.stock_qty : product.stock_qty;
    if (effectiveStock <= 0) return;

    const currentImg = imageList[currentImgIndex] || imageList[0] || '';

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
      title: 'Added to Shelf',
      message: `${product.name} has been added to your cart.`,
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
      title: wishlisted ? 'Removed from Wishlist' : 'Saved to Wishlist',
      message: `${product.name} ${wishlisted ? 'removed from' : 'added to'} your wishlist.`,
    });
  };

  const handleClick = () => {
    if (onNavigate) {
      onNavigate(product.slug);
    } else {
      window.location.href = `/shop/${product.slug}`;
    }
  };

  const isOnSale = product.compare_price && product.compare_price > product.price;

  return (
    <article
      onClick={handleClick}
      onMouseEnter={handlePrefetch}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative flex flex-col cursor-pointer select-none transition-all duration-300"
      aria-label={product.name}
    >
      {/* Figure Showcase Viewport (Borderless & Clean) */}
      <div className="relative w-full aspect-[4/5] overflow-hidden flex items-center justify-center rounded-2xl bg-[#0E0E0E]/90 group-hover:bg-[#141414] transition-colors p-4">
        {/* Subtle Goku / Anime Energy Aura on Hover */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(232,160,58,0.12)_0%,transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

        {/* Multi-Image Auto-Scroll Fade */}
        <AnimatePresence mode="wait">
          <motion.img
            key={imageList[currentImgIndex] || FALLBACK_IMAGE}
            src={cloudinaryImageUrl(imageList[currentImgIndex] || FALLBACK_IMAGE, 600)}
            srcSet={cloudinarySrcSet(imageList[currentImgIndex], [400, 600, 800])}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            width={400}
            height={500}
            decoding="async"
            alt={`${product.name} - view ${currentImgIndex + 1}`}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.35 }}
            loading="lazy"
            className="w-full h-full object-contain filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.85)] group-hover:scale-105 transition-transform duration-500 select-none"
          />
        </AnimatePresence>

        {/* Multi-Image Prev/Next Interactive Arrows */}
        {imageList.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentImgIndex((prev) => (prev - 1 + imageList.length) % imageList.length);
              }}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-[#0A0A0A]/80 backdrop-blur-md border border-[#2A2A2A] text-[#F4F2EE] hover:text-[#E8A03A] hover:border-[#E8A03A] opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center cursor-pointer shadow-lg hover:scale-110"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentImgIndex((prev) => (prev + 1) % imageList.length);
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-[#0A0A0A]/80 backdrop-blur-md border border-[#2A2A2A] text-[#F4F2EE] hover:text-[#E8A03A] hover:border-[#E8A03A] opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center cursor-pointer shadow-lg hover:scale-110"
              aria-label="Next image"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Floating Wishlist Heart */}
        <button
          type="button"
          onClick={handleWishlistToggle}
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-[#0A0A0A]/70 backdrop-blur-md flex items-center justify-center text-[#8A8794] hover:text-[#E8A03A] transition-all cursor-pointer shadow"
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart
            className={`w-4 h-4 transition-transform active:scale-125 ${
              wishlisted ? 'fill-[#E8A03A] text-[#E8A03A]' : ''
            }`}
          />
        </button>

        {/* Sale Pill */}
        {isOnSale && (
          <div className="absolute top-3 left-3 z-10">
            <span className="bg-[#E8A03A] text-[#0A0A0A] font-mono font-bold text-[11px] px-2 py-0.5 rounded shadow">
              SALE
            </span>
          </div>
        )}

        {/* Multi-Image Pagination Dots */}
        {imageList.length > 1 && (
          <div className="absolute bottom-2 left-0 right-0 flex items-center justify-center gap-1.5 z-10">
            {imageList.map((_, idx) => (
              <span
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentImgIndex(idx);
                }}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === currentImgIndex
                    ? 'w-4 bg-[#E8A03A]'
                    : 'w-1.5 bg-[#F4F2EE]/30 hover:bg-[#F4F2EE]/60'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Figure Info (Goku Saiyan Styling without Heavy Borders) */}
      <div className="pt-3.5 pb-2 flex flex-col justify-between">
        <div>
          {/* Franchise Tag & Stock */}
          <div className="flex items-center justify-between gap-2 mb-1">
            {product.series && (
              <span
                className="text-[11px] font-mono tracking-wider uppercase font-semibold"
                style={{ color: product.series.accent_color || '#E8A03A' }}
              >
                {product.series.name}
              </span>
            )}
            {product.stock_qty <= 5 && product.stock_qty > 0 && (
              <span className="text-[11px] text-[#FF7A7A] font-mono">
                • Only {product.stock_qty} left
              </span>
            )}
          </div>

          {/* Title in Saiyan Font */}
          <h3 className="font-display text-lg text-[#F4F2EE] group-hover:text-[#E8A03A] transition-colors leading-snug tracking-wider truncate">
            {product.name}
          </h3>
        </div>

        {/* Price & Add to Shelf */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-base font-bold text-[#F4F2EE]">
              ${Number(product.price).toFixed(2)}
            </span>
            {isOnSale && (
              <span className="font-mono text-xs text-[#8A8794] line-through">
                ${Number(product.compare_price).toFixed(2)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={product.stock_qty <= 0}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold flex items-center gap-1.5 transition-all duration-200 cursor-pointer border ${
              isAdded
                ? 'bg-[#4CAF7D] text-[#0A0A0A] border-[#4CAF7D]'
                : 'bg-[#141414] border-[#2A2A2A] text-[#E8A03A] hover:bg-[#E8A03A] hover:text-[#0A0A0A] hover:border-[#E8A03A]'
            }`}
          >
            {isAdded ? (
              <>
                <Check className="w-3.5 h-3.5" /> Added
              </>
            ) : product.stock_qty <= 0 ? (
              'Sold Out'
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" /> ADD
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};

export const ProductCardSkeleton: React.FC = () => {
  return (
    <div className="flex flex-col animate-pulse">
      <div className="w-full aspect-[4/5] rounded-2xl bg-[#141418] border border-[#202028] mb-3" />
      <div className="space-y-2">
        <div className="h-3 bg-[#202028] rounded w-1/3" />
        <div className="h-5 bg-[#202028] rounded w-3/4" />
        <div className="flex items-center justify-between pt-1">
          <div className="h-4 bg-[#202028] rounded w-1/4" />
          <div className="h-7 bg-[#202028] rounded-xl w-16" />
        </div>
      </div>
    </div>
  );
};
