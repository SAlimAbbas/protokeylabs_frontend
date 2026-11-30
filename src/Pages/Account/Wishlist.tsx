import React, { useState, useEffect } from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { ProductCard } from '@/Components/ProductCard'
import { Breadcrumb } from '@/Components/Breadcrumb'
import { Button } from '@/Components/Button'
import { useWishlistStore } from '@/stores/wishlist'
import { Product, User } from '@/types'
import { Heart, Loader2 } from 'lucide-react'
import { storefrontApi, customerApi } from '@/services/api'

export interface WishlistPageProps {
  products?: Product[];
  user?: User | null;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({
  products: initialProducts = [],
  user,
}) => {
  const { ids, syncWithBackend } = useWishlistStore();
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>(() => {
    if (initialProducts.length > 0 && ids.length > 0) {
      return initialProducts.filter((p) => ids.includes(p.id));
    }
    return [];
  });
  const [isLoading, setIsLoading] = useState<boolean>(ids.length > 0 && wishlistProducts.length < ids.length);

  useEffect(() => {
    let isMounted = true;

    const fetchWishlist = async () => {
      const token = localStorage.getItem('pkl_token');

      // If user is authenticated, sync with server wishlist
      if (token) {
        try {
          const res = await customerApi.getWishlist();
          if (isMounted && res.success) {
            if (res.products && Array.isArray(res.products)) {
              setWishlistProducts(res.products);
            }
            if (res.ids && Array.isArray(res.ids)) {
              useWishlistStore.getState().setIds(res.ids);
            }
            setIsLoading(false);
            return;
          }
        } catch (err) {
          console.error('Customer wishlist fetch error:', err);
        }
      }

      // If we have local ids stored in wishlist
      if (ids.length > 0) {
        try {
          const res = await storefrontApi.getProducts({ ids: ids.join(','), per_page: 50 });
          if (isMounted && res.success) {
            const list = res.products?.data || res.products || [];
            setWishlistProducts(list.filter((p: Product) => ids.includes(p.id)));
          }
        } catch (err) {
          console.error('Storefront wishlist products fetch error:', err);
        } finally {
          if (isMounted) setIsLoading(false);
        }
      } else {
        if (isMounted) {
          setWishlistProducts([]);
          setIsLoading(false);
        }
      }
    };

    fetchWishlist();

    return () => {
      isMounted = false;
    };
  }, [ids.length]);

  // Keep displayed items synced if user un-wishlists an item on this page
  const displayedFigures = wishlistProducts.filter((p) => ids.includes(p.id));
  const currentCount = ids.length > 0 ? ids.length : displayedFigures.length;

  return (
    <AppLayout user={user} products={wishlistProducts} currentPath="/wishlist">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 bg-[#0A0A0A]">
        {/* Header */}
        <div className="mb-8">
          <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Wishlist' }]} />
          <div className="flex items-center gap-3 mt-3">
            <h1 className="font-display text-4xl sm:text-5xl text-[#F4F2EE] uppercase tracking-wider">
              SAVED STATUES ({currentCount})
            </h1>
            {isLoading && <Loader2 className="w-5 h-5 text-[#E8A03A] animate-spin" />}
          </div>
          <p className="text-base text-[#A09FA8] mt-1">
            Grail collectible figures and 3D sculpts you are eyeing for your showcase.
          </p>
        </div>

        {/* Loading Skeletons when figures are loading */}
        {isLoading && displayedFigures.length === 0 && ids.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {Array.from({ length: Math.max(ids.length, 2) }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-3xl bg-[#16161C] border border-[#2A2A34] p-4 flex flex-col justify-between animate-pulse min-h-[380px]"
              >
                <div className="aspect-[4/5] rounded-2xl bg-[#202028] mb-4" />
                <div className="space-y-2">
                  <div className="h-4 bg-[#202028] rounded w-3/4" />
                  <div className="h-3 bg-[#202028] rounded w-1/2" />
                </div>
                <div className="h-10 bg-[#202028] rounded-xl mt-4" />
              </div>
            ))}
          </div>
        ) : displayedFigures.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {displayedFigures.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="bg-[#121212] rounded-3xl p-12 sm:p-20 text-center max-w-xl mx-auto my-12 space-y-6">
            <div className="w-20 h-20 rounded-full bg-[#181818] flex items-center justify-center mx-auto text-[#E8A03A]">
              <Heart className="w-10 h-10" />
            </div>
            <h2 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wider">
              YOUR WISHLIST IS EMPTY
            </h2>
            <p className="text-base text-[#A09FA8] leading-relaxed">
              Click the heart icon on any collectible figure to save it to your wishlist and monitor stock drops.
            </p>
            <div className="pt-2">
              <Button variant="primary" size="lg" onClick={() => (window.location.href = '/shop')}>
                Explore Collection
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};
