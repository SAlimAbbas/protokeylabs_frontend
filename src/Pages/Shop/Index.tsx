import React, { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { AppLayout } from '@/Layouts/AppLayout'
import { ProductCard, ProductCardSkeleton } from '@/Components/ProductCard'
import { Breadcrumb } from '@/Components/Breadcrumb'
import { Pagination } from '@/Components/Pagination'
import { Button } from '@/Components/Button'
import { SlidersHorizontal, X, Search, RotateCcw } from 'lucide-react'
import { Product, Series, Category, User } from '@/types'
import { storefrontApi } from '@/services/api'

export interface ShopIndexProps {
  products?: Product[];
  series?: Series[];
  user?: User | null;
}

const DEFAULT_MAX_PRICE = 250;

export const ShopIndex: React.FC<ShopIndexProps> = ({
  products: initialProducts = [],
  series: initialSeries = [],
  user,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const selectedSeries = useMemo(() => {
    const raw = searchParams.get('series') || '';
    return raw ? raw.split(',').map((s) => s.trim()).filter(Boolean) : [];
  }, [searchParams]);

  const selectedCategory = searchParams.get('category') || '';
  const searchQuery = searchParams.get('q') || '';
  const maxPriceParam = Number(searchParams.get('max_price') || DEFAULT_MAX_PRICE);
  const maxPrice = Number.isFinite(maxPriceParam) && maxPriceParam > 0 ? maxPriceParam : DEFAULT_MAX_PRICE;
  const inStockOnly = searchParams.get('in_stock') === '1';
  const onSaleOnly = searchParams.get('on_sale') === '1';
  const sortBy = searchParams.get('sort') || 'featured';
  const currentPage = Math.max(1, Number(searchParams.get('page') || 1) || 1);

  const updateParams = (updates: Record<string, string | null>, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    if (resetPage) {
      next.delete('page');
    }
    Object.entries(updates).forEach(([key, value]) => {
      if (!value) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    });
    setSearchParams(next);
  };

  const queryParams = useMemo(() => {
    const params: Record<string, string | number> = {
      page: currentPage,
      per_page: 12,
      sort: sortBy,
    };
    if (searchQuery) params.q = searchQuery;
    if (selectedSeries.length > 0) params.series = selectedSeries.join(',');
    if (selectedCategory) params.category = selectedCategory;
    if (maxPrice < DEFAULT_MAX_PRICE) params.max_price = maxPrice;
    if (inStockOnly) params.in_stock = 1;
    if (onSaleOnly) params.on_sale = 1;
    return params;
  }, [currentPage, sortBy, searchQuery, selectedSeries, selectedCategory, maxPrice, inStockOnly, onSaleOnly]);

  const { data, isLoading } = useQuery({
    queryKey: ['products', queryParams],
    queryFn: () => storefrontApi.getProducts(queryParams),
    placeholderData: keepPreviousData,
  });

  const productsList: Product[] = data?.products?.data || (Array.isArray(data?.products) ? data.products : initialProducts);
  const seriesList: Series[] = data?.series || initialSeries;
  const categoriesList: Category[] = data?.categories || [];
  const totalPages: number = data?.products?.last_page || 1;
  const totalCount: number = data?.products?.total ?? productsList.length;

  const toggleSeries = (slug: string) => {
    const next = selectedSeries.includes(slug)
      ? selectedSeries.filter((s) => s !== slug)
      : [...selectedSeries, slug];
    updateParams({ series: next.length > 0 ? next.join(',') : null });
  };

  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const activeFilterCount =
    selectedSeries.length +
    (selectedCategory ? 1 : 0) +
    (searchQuery ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (onSaleOnly ? 1 : 0) +
    (maxPrice < DEFAULT_MAX_PRICE ? 1 : 0);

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

            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => updateParams({ sort: e.target.value })}
                aria-label="Sort products by"
                className="bg-[#141414] text-[#F4F2EE] text-xs font-mono rounded-xl border border-[#2A2A2A] focus:border-[#E8A03A] px-4 py-2.5 pr-8 appearance-none cursor-pointer outline-none shadow-sm"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest Arrivals</option>
                <option value="rating">Top Rated</option>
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
            {searchQuery && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A1A1A] border border-[#2A2A2A] text-xs text-[#E8A03A]">
                Search: &ldquo;{searchQuery}&rdquo;
                <button
                  onClick={() => updateParams({ q: null })}
                  className="hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {selectedCategory && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A1A1A] border border-[#2A2A2A] text-xs text-[#E8A03A]">
                {categoriesList.find((c) => c.slug === selectedCategory)?.name || selectedCategory}
                <button
                  onClick={() => updateParams({ category: null })}
                  className="hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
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
                  onClick={() => updateParams({ in_stock: null })}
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
                  onClick={() => updateParams({ on_sale: null })}
                  className="hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {maxPrice < DEFAULT_MAX_PRICE && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A1A1A] border border-[#2A2A2A] text-xs text-[#E8A03A]">
                Under ${maxPrice}
                <button
                  onClick={() => updateParams({ max_price: null })}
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

              {categoriesList.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold uppercase tracking-widest text-[#8A8794]">
                    Category
                  </h4>
                  <select
                    value={selectedCategory}
                    onChange={(e) => updateParams({ category: e.target.value || null })}
                    className="w-full bg-[#141414] border border-[#262626] rounded-lg px-3 py-2 text-xs text-[#F4F2EE]"
                  >
                    <option value="">All Categories</option>
                    {categoriesList.map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[#8A8794]">
                  Series
                </h4>
                <div className="space-y-2">
                  {seriesList.map((s) => {
                    const isChecked = selectedSeries.includes(s.slug);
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
                  max={String(DEFAULT_MAX_PRICE)}
                  step="5"
                  value={maxPrice}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    updateParams({ max_price: val < DEFAULT_MAX_PRICE ? String(val) : null });
                  }}
                  aria-label="Filter products by maximum price"
                  className="w-full accent-[#E8A03A] cursor-pointer"
                />
              </div>

              <div className="space-y-2.5 pt-4 border-t border-[#1E1E1E]">
                <label className="flex items-center gap-2.5 text-xs text-[#F4F2EE] hover:text-[#E8A03A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => updateParams({ in_stock: e.target.checked ? '1' : null })}
                    className="w-4 h-4 rounded border-[#2A2A34] bg-[#12121A] text-[#E8A03A] accent-[#E8A03A] cursor-pointer"
                  />
                  <span>In Stock Only</span>
                </label>
                <label className="flex items-center gap-2.5 text-xs text-[#F4F2EE] hover:text-[#E8A03A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onSaleOnly}
                    onChange={(e) => updateParams({ on_sale: e.target.checked ? '1' : null })}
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
              <span>Showing {productsList.length} of {totalCount} collectible figures</span>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <ProductCardSkeleton key={idx} />
                ))}
              </div>
            ) : productsList.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {productsList.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={(page) => updateParams({ page: page > 1 ? String(page) : null }, false)}
                />
              </>
            ) : (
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

            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-widest text-[#8A8794]">
                Series
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {seriesList.map((s) => {
                  const isChecked = selectedSeries.includes(s.slug);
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
                max={String(DEFAULT_MAX_PRICE)}
                step="5"
                value={maxPrice}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  updateParams({ max_price: val < DEFAULT_MAX_PRICE ? String(val) : null });
                }}
                aria-label="Filter products by maximum price"
                className="w-full accent-[#E8A03A]"
              />
            </div>

            <div className="space-y-2.5 pt-2">
              <label className="flex items-center gap-2.5 text-xs text-[#F4F2EE]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => updateParams({ in_stock: e.target.checked ? '1' : null })}
                  className="w-4 h-4 rounded border-[#2A2A34] bg-[#12121A] text-[#E8A03A] accent-[#E8A03A]"
                />
                <span>In Stock Only</span>
              </label>
              <label className="flex items-center gap-2.5 text-xs text-[#F4F2EE]">
                <input
                  type="checkbox"
                  checked={onSaleOnly}
                  onChange={(e) => updateParams({ on_sale: e.target.checked ? '1' : null })}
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
              Show Results ({totalCount})
            </Button>
          </div>
        </div>
      )}
    </AppLayout>
  );
};
