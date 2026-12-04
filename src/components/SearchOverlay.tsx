import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUIStore } from '@/stores/ui'
import { useCartStore } from '@/stores/cart'
import { Product, Series } from '@/types'
import { storefrontApi } from '@/services/api'
import { cloudinaryImageUrl, FALLBACK_IMAGE } from '@/lib/images'
import { useMoney } from '@/lib/money'

export interface SearchOverlayProps {
  products?: Product[];
  onSelectProduct?: (slug: string) => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
  products: initialProducts = [],
  onSelectProduct,
}) => {
  const navigate = useNavigate();
  const { searchOpen, closeSearch, openCartDrawer, addToast } = useUIStore();
  const addItem = useCartStore((state) => state.addItem);
  const money = useMoney();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [featuredStatues, setFeaturedStatues] = useState<Product[]>(initialProducts);
  const [seriesList, setSeriesList] = useState<Series[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      storefrontApi
        .getHome()
        .then((res) => {
          if (res.success) {
            if (res.seriesList) setSeriesList(res.seriesList);
            if (res.featuredProducts) setFeaturedStatues(res.featuredProducts);
          }
        })
        .catch(() => {});
    } else {
      setQuery('');
      setResults([]);
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && searchOpen) {
        closeSearch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen, closeSearch]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const timer = setTimeout(() => {
      storefrontApi
        .getProducts({ search: query.trim(), per_page: 16 })
        .then((res) => {
          if (res.success) {
            setResults(res.products?.data || res.products || []);
          }
        })
        .catch(() => {
          const q = query.toLowerCase();
          const source = featuredStatues.length > 0 ? featuredStatues : initialProducts;
          setResults(
            source.filter(
              (p) =>
                p.name.toLowerCase().includes(q) ||
                p.short_description?.toLowerCase().includes(q) ||
                p.series?.name?.toLowerCase().includes(q)
            )
          );
        })
        .finally(() => setIsLoading(false));
    }, 180);

    return () => clearTimeout(timer);
  }, [query, featuredStatues, initialProducts]);

  const handleSelect = (slug: string) => {
    closeSearch();
    if (onSelectProduct) {
      onSelectProduct(slug);
    } else {
      navigate(`/shop/${slug}`);
    }
  };

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    const variations = product.variations || [];
    const defaultVar = variations.find((v) => v.is_default) || variations[0];

    if (variations.length > 0 && !defaultVar?.id) {
      handleSelect(product.slug);
      return;
    }

    const effectiveStock = defaultVar ? defaultVar.stock_qty : product.stock_qty;
    if (effectiveStock <= 0) return;

    const primaryImg =
      product.primary_image_url ||
      product.images?.[0]?.url ||
      FALLBACK_IMAGE;

    addItem({
      product_id: product.id,
      variation_id: defaultVar?.id,
      scale: defaultVar?.scale,
      height_cm: defaultVar?.height_cm,
      name: product.name,
      slug: product.slug,
      image: primaryImg,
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

    addToast({
      type: 'success',
      title: 'Added to cart',
      message: `${product.name} added to cart.`,
    });
    closeSearch();
    openCartDrawer();
  };

  if (!searchOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex flex-col">
      <div onClick={closeSearch} className="absolute inset-0 bg-black/90" />

      <div className="relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 overflow-y-auto max-h-screen">
        <div className="flex items-center gap-3 pb-4 border-b border-[#262626] bg-[#121212] rounded-[10px] p-3">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search figures or series..."
            className="flex-1 bg-transparent text-lg text-[#F4F2EE] placeholder-[#A09FA8] outline-none px-2"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="px-2.5 py-1 text-sm text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={closeSearch}
            className="px-3 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] text-sm text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
          >
            Close
          </button>
        </div>

        <div className="pt-8">
          {query.trim() ? (
            <div>
              <div className="flex items-center justify-between mb-6 text-sm text-[#A09FA8]">
                <span>Results for &ldquo;{query}&rdquo;</span>
                <span className="font-mono">{isLoading ? 'Searching...' : `${results.length} found`}</span>
              </div>

              {results.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                  {results.map((product) => {
                    const img = product.primary_image_url || product.images?.[0]?.url || FALLBACK_IMAGE;
                    return (
                      <div
                        key={product.id}
                        onClick={() => handleSelect(product.slug)}
                        className="bg-[#121212] border border-[#262626] hover:border-[#E8A03A] rounded-[10px] p-3 flex flex-col justify-between cursor-pointer"
                      >
                        <div className="aspect-[4/5] rounded-[6px] bg-[#181818] mb-3 p-2 flex items-center justify-center overflow-hidden">
                          <img
                            src={cloudinaryImageUrl(img, 400)}
                            alt={product.name}
                            loading="lazy"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="space-y-2">
                          <h4 className="text-base font-medium text-[#F4F2EE] truncate">{product.name}</h4>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono tabular-nums text-sm text-[#E8A03A]" title={money.rateTitle}>
                              {money.format(product.price)}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => handleQuickAdd(e, product)}
                              className="px-2.5 py-1 rounded-[6px] bg-[#181818] border border-[#262626] text-xs text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : !isLoading ? (
                <div className="py-12 text-center bg-[#121212] border border-[#262626] rounded-[10px] space-y-3">
                  <h3 className="font-display text-2xl text-[#F4F2EE] uppercase">No figures found</h3>
                  <p className="text-base text-[#A09FA8]">Try another character or series name.</p>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="space-y-8">
              {seriesList.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-[#A09FA8] mb-3">Series</h3>
                  <div className="flex flex-wrap gap-2">
                    {seriesList.map((s) => (
                      <a
                        key={s.id}
                        href={`/shop?series=${encodeURIComponent(s.slug)}`}
                        onClick={closeSearch}
                        className="px-3.5 py-1.5 rounded-[6px] bg-[#121212] border border-[#262626] text-sm text-[#F4F2EE] hover:border-[#E8A03A]"
                      >
                        {s.name}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {featuredStatues.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-[#A09FA8] mb-4">Featured catalog</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {featuredStatues.slice(0, 4).map((p) => {
                      const img = p.primary_image_url || p.images?.[0]?.url || FALLBACK_IMAGE;
                      return (
                        <div
                          key={p.id}
                          onClick={() => handleSelect(p.slug)}
                          className="p-3 rounded-[10px] bg-[#121212] border border-[#262626] hover:border-[#E8A03A] cursor-pointer"
                        >
                          <div className="aspect-[4/5] bg-[#181818] rounded-[6px] p-2 mb-2 flex items-center justify-center">
                            <img
                              src={cloudinaryImageUrl(img, 400)}
                              alt={p.name}
                              loading="lazy"
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <h4 className="text-sm font-medium text-[#F4F2EE] truncate">{p.name}</h4>
                          <span className="font-mono tabular-nums text-sm text-[#E8A03A]" title={money.rateTitle}>
                            {money.format(p.price)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
