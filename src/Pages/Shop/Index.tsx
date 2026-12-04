import React, { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { AppLayout } from '@/Layouts/AppLayout'
import { ProductCard, ProductCardSkeleton } from '@/components/ProductCard'
import { Breadcrumb } from '@/components/Breadcrumb'
import { Pagination } from '@/components/Pagination'
import { Button } from '@/components/Button'
import { Product, Series, Category, User } from '@/types'
import { storefrontApi } from '@/services/api'
import { useMoney } from '@/lib/money'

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
  const money = useMoney();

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
    if (resetPage) next.delete('page');
    Object.entries(updates).forEach(([key, value]) => {
      if (!value) next.delete(key);
      else next.set(key, value);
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
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 bg-[#0A0A0A]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 pb-6 border-b border-[#262626]">
          <div>
            <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Shop' }]} />
            <h1 className="font-display text-4xl sm:text-5xl text-[#F4F2EE] uppercase tracking-wide mt-3">
              Shop catalog
            </h1>
            <p className="text-base text-[#A09FA8] mt-1 max-w-xl">
              Hand-painted 8K resin statues and limited production figures.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden px-4 py-2 rounded-[6px] bg-[#121212] border border-[#262626] text-sm font-medium text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
            >
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </button>

            <select
              value={sortBy}
              onChange={(e) => updateParams({ sort: e.target.value })}
              aria-label="Sort products by"
              className="bg-[#121212] text-[#F4F2EE] text-sm rounded-[6px] border border-[#262626] focus:border-[#E8A03A] px-3.5 py-2 cursor-pointer outline-none"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="rating">Top rated</option>
              <option value="price_asc">Price: Low to high</option>
              <option value="price_desc">Price: High to low</option>
            </select>
          </div>
        </div>

        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-sm text-[#A09FA8] mr-1">Active filters:</span>
            {searchQuery && (
              <button
                type="button"
                onClick={() => updateParams({ q: null })}
                className="px-3 py-1 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#E8A03A] cursor-pointer"
              >
                Search: {searchQuery} (Clear)
              </button>
            )}
            {selectedCategory && (
              <button
                type="button"
                onClick={() => updateParams({ category: null })}
                className="px-3 py-1 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#E8A03A] cursor-pointer"
              >
                {categoriesList.find((c) => c.slug === selectedCategory)?.name || selectedCategory} (Clear)
              </button>
            )}
            {selectedSeries.map((slug) => (
              <button
                type="button"
                key={slug}
                onClick={() => toggleSeries(slug)}
                className="px-3 py-1 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#E8A03A] cursor-pointer"
              >
                {seriesList.find((s) => s.slug === slug)?.name || slug} (Remove)
              </button>
            ))}
            {inStockOnly && (
              <button
                type="button"
                onClick={() => updateParams({ in_stock: null })}
                className="px-3 py-1 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#4CAF7D] cursor-pointer"
              >
                In stock (Remove)
              </button>
            )}
            {onSaleOnly && (
              <button
                type="button"
                onClick={() => updateParams({ on_sale: null })}
                className="px-3 py-1 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#E8A03A] cursor-pointer"
              >
                On sale (Remove)
              </button>
            )}
            {maxPrice < DEFAULT_MAX_PRICE && (
              <button
                type="button"
                onClick={() => updateParams({ max_price: null })}
                className="px-3 py-1 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#E8A03A] cursor-pointer"
              >
                Max {money.format(maxPrice)} (Reset)
              </button>
            )}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs text-[#E5605A] hover:underline ml-2 cursor-pointer"
            >
              Clear all
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <aside className="hidden lg:block lg:col-span-3">
            <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-5 sticky top-24 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-[#262626]">
                <h3 className="text-base font-semibold text-[#F4F2EE]">Filters</h3>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-sm text-[#A09FA8] hover:text-[#E8A03A] cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>

              {categoriesList.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-[#A09FA8]">Category</h4>
                  <select
                    value={selectedCategory}
                    onChange={(e) => updateParams({ category: e.target.value || null })}
                    className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3 py-2 text-sm text-[#F4F2EE]"
                  >
                    <option value="">All categories</option>
                    {categoriesList.map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-3">
                <h4 className="text-sm font-medium text-[#A09FA8]">Series</h4>
                <div className="space-y-2">
                  {seriesList.map((s) => {
                    const isChecked = selectedSeries.includes(s.slug);
                    return (
                      <label
                        key={s.id}
                        className="flex items-center justify-between text-sm text-[#F4F2EE] hover:text-[#E8A03A] cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSeries(s.slug)}
                            className="w-4 h-4 rounded border-[#262626] bg-[#181818] accent-[#E8A03A] cursor-pointer"
                          />
                          <span>{s.name}</span>
                        </div>
                        {s.products_count !== undefined && (
                          <span className="text-xs font-mono text-[#A09FA8]">
                            ({s.products_count})
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#262626]">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-[#A09FA8]">Max price</span>
                  <span className="font-mono font-semibold text-[#E8A03A]" title={money.rateTitle}>
                  {money.format(maxPrice)}
                </span>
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

              <div className="space-y-2.5 pt-4 border-t border-[#262626]">
                <label className="flex items-center gap-2.5 text-sm text-[#F4F2EE] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => updateParams({ in_stock: e.target.checked ? '1' : null })}
                    className="w-4 h-4 rounded border-[#262626] bg-[#181818] accent-[#E8A03A] cursor-pointer"
                  />
                  <span>In stock only</span>
                </label>
                <label className="flex items-center gap-2.5 text-sm text-[#F4F2EE] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onSaleOnly}
                    onChange={(e) => updateParams({ on_sale: e.target.checked ? '1' : null })}
                    className="w-4 h-4 rounded border-[#262626] bg-[#181818] accent-[#E8A03A] cursor-pointer"
                  />
                  <span>On sale only</span>
                </label>
              </div>
            </div>
          </aside>

          <main className="lg:col-span-9">
            <div className="flex items-center justify-between text-sm text-[#A09FA8] mb-6">
              <span>Showing {productsList.length} of {totalCount} items</span>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-6">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <ProductCardSkeleton key={idx} />
                ))}
              </div>
            ) : productsList.length > 0 ? (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-6">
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
              <div className="py-16 text-center bg-[#121212] border border-[#262626] rounded-[10px] p-8 space-y-4">
                <h3 className="font-display text-3xl text-[#F4F2EE] uppercase">No figures found</h3>
                <p className="text-base text-[#A09FA8] max-w-sm mx-auto">
                  No catalog entries match the selected filters.
                </p>
                <Button variant="primary" size="md" onClick={clearAllFilters}>
                  Clear filters
                </Button>
              </div>
            )}
          </main>
        </div>
      </div>

      {mobileFilterOpen && (
        <div className="fixed inset-0 z-[200] lg:hidden">
          <div onClick={() => setMobileFilterOpen(false)} className="absolute inset-0 bg-black/80" />
          <div className="absolute bottom-0 left-0 right-0 max-h-[80vh] bg-[#121212] border-t border-[#262626] rounded-t-[10px] p-6 overflow-y-auto space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#262626]">
              <h3 className="font-display text-2xl text-[#F4F2EE] uppercase">Filters</h3>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="px-3 py-1 rounded-[6px] border border-[#262626] text-sm text-[#A09FA8] cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-medium text-[#A09FA8]">Series</h4>
              <div className="grid grid-cols-2 gap-2">
                {seriesList.map((s) => {
                  const isChecked = selectedSeries.includes(s.slug);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleSeries(s.slug)}
                      className={`p-3 rounded-[6px] text-sm text-left border cursor-pointer ${
                        isChecked
                          ? 'bg-[#E8A03A] text-[#0A0A0A] border-[#E8A03A] font-semibold'
                          : 'bg-[#181818] border-[#262626] text-[#A09FA8]'
                      }`}
                    >
                      {s.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[#A09FA8]">Max price</span>
                <span className="font-mono font-semibold text-[#E8A03A]" title={money.rateTitle}>
                  {money.format(maxPrice)}
                </span>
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
              <label className="flex items-center gap-2.5 text-sm text-[#F4F2EE]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => updateParams({ in_stock: e.target.checked ? '1' : null })}
                  className="w-4 h-4 accent-[#E8A03A]"
                />
                <span>In stock only</span>
              </label>
              <label className="flex items-center gap-2.5 text-sm text-[#F4F2EE]">
                <input
                  type="checkbox"
                  checked={onSaleOnly}
                  onChange={(e) => updateParams({ on_sale: e.target.checked ? '1' : null })}
                  className="w-4 h-4 accent-[#E8A03A]"
                />
                <span>On sale only</span>
              </label>
            </div>

            <Button variant="primary" size="lg" className="w-full" onClick={() => setMobileFilterOpen(false)}>
              Show results ({totalCount})
            </Button>
          </div>
        </div>
      )}
    </AppLayout>
  );
};
