import React, { useState, useRef } from 'react'
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion'
import { Heart, ShoppingBag, Check } from 'lucide-react'
import { Product } from '@/types'
import { Badge } from '@/Components/Badge'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { useUIStore } from '@/stores/ui'

export interface ProductCardProps {
  product: Product;
  onNavigate?: (slug: string) => void;
  disableTilt?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onNavigate,
  disableTilt = false,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isAdded, setIsAdded] = useState(false);

  const addItem = useCartStore((state) => state.addItem);
  const { toggle, isWishlisted } = useWishlistStore();
  const { addToast, openCartDrawer } = useUIStore();

  const wishlisted = isWishlisted(product.id);

  // 3D Parallax Tilt
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 300, damping: 28, mass: 0.5 };
  const smoothMouseX = useSpring(mouseX, springConfig);
  const smoothMouseY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothMouseY, [-0.5, 0.5], [8, -8]);
  const rotateY = useTransform(smoothMouseX, [-0.5, 0.5], [-8, 8]);
  const imgTranslateX = useTransform(smoothMouseX, [-0.5, 0.5], [-12, 12]);
  const imgTranslateY = useTransform(smoothMouseY, [-0.5, 0.5], [-12, 12]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disableTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const normX = (e.clientX - rect.left) / width - 0.5;
    const normY = (e.clientY - rect.top) / height - 0.5;
    mouseX.set(normX);
    mouseY.set(normY);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.stock_qty <= 0) return;

    const primaryImg =
      product.primary_image_url ||
      product.images?.[0]?.url ||
      'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80';

    addItem({
      product_id: product.id,
      name: product.name,
      slug: product.slug,
      image: primaryImg,
      price: product.price,
      compare_price: product.compare_price,
      qty: 1,
      stock_qty: product.stock_qty,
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
  const discountPercent = isOnSale
    ? Math.round(((product.compare_price! - product.price) / product.compare_price!) * 100)
    : 0;

  const imageUrl =
    product.primary_image_url ||
    product.images?.[0]?.url ||
    'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80';

  return (
    <motion.article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      style={
        disableTilt
          ? undefined
          : {
              rotateX,
              rotateY,
              transformStyle: 'preserve-3d',
            }
      }
      className="group relative rounded-2xl bg-[#16161C] border border-[#2A2A34] hover:border-[#E8A03A]/50 transition-colors duration-300 overflow-hidden flex flex-col cursor-pointer shadow-lg hover:shadow-[0_8px_30px_rgba(0,0,0,0.5)] select-none"
      aria-label={product.name}
    >
      {/* Image Container (Top 65%) */}
      <div className="relative w-full aspect-[4/5] bg-[#12121A] overflow-hidden flex items-center justify-center p-4">
        {/* Subtle Radial Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(232,160,58,0.08)_0%,transparent_70%)] pointer-events-none" />

        {/* Figure Image with parallax shift */}
        <motion.div
          style={
            disableTilt
              ? undefined
              : {
                  x: imgTranslateX,
                  y: imgTranslateY,
                }
          }
          className="relative w-full h-full flex items-center justify-center transition-transform duration-500 group-hover:scale-105"
        >
          <img
            src={imageUrl}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-contain filter drop-shadow-[0_15px_25px_rgba(0,0,0,0.8)]"
          />
        </motion.div>

        {/* Sale Ribbon */}
        {isOnSale && (
          <div className="absolute top-3 left-3 z-10">
            <span className="bg-[#E8A03A] text-[#0E0E12] font-mono font-bold text-[11px] px-2.5 py-1 rounded-md shadow-md">
              SALE -{discountPercent}%
            </span>
          </div>
        )}

        {/* Wishlist Heart Button */}
        <button
          type="button"
          onClick={handleWishlistToggle}
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-[#16161C]/80 backdrop-blur-md border border-[#2A2A34] flex items-center justify-center text-[#8A8794] hover:text-[#E8A03A] hover:border-[#E8A03A]/50 transition-all cursor-pointer"
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart
            className={`w-4 h-4 transition-transform active:scale-125 ${
              wishlisted ? 'fill-[#E8A03A] text-[#E8A03A]' : ''
            }`}
          />
        </button>
      </div>

      {/* Bottom Info Strip (35%) */}
      <div className="p-5 flex flex-col flex-1 justify-between bg-[#16161C] border-t border-[#2A2A34]/60 z-10">
        <div>
          {/* Series badge & Low Stock */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <Badge variant="series" series={product.series?.name || 'Resin Figure'} />
            {product.stock_qty <= 5 && product.stock_qty > 0 && (
              <span className="text-[11px] font-semibold text-[#FF7A7A] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C94040] animate-pulse" />
                Only {product.stock_qty} left
              </span>
            )}
          </div>

          {/* Product Name */}
          <h3 className="font-semibold text-base text-[#F4F2EE] group-hover:text-[#E8A03A] transition-colors line-clamp-2 leading-snug">
            {product.name}
          </h3>
        </div>

        {/* Price & Add to Cart Row */}
        <div className="pt-4 mt-2 border-t border-[#2A2A34]/40 flex items-center justify-between gap-3">
          <div className="flex flex-col">
            {isOnSale ? (
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-lg font-bold text-[#E8A03A]">
                  ${Number(product.price).toFixed(2)}
                </span>
                <span className="font-mono text-xs text-[#8A8794] line-through">
                  ${Number(product.compare_price).toFixed(2)}
                </span>
              </div>
            ) : (
              <span className="font-mono text-lg font-bold text-[#F4F2EE]">
                ${Number(product.price).toFixed(2)}
              </span>
            )}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={handleAddToCart}
            disabled={product.stock_qty <= 0}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              isAdded
                ? 'bg-[#4CAF7D] text-[#0E0E12]'
                : 'bg-transparent border border-[#E8A03A] text-[#E8A03A] hover:bg-[#E8A03A] hover:text-[#0E0E12] shadow-[0_0_12px_rgba(232,160,58,0.15)]'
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
                <ShoppingBag className="w-3.5 h-3.5" /> Add
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
};
