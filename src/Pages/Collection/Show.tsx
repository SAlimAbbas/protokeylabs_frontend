import React, { useState, useMemo } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { AppLayout } from "@/Layouts/AppLayout";
import { ProductCard, ProductCardSkeleton } from "@/components/ProductCard";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Pagination } from "@/components/Pagination";
import { Button } from "@/components/Button";
import { CloseIcon } from "@/components/icons";
import { RichHtml } from "@/components/RichHtml";
import { Category, Product, Series, User } from "@/types";
import { storefrontApi } from "@/services/api";
import { NotFound } from "@/Pages/Errors/404";

const DEFAULT_MAX_PRICE = 250;

export const CollectionShow: React.FC<{ user?: User | null }> = ({ user }) => {
  const { slug = "" } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const selectedSeries = useMemo(() => {
    const raw = searchParams.get("series") || "";
    return raw
      ? raw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
  }, [searchParams]);

  const selectedCategory = searchParams.get("category") || "";
  const searchQuery = searchParams.get("q") || "";
  const maxPriceParam = Number(
    searchParams.get("max_price") || DEFAULT_MAX_PRICE,
  );
  const maxPrice =
    Number.isFinite(maxPriceParam) && maxPriceParam > 0
      ? maxPriceParam
      : DEFAULT_MAX_PRICE;
  const inStockOnly = searchParams.get("in_stock") === "1";
  const onSaleOnly = searchParams.get("on_sale") === "1";
  const sortBy = searchParams.get("sort") || "featured";
  const currentPage = Math.max(1, Number(searchParams.get("page") || 1) || 1);

  const updateParams = (
    updates: Record<string, string | null>,
    resetPage = true,
  ) => {
    const next = new URLSearchParams(searchParams);
    if (resetPage) next.delete("page");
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
    if (selectedSeries.length > 0) params.series = selectedSeries.join(",");
    if (selectedCategory) params.category = selectedCategory;
    if (maxPrice < DEFAULT_MAX_PRICE) params.max_price = maxPrice;
    if (inStockOnly) params.in_stock = 1;
    if (onSaleOnly) params.on_sale = 1;
    return params;
  }, [
    currentPage,
    sortBy,
    searchQuery,
    selectedSeries,
    selectedCategory,
    maxPrice,
    inStockOnly,
    onSaleOnly,
  ]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["collection", slug, queryParams],
    queryFn: () => storefrontApi.getCollection(slug, queryParams),
    enabled: Boolean(slug),
    placeholderData: keepPreviousData,
  });

  if (isError) {
    return <NotFound />;
  }

  const collection = data?.collection;
  const productsList: Product[] = data?.products?.data || [];
  const seriesList: Series[] = data?.series || [];
  const categoriesList: Category[] = data?.categories || [];
  const totalPages: number = data?.products?.last_page || 1;
  const totalCount: number = data?.products?.total ?? productsList.length;

  const toggleSeries = (sSlug: string) => {
    const next = selectedSeries.includes(sSlug)
      ? selectedSeries.filter((s) => s !== sSlug)
      : [...selectedSeries, sSlug];
    updateParams({ series: next.length > 0 ? next.join(",") : null });
  };

  const clearAllFilters = () => setSearchParams(new URLSearchParams());

  const activeFilterCount =
    selectedSeries.length +
    (selectedCategory ? 1 : 0) +
    (searchQuery ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (onSaleOnly ? 1 : 0) +
    (maxPrice < DEFAULT_MAX_PRICE ? 1 : 0);

  return (
    <AppLayout
      user={user}
      products={productsList}
      currentPath={`/collections/${slug}`}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 bg-[#0A0A0A]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 pb-6 border-b border-[#262626]">
          <div>
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                { label: "Collections", href: "/shop" },
                { label: collection?.name || "Collection" },
              ]}
            />
            <h1 className="font-display text-4xl sm:text-5xl text-[#F4F2EE] uppercase tracking-wide mt-3">
              {collection?.name || "Collection"}
            </h1>
            {collection?.description && (
              <RichHtml
                html={collection.description}
                className="text-base text-[#A09FA8] mt-1 max-w-2xl"
              />
            )}
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden px-4 py-2 min-h-[44px] rounded-[6px] bg-[#121212] border border-[#262626] text-sm font-medium text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
            >
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
            </button>

            <select
              value={sortBy}
              onChange={(e) => updateParams({ sort: e.target.value })}
              aria-label="Sort products by"
              className="bg-[#121212] text-[#F4F2EE] text-sm min-h-[44px] rounded-[6px]  focus:border-[#E8A03A] px-3.5 py-2 cursor-pointer outline-none"
            >
              <option value="featured">Collection order</option>
              <option value="newest">Newest</option>
              <option value="rating">Top rated</option>
              <option value="price_asc">Price: Low to high</option>
              <option value="price_desc">Price: High to low</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="hidden lg:block lg:col-span-3 bg-[#121212] border border-[#262626] rounded-[10px] p-5 space-y-6 sticky top-24">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#F4F2EE]">
                Filters
              </h2>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs text-[#E8A03A] hover:underline cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>

            {seriesList.length > 0 && (
              <div className="space-y-2 border-t border-[#262626] pt-4">
                <h3 className="text-sm font-medium text-[#F4F2EE]">Series</h3>
                <div className="space-y-1.5">
                  {seriesList.map((s) => (
                    <label
                      key={s.id}
                      className="flex items-center gap-2 text-sm text-[#A09FA8] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedSeries.includes(s.slug)}
                        onChange={() => toggleSeries(s.slug)}
                        className="accent-[#E8A03A]"
                      />
                      <span className="truncate">{s.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {categoriesList.length > 0 && (
              <div className="space-y-2 border-t border-[#262626] pt-4">
                <h3 className="text-sm font-medium text-[#F4F2EE]">Category</h3>
                <select
                  value={selectedCategory}
                  onChange={(e) =>
                    updateParams({ category: e.target.value || null })
                  }
                  className="w-full bg-[#181818] border border-[#262626] rounded-[6px] px-3 py-2 text-sm text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                >
                  <option value="">All categories</option>
                  {categoriesList.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-2 border-t border-[#262626] pt-4">
              <label className="flex items-center gap-2 text-sm text-[#A09FA8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) =>
                    updateParams({ in_stock: e.target.checked ? "1" : null })
                  }
                  className="accent-[#E8A03A]"
                />
                <span>In stock only</span>
              </label>
              <label className="flex items-center gap-2 text-sm text-[#A09FA8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={onSaleOnly}
                  onChange={(e) =>
                    updateParams({ on_sale: e.target.checked ? "1" : null })
                  }
                  className="accent-[#E8A03A]"
                />
                <span>On sale only</span>
              </label>
            </div>
          </aside>

          <div className="lg:col-span-9 space-y-6">
            <div className="text-sm text-[#A09FA8] font-mono">
              Showing {productsList.length} of {totalCount} figures
            </div>

            {isLoading && productsList.length === 0 ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : productsList.length > 0 ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
                {productsList.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-12 text-center space-y-4">
                <h2 className="font-display text-3xl text-[#F4F2EE] uppercase">
                  No figures found
                </h2>
                <p className="text-base text-[#A09FA8]">
                  Try clearing your filters or browsing all studio items.
                </p>
                {activeFilterCount > 0 && (
                  <Button variant="primary" size="md" onClick={clearAllFilters}>
                    Clear filters
                  </Button>
                )}
              </div>
            )}

            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(nextPage) =>
                  updateParams(
                    { page: nextPage > 1 ? String(nextPage) : null },
                    false,
                  )
                }
              />
            )}
          </div>
        </div>

        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 flex justify-end lg:hidden">
            <div className="w-80 max-w-full bg-[#121212] border-l border-[#262626] p-6 space-y-6 overflow-y-auto">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">
                  Filters
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Close filters"
                  className="w-11 h-11 inline-flex items-center justify-center rounded-[6px] bg-[#181818] border border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
                >
                  <CloseIcon size={18} />
                </button>
              </div>

              {seriesList.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-[#F4F2EE]">Series</h3>
                  {seriesList.map((s) => (
                    <label
                      key={s.id}
                      className="flex items-center gap-2 text-sm text-[#A09FA8] cursor-pointer py-1"
                    >
                      <input
                        type="checkbox"
                        checked={selectedSeries.includes(s.slug)}
                        onChange={() => toggleSeries(s.slug)}
                        className="accent-[#E8A03A]"
                      />
                      <span>{s.name}</span>
                    </label>
                  ))}
                </div>
              )}

              <div className="space-y-2 border-t border-[#262626] pt-4">
                <label className="flex items-center gap-2 text-sm text-[#A09FA8] cursor-pointer py-1">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) =>
                      updateParams({ in_stock: e.target.checked ? "1" : null })
                    }
                    className="accent-[#E8A03A]"
                  />
                  <span>In stock only</span>
                </label>
                <label className="flex items-center gap-2 text-sm text-[#A09FA8] cursor-pointer py-1">
                  <input
                    type="checkbox"
                    checked={onSaleOnly}
                    onChange={(e) =>
                      updateParams({ on_sale: e.target.checked ? "1" : null })
                    }
                    className="accent-[#E8A03A]"
                  />
                  <span>On sale only</span>
                </label>
              </div>

              <Button
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => setMobileFilterOpen(false)}
              >
                Apply filters
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};
