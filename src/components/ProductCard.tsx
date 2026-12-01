import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Product } from '@/types'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { useUIStore } from '@/stores/ui'
import { storefrontApi } from '@/services/api'
import { cloudinaryImageUrl, cloudinarySrcSet, FALLBACK_IMAGE } from '@/lib/images'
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
  const [isAdded, setIsAdded] = useState(false);
  const [currentImgIndex, setCurrentImgIndex] = useState(0);

  const addItem = useCartStore((state) => state.addItem);
  const { toggle, isWishlisted } = useWishlistStore();
  const { addToast, openCartDrawer } = useUIStore();

  const wishlisted = isWishlisted(product.id);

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
  const activeImg = imageList[currentImgIndex] || FALLBACK_IMAGE;

  return (
    <article
      onClick={handleClick}
      onMouseEnter={handlePrefetch}
      className="bg-[#121212] border border-[#262626] hover:border-[#E8A03A] rounded-[10px] p-4 flex flex-col justify-between cursor-pointer transition-colors"
      aria-label={product.name}
    >
      <div className="relative w-full aspect-[4/5] overflow-hidden flex items-center justify-center rounded-[6px] bg-[#181818] p-3 mb-4">
        <img
          src={cloudinaryImageUrl(activeImg, 600)}
          srcSet={cloudinarySrcSet(activeImg, [400, 600, 800])}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          width={400}
          height={500}
          decoding="async"
          loading="lazy"
          alt={product.name}
          className="w-full h-full object-contain"
        />

        {isOnSale && (
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-[6px] bg-[#E5605A] text-[#0A0A0A] font-mono text-xs font-semibold">
            SALE
          </span>
        )}

        <button
          type="button"
          onClick={handleWishlistToggle}
          className={`absolute top-2.5 right-2.5 px-2.5 py-1 rounded-[6px] border text-xs cursor-pointer ${
            wishlisted
              ? 'bg-[#121212] border-[#E8A03A] text-[#E8A03A]'
              : 'bg-[#121212] border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE]'
          }`}
        >
          {wishlisted ? 'Saved' : 'Save'}
        </button>

        {imageList.length > 1 && (
          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentImgIndex((prev) => (prev - 1 + imageList.length) % imageList.length);
              }}
              className="px-2 py-0.5 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
            >
              Previous
            </button>
            <span className="font-mono text-xs text-[#A09FA8]">
              {currentImgIndex + 1}/{imageList.length}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentImgIndex((prev) => (prev + 1) % imageList.length);
              }}
              className="px-2 py-0.5 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
            >
              Next
            </button>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            {product.series && (
              <span className="text-xs text-[#A09FA8] truncate">
                {product.series.name}
              </span>
            )}
            {product.stock_qty <= 5 && product.stock_qty > 0 && (
              <span className="text-xs text-[#E5605A] font-mono shrink-0">
                {product.stock_qty} left
              </span>
            )}
          </div>

          <h3 className="text-base font-semibold text-[#F4F2EE] truncate">
            {product.name}
          </h3>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-base font-semibold text-[#F4F2EE]">
              ${Number(product.price).toFixed(2)}
            </span>
            {isOnSale && (
              <span className="font-mono text-xs text-[#A09FA8] line-through">
                ${Number(product.compare_price).toFixed(2)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={product.stock_qty <= 0}
            className={`px-3 py-1.5 rounded-[6px] text-sm font-medium cursor-pointer border disabled:opacity-40 disabled:cursor-not-allowed ${
              isAdded
                ? 'bg-[#4CAF7D] text-[#0A0A0A] border-[#4CAF7D]'
                : 'bg-[#181818] border-[#262626] text-[#E8A03A] hover:bg-[#E8A03A] hover:text-[#0A0A0A] hover:border-[#E8A03A]'
            }`}
          >
            {isAdded ? 'Added' : product.stock_qty <= 0 ? 'Out of stock' : 'Add to cart'}
          </button>
        </div>
      </div>
    </article>
  );
};

export const ProductCardSkeleton: React.FC = () => (
  <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-4 flex flex-col gap-4">
    <Skeleton className="w-full aspect-[4/5]" />
    <div className="space-y-2">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-5 w-4/5" />
    </div>
    <div className="flex items-center justify-between pt-1">
      <Skeleton className="h-5 w-20" />
      <Skeleton className="h-8 w-24" />
    </div>
  </div>
);
