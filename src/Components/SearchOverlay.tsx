import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, ArrowRight, ShoppingBag, Flame, Sparkles, Loader2, Heart } from 'lucide-react'
import { useUIStore } from '@/stores/ui'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { Badge } from '@/Components/Badge'
import { Product, Series } from '@/types'
import { storefrontApi } from '@/services/api'

export interface SearchOverlayProps {
  products?: Product[];
  onSelectProduct?: (slug: string) => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
  products: initialProducts = [],
  onSelectProduct,
}) => {
  const { searchOpen, closeSearch, addToast, openCartDrawer } = useUIStore();
  const addItem = useCartStore((state) => state.addItem);
  const { toggle, isWishlisted } = useWishlistStore();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [seriesList, setSeriesList] = useState<Series[]>([]);
  const [featuredStatues, setFeaturedStatues] = useState<Product[]>(initialProducts);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus on open & fetch live series / featured catalogue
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
        .catch((err) => console.error('Failed to load search explore data:', err));
    } else {
      setQuery('');
      setResults([]);
    }
  }, [searchOpen]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && searchOpen) {
        closeSearch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen, closeSearch]);

  // Debounced Dynamic Database Search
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
            const list = res.products?.data || res.products || [];
            setResults(list);
          }
        })
        .catch((err) => {
          console.error('Search query failed:', err);
          // Fallback to in-memory filter
          const q = query.toLowerCase();
          const localFiltered = (featuredStatues.length > 0 ? featuredStatues : initialProducts).filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.short_description?.toLowerCase().includes(q) ||
              p.series?.name?.toLowerCase().includes(q)
          );
          setResults(localFiltered);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }, 180);

    return () => clearTimeout(timer);
  }, [query, featuredStatues, initialProducts]);

  const handleSelect = (slug: string) => {
    closeSearch();
    if (onSelectProduct) {
      onSelectProduct(slug);
    } else {
      window.location.href = `/shop/${slug}`;
    }
  };

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    const variations = product.variations || [];
    const defaultVar = variations.find((v) => v.is_default) || variations[0];

    if (variations.length > 0 && !defaultVar?.id) {
      closeSearch();
      handleSelect(product.slug);
      return;
    }

    const effectiveStock = defaultVar ? defaultVar.stock_qty : product.stock_qty;
    if (effectiveStock <= 0) return;

    const primaryImg =
      product.primary_image_url ||
      product.images?.[0]?.url ||
      '';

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
      title: 'Added to Shelf',
      message: defaultVar?.scale
        ? `${product.name} (${defaultVar.scale} Scale) added to cart.`
        : `${product.name} added to cart.`,
    });
    closeSearch();
    openCartDrawer();
  };

  const trendingTags = [
    'Tanjiro Kamado',
    'Demon Slayer',
    'Jett',
    'Valorant',
    'Zenless Zone Zero',
    'Satoru Gojo',
    'Raiden Shogun',
    'Resin 1/6',
  ];

  return (
    <AnimatePresence>
      {searchOpen && (
        <div className="fixed inset-0 z-[200] flex flex-col bg-[#0A0A0A]/95 backdrop-blur-3xl overflow-y-auto">
          {/* Top Sticky Amazon Prime / Netflix Style Search Header */}
          <div className="sticky top-0 z-30 bg-[#0A0A0A]/90 backdrop-blur-xl border-b border-[#2A2A34] px-4 sm:px-8 py-4 sm:py-6 shadow-2xl">
            <div className="max-w-7xl mx-auto flex items-center gap-4">
              {/* Search Bar */}
              <div className="relative flex-1 flex items-center">
                <Search className="w-6 h-6 text-[#E8A03A] absolute left-4 pointer-events-none" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search anime statues, characters, series, scales (e.g. Tanjiro, Valorant, 1/6)..."
                  className="w-full bg-[#16161C] text-[#F4F2EE] placeholder-[#5C5A66] text-base sm:text-xl font-sans rounded-2xl border border-[#2A2A34] focus:border-[#E8A03A] focus:shadow-[0_0_25px_rgba(232,160,58,0.25)] pl-14 pr-12 py-3.5 sm:py-4 outline-none transition-all"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute right-4 p-1.5 rounded-lg text-[#8A8794] hover:text-[#F4F2EE] transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>

              {/* Close Button & ESC Badge */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={closeSearch}
                  className="p-3 rounded-2xl bg-[#16161C] border border-[#2A2A34] hover:border-[#E8A03A] text-[#8A8794] hover:text-[#F4F2EE] transition-all flex items-center gap-2 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                  <span className="hidden sm:inline text-xs font-mono uppercase font-bold text-[#8A8794]">
                    ESC
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Search Body Content */}
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-8 py-8 flex-1">
            {/* 1. Loading State */}
            {isLoading && (
              <div className="flex items-center justify-center py-16 text-[#E8A03A] gap-3 font-mono text-sm">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Scanning studio vault archives...</span>
              </div>
            )}

            {/* 2. Live Search Results (Netflix Tile Grid) */}
            {query.trim() && !isLoading && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#2A2A34] pb-4">
                  <div className="flex items-center gap-3">
                    <span className="w-2 h-6 bg-[#E8A03A] rounded-full" />
                    <h3 className="font-display text-2xl text-[#F4F2EE] uppercase tracking-wider">
                      SEARCH RESULTS ({results.length})
                    </h3>
                  </div>
                  <span className="text-xs font-mono text-[#8A8794]">
                    Showing matches for "{query}"
                  </span>
                </div>

                {results.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
                    {results.map((product) => {
                      const wishlisted = isWishlisted(product.id);
                      const img =
                        product.primary_image_url ||
                        product.images?.[0]?.url ||
                        'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80';

                      return (
                        <div
                          key={product.id}
                          onClick={() => handleSelect(product.slug)}
                          className="group relative rounded-2xl bg-[#16161C] border border-[#2A2A34] hover:border-[#E8A03A] p-3 transition-all duration-300 flex flex-col justify-between hover:shadow-[0_10px_30px_rgba(232,160,58,0.2)] hover:-translate-y-1 cursor-pointer overflow-hidden"
                        >
                          {/* Poster Image Frame */}
                          <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#0E0E12] mb-3 flex items-center justify-center p-2">
                            <img
                              src={img}
                              alt={product.name}
                              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 filter drop-shadow-[0_10px_15px_rgba(0,0,0,0.8)]"
                            />

                            {/* Series Badge */}
                            {product.series && (
                              <span className="absolute top-2 left-2 bg-[#0A0A0A]/85 text-[#E8A03A] border border-[#E8A03A]/30 font-mono text-[9px] font-bold px-2 py-0.5 rounded-md shadow uppercase backdrop-blur-md">
                                {product.series.name}
                              </span>
                            )}

                            {/* Wishlist Button */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggle(product.id);
                              }}
                              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#0A0A0A]/80 border border-[#2A2A34] flex items-center justify-center text-[#8A8794] hover:text-[#E8A03A] transition-colors cursor-pointer"
                            >
                              <Heart
                                className={`w-3.5 h-3.5 ${wishlisted ? 'fill-[#E8A03A] text-[#E8A03A]' : ''}`}
                              />
                            </button>
                          </div>

                          {/* Figure Details */}
                          <div className="space-y-1.5 mb-3 px-1">
                            <h4 className="font-display text-base text-[#F4F2EE] group-hover:text-[#E8A03A] transition-colors leading-tight line-clamp-2">
                              {product.name}
                            </h4>
                            <div className="flex items-baseline gap-2">
                              <span className="font-mono text-base font-bold text-[#E8A03A]">
                                ${Number(product.price).toFixed(2)}
                              </span>
                              {product.compare_price && product.compare_price > product.price && (
                                <span className="font-mono text-xs text-[#5C5A66] line-through">
                                  ${Number(product.compare_price).toFixed(2)}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Quick Add Button */}
                          <button
                            type="button"
                            onClick={(e) => handleQuickAdd(e, product)}
                            className="w-full py-2 rounded-xl bg-[#1E1E28] hover:bg-[#E8A03A] text-[#F4F2EE] hover:text-[#0E0E12] font-display text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Quick Add</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-16 text-center space-y-3">
                    <p className="text-base text-[#8A8794]">
                      No collectible figures match "{query}".
                    </p>
                    <p className="text-xs text-[#5C5A66]">
                      Try searching by anime franchise (e.g., Demon Slayer, Valorant) or character name.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* 3. Netflix / Prime Style Explore Landing (When Query Is Empty) */}
            {!query.trim() && !isLoading && (
              <div className="space-y-10">
                {/* Popular Search Chips */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#8A8794] font-mono font-bold">
                    <Flame className="w-4 h-4 text-[#E8A03A]" />
                    <span>Popular Figure Searches</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {trendingTags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setQuery(tag)}
                        className="text-xs bg-[#16161C] hover:bg-[#E8A03A] text-[#F4F2EE] hover:text-[#0E0E12] px-4 py-2 rounded-xl border border-[#2A2A34] hover:border-[#E8A03A] transition-all font-mono font-medium cursor-pointer shadow-md"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Anime Franchise Portals (Amazon Prime / Netflix Genre Tiles) */}
                {seriesList.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <Sparkles className="w-4 h-4 text-[#E8A03A]" />
                        <h3 className="font-display text-xl text-[#F4F2EE] uppercase tracking-wider">
                          BROWSE BY ANIME SERIES
                        </h3>
                      </div>
                      <a
                        href="/shop"
                        onClick={closeSearch}
                        className="text-xs font-mono text-[#E8A03A] hover:underline flex items-center gap-1"
                      >
                        All Franchises <ArrowRight className="w-3 h-3" />
                      </a>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                      {seriesList.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setQuery(s.name)}
                          className="p-4 rounded-2xl bg-[#16161C] border border-[#2A2A34] hover:border-[#E8A03A] hover:bg-[#1E1E28] transition-all text-left group cursor-pointer flex flex-col justify-between min-h-[90px] shadow-lg"
                        >
                          <span className="font-display text-sm text-[#F4F2EE] group-hover:text-[#E8A03A] transition-colors uppercase leading-tight line-clamp-2">
                            {s.name}
                          </span>
                          <span className="text-[10px] font-mono text-[#8A8794] mt-2 block">
                            {s.products_count ?? ''} Collectibles
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Featured Vault Figurines (Showcase Row) */}
                {featuredStatues.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2.5">
                      <span className="w-2 h-5 bg-[#E8A03A] rounded-full" />
                      <h3 className="font-display text-xl text-[#F4F2EE] uppercase tracking-wider">
                        FEATURED IN THE VAULT
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {featuredStatues.slice(0, 4).map((p) => {
                        const img =
                          p.primary_image_url ||
                          p.images?.[0]?.url ||
                          'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80';
                        return (
                          <div
                            key={p.id}
                            onClick={() => handleSelect(p.slug)}
                            className="group p-3 rounded-2xl bg-[#16161C] border border-[#2A2A34] hover:border-[#E8A03A] transition-all cursor-pointer flex flex-col justify-between"
                          >
                            <div className="aspect-[4/5] bg-[#0E0E12] rounded-xl p-2 mb-2 flex items-center justify-center overflow-hidden">
                              <img
                                src={img}
                                alt={p.name}
                                className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                              />
                            </div>
                            <div>
                              <h5 className="font-display text-sm text-[#F4F2EE] group-hover:text-[#E8A03A] transition-colors truncate">
                                {p.name}
                              </h5>
                              <p className="font-mono text-xs font-bold text-[#E8A03A]">
                                ${Number(p.price).toFixed(2)}
                              </p>
                            </div>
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
      )}
    </AnimatePresence>
  );
};
