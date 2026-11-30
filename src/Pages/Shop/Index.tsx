import React, { useState, useMemo, useEffect } from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { ProductCard, ProductCardSkeleton } from '@/Components/ProductCard'
import { Breadcrumb } from '@/Components/Breadcrumb'
import { Button } from '@/Components/Button'
import { SlidersHorizontal, X, Search, RotateCcw, Loader2 } from 'lucide-react'
import { Product, Series, User } from '@/types'
import { storefrontApi } from '@/services/api'

export interface ShopIndexProps {
  products?: Product[];
  series?: Series[];
  user?: User | null;
  initialFilters?: {
    series?: string;
    search?: string;
    sort?: string;
    inStock?: boolean;
    onSale?: boolean;
    maxPrice?: number;
  };
}

export const ShopIndex: React.FC<ShopIndexProps> = ({
  products: initialProducts = [],
  series: initialSeries = [],
  user,
  initialFilters = {},
}) => {
  const [productsList, setProductsList] = useState<Product[]>(initialProducts);
  const [seriesList, setSeriesList] = useState<Series[]>(initialSeries);
  const [isLoading, setIsLoading] = useState<boolean>(initialProducts.length === 0);

  const [selectedSeries, setSelectedSeries] = useState<string[]>(
    initialFilters.series ? [initialFilters.series] : []
  );
  const [maxPrice, setMaxPrice] = useState<number>(initialFilters.maxPrice || 250);
  const [inStockOnly, setInStockOnly] = useState<boolean>(initialFilters.inStock || false);
  const [onSaleOnly, setOnSaleOnly] = useState<boolean>(initialFilters.onSale || false);
  const [sortBy, setSortBy] = useState<string>(initialFilters.sort || 'newest');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync with prop updates
  useEffect(() => {
    if (initialProducts && initialProducts.length > 0) {
      setProductsList(initialProducts);
      setIsLoading(false);
    }
  }, [initialProducts]);

  useEffect(() => {
    if (initialSeries && initialSeries.length > 0) {
      setSeriesList(initialSeries);
    }
  }, [initialSeries]);

  // Load from database if empty
  useEffect(() => {
    if (productsList.length === 0) {
      setIsLoading(true);
      Promise.all([
        storefrontApi.getProducts({ per_page: 50 }),
        storefrontApi.getSeries(),
      ])
        .then(([prodRes, seriesRes]) => {
          if (prodRes?.success) {
            setProductsList(prodRes.products?.data || prodRes.products || []);
          }
          if (seriesRes?.success && seriesRes.series) {
            setSeriesList(seriesRes.series);
          }
        })
        .catch((err) => console.error('Failed to load shop items:', err))
        .finally(() => setIsLoading(false));
    }
  }, []);

  const toggleSeries = (slug: string) => {
    setSelectedSeries((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const clearAllFilters = () => {
    setSelectedSeries([]);
    setMaxPrice(250);
    setInStockOnly(false);
    setOnSaleOnly(false);
    setSortBy('newest');
  };

  const activeFilterCount =
    selectedSeries.length +
    (inStockOnly ? 1 : 0) +
    (onSaleOnly ? 1 : 0) +
    (maxPrice < 250 ? 1 : 0);

  // Filtered and Sorted Products
  const filteredProducts = useMemo(() => {
    let result = [...productsList];

    // Series filter
    if (selectedSeries.length > 0) {
      result = result.filter(
        (p) =>
          (p.series?.slug && selectedSeries.includes(p.series.slug)) ||
          (p.series?.name && selectedSeries.includes(p.series.name))
      );
    }

    // Price filter
    result = result.filter((p) => Number(p.price) <= maxPrice);

    // In Stock filter
    if (inStockOnly) {
      result = result.filter((p) => p.stock_qty > 0);
    }

    // On Sale filter
    if (onSaleOnly) {
      result = result.filter((p) => p.compare_price && Number(p.compare_price) > Number(p.price));
    }

    // Sorting
    switch (sortBy) {
      case 'price_asc':
        result.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case 'price_desc':
        result.sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case 'popular':
        result.sort((a, b) => (b.view_count || 0) - (a.view_count || 0));
        break;
      case 'newest':
      default:
        result.sort((a, b) => (b.is_new_arrival ? 1 : 0) - (a.is_new_arrival ? 1 : 0));
        break;
    }

    return result;
  }, [productsList, selectedSeries, maxPrice, inStockOnly, onSaleOnly, sortBy]);

  return (
    <AppLayout user={user} products={productsList} currentPath="/shop">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 bg-[#0A0A0A]">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 pb-6 border-b border-[#1E1E1E]">
          <div>
            <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Shop' }]} />
            <h1 className="font-display text-4xl sm:text-5xl text-[#F4F2EE] uppercase tracking-wider mt-3">
              COLLECTIBLE STATUES
            </h1>
            <p className="text-base text-[#8A8794] mt-1 max-w-xl font-sans">
              Hand-painted resin statues, limited production anime figures, and artisan sculpts.
            </p>
          </div>

          {/* Controls: Filter button (mobile) and Sort Dropdown */}
          <div className="flex items-center gap-3 self-start md:self-auto">
            {/* Mobile Filter Trigger */}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#141414] border border-[#2A2A2A] text-xs font-semibold text-[#F4F2EE] hover:border-[#E8A03A] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#E8A03A]" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-[#E8A03A] text-[#0E0E12] text-[10px] font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Sort Dropdown */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products by"
                className="bg-[#141414] text-[#F4F2EE] text-xs font-mono rounded-xl border border-[#2A2A2A] focus:border-[#E8A03A] px-4 py-2.5 pr-8 appearance-none cursor-pointer outline-none shadow-sm"
              >
                <option value="newest">Featured & Newest</option>
                <option value="popular">Most Popular</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-xs text-[#8A8794] uppercase tracking-wider font-mono mr-1">
              Active:
            </span>
            {selectedSeries.map((slug) => {
              const sObj = seriesList.find((s) => s.slug === slug);
              return (
                <span
                  key={slug}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A1A1A] border border-[#2A2A2A] text-xs text-[#E8A03A]"
                >
                  {sObj ? sObj.name : slug}
                  <button
                    onClick={() => toggleSeries(slug)}
                    className="hover:text-white cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              );
            })}
            {inStockOnly && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A1A1A] border border-[#2A2A2A] text-xs text-[#4CAF7D]">
                In Stock Only
                <button
                  onClick={() => setInStockOnly(false)}
                  className="hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {onSaleOnly && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A1A1A] border border-[#2A2A2A] text-xs text-[#E8A03A]">
                On Sale Only
                <button
                  onClick={() => setOnSaleOnly(false)}
                  className="hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {maxPrice < 250 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A1A1A] border border-[#2A2A2A] text-xs text-[#E8A03A]">
                Under ${maxPrice}
                <button
                  onClick={() => setMaxPrice(250)}
                  className="hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            <button
              onClick={clearAllFilters}
              className="text-xs text-[#FF7A7A] hover:underline ml-2 cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Clear All
            </button>
          </div>
        )}

        {/* Main Grid & Sidebar Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Desktop Filter Sidebar (3 cols) */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="bg-[#101010] border border-[#1E1E1E] rounded-2xl p-6 sticky top-24 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#1E1E1E]">
                <h3 className="font-semibold text-base text-[#F4F2EE] uppercase tracking-wider">
                  Filters
                </h3>
                {activeFilterCount > 0 && (
                  <button
                    onClick={clearAllFilters}
                    className="text-xs text-[#8A8794] hover:text-[#E8A03A] cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>

              {/* 1. Series Filter */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[#8A8794]">
                  Series
                </h4>
                <div className="space-y-2">
                  {seriesList.map((s) => {
                    const isChecked =
                      selectedSeries.includes(s.slug) || selectedSeries.includes(s.name);
                    return (
                      <label
                        key={s.id}
                        className="flex items-center justify-between text-xs text-[#F4F2EE] hover:text-[#E8A03A] cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSeries(s.slug)}
                            className="w-4 h-4 rounded border-[#2A2A34] bg-[#12121A] text-[#E8A03A] focus:ring-[#E8A03A]/20 accent-[#E8A03A] cursor-pointer"
                          />
                          <span>{s.name}</span>
                        </div>
                        {s.products_count !== undefined && (
                          <span className="text-[10px] font-mono text-[#5C5A66]">
                            ({s.products_count})
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* 2. Price Range Slider */}
              <div className="space-y-3 pt-4 border-t border-[#1E1E1E]">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-widest text-[#8A8794]">
                    Max Price
                  </span>
                  <span className="font-mono font-bold text-[#E8A03A]">${maxPrice}</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="250"
                  step="5"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  aria-label="Filter products by maximum price"
                  className="w-full accent-[#E8A03A] cursor-pointer"
                />
              </div>

              {/* 3. Availability Toggles */}
              <div className="space-y-2.5 pt-4 border-t border-[#1E1E1E]">
                <label className="flex items-center gap-2.5 text-xs text-[#F4F2EE] hover:text-[#E8A03A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="w-4 h-4 rounded border-[#2A2A34] bg-[#12121A] text-[#E8A03A] accent-[#E8A03A] cursor-pointer"
                  />
                  <span>In Stock Only</span>
                </label>
                <label className="flex items-center gap-2.5 text-xs text-[#F4F2EE] hover:text-[#E8A03A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onSaleOnly}
                    onChange={(e) => setOnSaleOnly(e.target.checked)}
                    className="w-4 h-4 rounded border-[#2A2A34] bg-[#12121A] text-[#E8A03A] accent-[#E8A03A] cursor-pointer"
                  />
                  <span>On Sale Only</span>
                </label>
              </div>
            </div>
          </aside>

          {/* Product Grid (9 cols) */}
          <main className="lg:col-span-9">
            <div className="flex items-center justify-between text-xs text-[#8A8794] mb-6">
              <span>Showing {filteredProducts.length} collectible figures</span>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <ProductCardSkeleton key={idx} />
                ))}
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="py-20 text-center bg-[#141414] border border-[#202020] rounded-2xl p-8 space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#1E1E1E] border border-[#2A2A2A] flex items-center justify-center mx-auto text-[#8A8794]">
                  <Search className="w-8 h-8 text-[#E8A03A]" />
                </div>
                <h3 className="font-display text-3xl text-[#F4F2EE] uppercase">NO FIGURES FOUND</h3>
                <p className="text-xs text-[#8A8794] max-w-sm mx-auto">
                  No items match the selected filter criteria. Try clearing some filters or browse all series.
                </p>
                <Button variant="primary" size="md" onClick={clearAllFilters}>
                  Clear All Filters
                </Button>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filter Bottom Sheet */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-[200] lg:hidden">
          <div
            onClick={() => setMobileFilterOpen(false)}
            className="absolute inset-0 bg-[#0E0E12]/80 backdrop-blur-sm"
          />
          <div className="absolute bottom-0 left-0 right-0 max-h-[80vh] bg-[#141414] border-t border-[#2A2A2A] rounded-t-3xl p-6 overflow-y-auto space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#2A2A2A]">
              <h3 className="font-display text-2xl text-[#F4F2EE] uppercase">FILTERS</h3>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="p-1.5 rounded-lg text-[#8A8794] hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Mobile Series */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-widest text-[#8A8794]">
                Series
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {seriesList.map((s) => {
                  const isChecked =
                    selectedSeries.includes(s.slug) || selectedSeries.includes(s.name);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleSeries(s.slug)}
                      className={`p-3 rounded-xl text-xs font-semibold text-left border transition-all ${
                        isChecked
                          ? 'bg-[#E8A03A] text-[#0E0E12] border-[#E8A03A]'
                          : 'bg-[#1A1A1A] border-[#2A2A2A] text-[#8A8794]'
                      }`}
                    >
                      {s.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile Max Price */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-widest text-[#8A8794]">
                  Max Price
                </span>
                <span className="font-mono font-bold text-[#E8A03A]">${maxPrice}</span>
              </div>
              <input
                type="range"
                min="50"
                max="250"
                step="5"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                aria-label="Filter products by maximum price"
                className="w-full accent-[#E8A03A]"
              />
            </div>

            {/* Mobile Availability */}
            <div className="space-y-2.5 pt-2">
              <label className="flex items-center gap-2.5 text-xs text-[#F4F2EE]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="w-4 h-4 rounded border-[#2A2A34] bg-[#12121A] text-[#E8A03A] accent-[#E8A03A]"
                />
                <span>In Stock Only</span>
              </label>
              <label className="flex items-center gap-2.5 text-xs text-[#F4F2EE]">
                <input
                  type="checkbox"
                  checked={onSaleOnly}
                  onChange={(e) => setOnSaleOnly(e.target.checked)}
                  className="w-4 h-4 rounded border-[#2A2A34] bg-[#12121A] text-[#E8A03A] accent-[#E8A03A]"
                />
                <span>On Sale Only</span>
              </label>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full"
              onClick={() => setMobileFilterOpen(false)}
            >
              Apply Filters ({filteredProducts.length} items)
            </Button>
          </div>
        </div>
      )}
    </AppLayout>
  );
};
