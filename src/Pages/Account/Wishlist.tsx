import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppLayout } from '@/Layouts/AppLayout'
import { ProductCard, ProductCardSkeleton } from '@/components/ProductCard'
import { Breadcrumb } from '@/components/Breadcrumb'
import { Button } from '@/components/Button'
import { useWishlistStore } from '@/stores/wishlist'
import { Product, User } from '@/types'
import { storefrontApi, customerApi } from '@/services/api'

export interface WishlistPageProps {
  products?: Product[];
  user?: User | null;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({
  products: initialProducts = [],
  user,
}) => {
  const navigate = useNavigate();
  const { ids } = useWishlistStore();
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
      if (user) {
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
        } catch {}
      }

      if (ids.length > 0) {
        try {
          const res = await storefrontApi.getProducts({ ids: ids.join(','), per_page: 48 });
          if (isMounted && res.success) {
            const list = res.products?.data || res.products || [];
            setWishlistProducts(list.filter((p: Product) => ids.includes(p.id)));
          }
        } catch {}
        finally {
          if (isMounted) setIsLoading(false);
        }
      } else if (isMounted) {
        setWishlistProducts([]);
        setIsLoading(false);
      }
    };

    fetchWishlist();
    return () => {
      isMounted = false;
    };
  }, [ids.length, user?.id]);

  const displayedFigures = wishlistProducts.filter((p) => ids.includes(p.id));
  const currentCount = ids.length > 0 ? ids.length : displayedFigures.length;

  return (
    <AppLayout user={user} products={wishlistProducts} currentPath="/wishlist">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 bg-[#0A0A0A]">
        <div className="mb-8">
          <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Saved items' }]} />
          <h1 className="font-display text-4xl sm:text-5xl text-[#F4F2EE] uppercase tracking-wide mt-3">
            Saved items ({currentCount})
          </h1>
          <p className="text-base text-[#A09FA8] mt-1">
            Figures saved for later purchase.
          </p>
        </div>

        {isLoading && displayedFigures.length === 0 && ids.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: Math.min(ids.length, 4) }).map((_, idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        ) : displayedFigures.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayedFigures.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-12 text-center max-w-xl mx-auto my-12 space-y-4">
            <h2 className="font-display text-3xl text-[#F4F2EE] uppercase">
              No saved items
            </h2>
            <p className="text-base text-[#A09FA8]">
              Use the Save button on any product to add it to this list.
            </p>
            <Button variant="primary" size="lg" onClick={() => navigate('/shop')}>
              Browse catalog
            </Button>
          </div>
        )}
      </div>
    </AppLayout>
  );
};
