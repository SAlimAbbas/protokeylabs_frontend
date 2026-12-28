import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { AppLayout } from "@/Layouts/AppLayout";
import { ProductCard, ProductCardSkeleton } from "@/components/ProductCard";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Pagination } from "@/components/Pagination";
import { Button } from "@/components/Button";
import { CloseIcon, SearchIcon } from "@/components/icons";
import {
  Brand,
  Category,
  FacetAttributeGroup,
  Product,
  Series,
  User,
} from "@/types";
import { storefrontApi } from "@/services/api";
import { useMoney } from "@/lib/money";

export interface ShopIndexProps {
  products?: Product[];
  series?: Series[];
  user?: User | null;
}

const ATTR_PARAM_PREFIX = "attr_";

export const ShopIndex: React.FC<ShopIndexProps> = ({
  products: initialProducts = [],
  series: initialSeries = [],
  user,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const money = useMoney();

  const urlQuery = searchParams.get("q") || "";
  const [searchDraft, setSearchDraft] = useState(urlQuery);

  useEffect(() => {
    setSearchDraft(urlQuery);
  }, [urlQuery]);

  // Debounce live catalog search input into URL params
  useEffect(() => {
    const trimmed = searchDraft.trim();
    if (trimmed === urlQuery) return;
    const timer = window.setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      next.delete("page");
      if (trimmed) next.set("q", trimmed);
      else next.delete("q");
      setSearchParams(next);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchDraft, urlQuery, searchParams, setSearchParams]);

  const selectedSeries = useMemo(() => {
    const raw = searchParams.get("series") || "";
    return raw
      ? raw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
  }, [searchParams]);

  const selectedBrands = useMemo(() => {
    const raw = searchParams.get("brands") || "";
    return raw
      ? raw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
  }, [searchParams]);

  const selectedAttributes = useMemo(() => {
    const map: Record<string, string[]> = {};
    searchParams.forEach((value, key) => {
      if (!key.startsWith(ATTR_PARAM_PREFIX) || !value.trim()) return;
      const attrSlug = key.slice(ATTR_PARAM_PREFIX.length).trim();
      if (!attrSlug) return;
      const vals = value
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
      if (vals.length > 0) {
        map[attrSlug] = vals;
      }
    });
    return map;
  }, [searchParams]);

  const selectedCategory = searchParams.get("category") || "";
  const priceMinParam = searchParams.get("price_min");
  const priceMaxParam =
    searchParams.get("price_max") || searchParams.get("max_price");
  const priceMin =
    priceMinParam !== null && Number.isFinite(Number(priceMinParam))
      ? Number(priceMinParam)
      : null;
  const priceMax =
    priceMaxParam !== null && Number.isFinite(Number(priceMaxParam))
      ? Number(priceMaxParam)
      : null;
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

  const handleCategoryChange = (slug: string) => {
    const next = new URLSearchParams(searchParams);
    next.delete("page");
    // Reset stale EAV attributes when switching categories cleanly
    Array.from(next.keys()).forEach((k) => {
      if (k.startsWith(ATTR_PARAM_PREFIX)) next.delete(k);
    });
    next.delete("brands");
    next.delete("price_min");
    next.delete("price_max");
    next.delete("max_price");
    if (slug) next.set("category", slug);
    else next.delete("category");
    setSearchParams(next);
  };

  const queryParams = useMemo(() => {
    const params: Record<string, unknown> = {
      page: currentPage,
      per_page: 12,
      sort: sortBy,
    };
    if (urlQuery) params.q = urlQuery;
    if (selectedSeries.length > 0) params.series = selectedSeries.join(",");
    if (selectedBrands.length > 0) params.brands = selectedBrands.join(",");
    if (selectedCategory) params.category = selectedCategory;
    if (priceMin !== null) params.price_min = priceMin;
    if (priceMax !== null) params.price_max = priceMax;
    if (inStockOnly) params.in_stock = 1;
    if (onSaleOnly) params.on_sale = 1;
    Object.entries(selectedAttributes).forEach(([attrSlug, vals]) => {
      params[`attributes[${attrSlug}]`] = vals;
    });
    return params;
  }, [
    currentPage,
    sortBy,
    urlQuery,
    selectedSeries,
    selectedBrands,
    selectedCategory,
    priceMin,
    priceMax,
    inStockOnly,
    onSaleOnly,
    selectedAttributes,
  ]);

  const { data, isLoading } = useQuery({
    queryKey: ["products", queryParams],
    queryFn: () => storefrontApi.getProducts(queryParams),
    placeholderData: keepPreviousData,
  });

  const productsList: Product[] =
    data?.products?.data ||
    (Array.isArray(data?.products) ? data.products : initialProducts);
  const seriesList: Series[] = data?.series || initialSeries;
  const categoriesList: Category[] = data?.categories || [];
  const dynamicFilters: FacetAttributeGroup[] = data?.filters || [];
  const dynamicBrands: Brand[] = data?.brands || [];
  const apiMinPrice: number = Number(data?.min_price ?? 0);
  const apiMaxPrice: number = Math.max(
    apiMinPrice,
    Number(data?.max_price ?? 250) || 250,
  );
  const apiMinPriceInr: number | null =
    data?.min_price_inr != null ? Number(data.min_price_inr) : null;
  const apiMaxPriceInr: number | null =
    data?.max_price_inr != null ? Number(data.max_price_inr) : null;

  const totalPages: number = data?.products?.last_page || 1;
  const totalCount: number = data?.products?.total ?? productsList.length;

  const toggleSeries = (slug: string) => {
    const next = selectedSeries.includes(slug)
      ? selectedSeries.filter((s) => s !== slug)
      : [...selectedSeries, slug];
    updateParams({ series: next.length > 0 ? next.join(",") : null });
  };

  const toggleBrand = (slug: string) => {
    const next = selectedBrands.includes(slug)
      ? selectedBrands.filter((s) => s !== slug)
      : [...selectedBrands, slug];
    updateParams({ brands: next.length > 0 ? next.join(",") : null });
  };

  const toggleAttributeValue = (attrSlug: string, valSlug: string) => {
    const current = selectedAttributes[attrSlug] || [];
    const next = current.includes(valSlug)
      ? current.filter((v) => v !== valSlug)
      : [...current, valSlug];
    updateParams({
      [`${ATTR_PARAM_PREFIX}${attrSlug}`]:
        next.length > 0 ? next.join(",") : null,
    });
  };

  const clearAllFilters = () => {
    setSearchDraft("");
    setSearchParams(new URLSearchParams());
  };

  const activeAttrCount = Object.values(selectedAttributes).reduce(
    (acc, list) => acc + list.length,
    0,
  );
  const activeFilterCount =
    selectedSeries.length +
    selectedBrands.length +
    activeAttrCount +
    (selectedCategory ? 1 : 0) +
    (urlQuery ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (onSaleOnly ? 1 : 0) +
    (priceMin !== null ? 1 : 0) +
    (priceMax !== null ? 1 : 0);

  const effectiveMaxSlider =
    priceMax !== null ? Math.min(apiMaxPrice, priceMax) : apiMaxPrice;

  return (
    <AppLayout user={user} products={productsList} currentPath="/shop">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 bg-[#0A0A0A]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6 pb-6 border-b border-[#262626]">
          <div>
            <Breadcrumb
              items={[{ label: "Home", href: "/" }, { label: "Shop" }]}
            />
            <h1 className="font-display text-4xl sm:text-5xl text-[#F4F2EE] uppercase tracking-wide mt-3">
              Shop catalog
            </h1>
            <p className="text-base text-[#A09FA8] mt-1 max-w-xl">
              Explore collectibles, apparel, and creator hardware with
              category-aware attribute filtering.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 self-start md:self-auto w-full md:w-auto">
            <div className="relative flex-1 min-w-[200px] sm:w-64">
              <SearchIcon
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#A09FA8]"
              />
              <input
                type="search"
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
                placeholder="Search title, brand, spec..."
                aria-label="Search catalog dynamically"
                className="w-full bg-[#121212] border border-[#262626] text-[#F4F2EE] text-sm rounded-[6px] pl-9 pr-3 py-2 outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden px-3.5 py-2 rounded-[6px] bg-[#121212] border border-[#262626] text-sm font-medium text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
            >
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
            </button>

            <select
              value={sortBy}
              onChange={(e) => updateParams({ sort: e.target.value })}
              aria-label="Sort products by"
              className="bg-[#121212] text-[#F4F2EE] text-sm rounded-[6px] px-3 py-2 cursor-pointer outline-none"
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
            {urlQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchDraft("");
                  updateParams({ q: null });
                }}
                className="inline-flex items-center gap-2 whitespace-nowrap px-3 py-1 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#E8A03A] cursor-pointer"
              >
                <span>Search: {urlQuery}</span>
                <CloseIcon className="w-3 h-3 shrink-0" />
              </button>
            )}
            {selectedCategory && (
              <button
                type="button"
                onClick={() => handleCategoryChange("")}
                className="inline-flex items-center gap-2 whitespace-nowrap px-3 py-1 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#E8A03A] cursor-pointer"
              >
                {categoriesList.find((c) => c.slug === selectedCategory)
                  ?.name || selectedCategory}{" "}
                <CloseIcon className="w-3 h-3 shrink-0" />
              </button>
            )}
            {selectedBrands.map((slug) => (
              <button
                type="button"
                key={slug}
                onClick={() => toggleBrand(slug)}
                className="inline-flex items-center gap-2 whitespace-nowrap px-3 py-1 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#E8A03A] cursor-pointer"
              >
                <span>
                  Brand:{" "}
                  {dynamicBrands.find((b) => b.slug === slug)?.name || slug}
                </span>
                <CloseIcon className="w-3 h-3 shrink-0" />
              </button>
            ))}
            {Object.entries(selectedAttributes).flatMap(([attrSlug, vals]) => {
              const group = dynamicFilters.find((g) => g.slug === attrSlug);
              return vals.map((valSlug) => (
                <button
                  type="button"
                  key={`${attrSlug}-${valSlug}`}
                  onClick={() => toggleAttributeValue(attrSlug, valSlug)}
                  className="inline-flex items-center gap-2 whitespace-nowrap px-3 py-1 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#E8A03A] cursor-pointer"
                >
                  <span>
                    {group?.name || attrSlug}:{" "}
                    {group?.values.find((v) => v.slug === valSlug)?.value ||
                      valSlug}
                  </span>
                  <CloseIcon className="w-3 h-3 shrink-0" />
                </button>
              ));
            })}
            {selectedSeries.map((slug) => (
              <button
                type="button"
                key={slug}
                onClick={() => toggleSeries(slug)}
                className="inline-flex items-center gap-2 whitespace-nowrap px-3 py-1 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#E8A03A] cursor-pointer"
              >
                <span>
                  {seriesList.find((s) => s.slug === slug)?.name || slug}
                </span>
                <CloseIcon className="w-3 h-3 shrink-0" />
              </button>
            ))}
            {inStockOnly && (
              <button
                type="button"
                onClick={() => updateParams({ in_stock: null })}
                className="inline-flex items-center gap-2 whitespace-nowrap px-3 py-1 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#4CAF7D] cursor-pointer"
              >
                In stock <CloseIcon className="w-3 h-3 shrink-0" />
              </button>
            )}
            {onSaleOnly && (
              <button
                type="button"
                onClick={() => updateParams({ on_sale: null })}
                className="inline-flex items-center gap-2 whitespace-nowrap px-3 py-1 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#E8A03A] cursor-pointer"
              >
                On sale <CloseIcon className="w-3 h-3 shrink-0" />
              </button>
            )}
            {(priceMin !== null || priceMax !== null) && (
              <button
                type="button"
                onClick={() =>
                  updateParams({
                    price_min: null,
                    price_max: null,
                    max_price: null,
                  })
                }
                className="inline-flex items-center gap-2 whitespace-nowrap px-3 py-1 rounded-[6px] bg-[#121212] border border-[#262626] text-xs text-[#E8A03A] cursor-pointer"
              >
                <span>
                  Price{" "}
                  {priceMin !== null
                    ? money.format(priceMin)
                    : money.format(apiMinPrice, apiMinPriceInr)}
                  –
                  {priceMax !== null
                    ? money.format(priceMax)
                    : money.format(apiMaxPrice, apiMaxPriceInr)}
                </span>
                <CloseIcon className="w-3 h-3 shrink-0" />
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
            <div className="bg-[#121212]  p-5 sticky top-24 space-y-6 max-h-[82vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-[#262626]">
                <h3 className="text-base font-semibold text-[#F4F2EE]">
                  Filters
                </h3>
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
                  <h4 className="text-sm font-medium text-[#A09FA8]">
                    Category
                  </h4>
                  <select
                    aria-label="Filter products by category"
                    value={selectedCategory}
                    onChange={(e) => handleCategoryChange(e.target.value)}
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

              {/* Dynamic EAV Attribute Facets (change per category/search) */}
              {dynamicFilters.map((attrGroup) => {
                const selectedVals = selectedAttributes[attrGroup.slug] || [];
                return (
                  <div
                    key={attrGroup.slug}
                    className="space-y-3 pt-4 border-t border-[#262626]"
                  >
                    <h4 className="text-sm font-medium text-[#A09FA8]">
                      {attrGroup.name}
                    </h4>
                    <div className="space-y-2">
                      {attrGroup.values.map((val) => {
                        const isChecked = selectedVals.includes(val.slug);
                        return (
                          <label
                            key={val.id}
                            className="flex items-center justify-between text-sm text-[#F4F2EE] hover:text-[#E8A03A] cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() =>
                                  toggleAttributeValue(attrGroup.slug, val.slug)
                                }
                                className="w-4 h-4 rounded border-[#262626] bg-[#181818] accent-[#E8A03A] cursor-pointer"
                              />
                              <span>{val.value}</span>
                            </div>
                            <span className="text-xs font-mono text-[#A09FA8]">
                              ({val.count})
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Dynamic Brands Facet */}
              {dynamicBrands.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-[#262626]">
                  <h4 className="text-sm font-medium text-[#A09FA8]">Brands</h4>
                  <div className="space-y-2">
                    {dynamicBrands.map((brand) => {
                      const isChecked = selectedBrands.includes(brand.slug);
                      return (
                        <label
                          key={brand.id}
                          className="flex items-center justify-between text-sm text-[#F4F2EE] hover:text-[#E8A03A] cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleBrand(brand.slug)}
                              className="w-4 h-4 rounded border-[#262626] bg-[#181818] accent-[#E8A03A] cursor-pointer"
                            />
                            <span>{brand.name}</span>
                          </div>
                          {brand.count !== undefined && (
                            <span className="text-xs font-mono text-[#A09FA8]">
                              ({brand.count})
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Existing Series Facet */}
              {seriesList.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-[#262626]">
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
              )}

              {/* Dynamic Price Range */}
              {apiMaxPrice > apiMinPrice && (
                <div className="space-y-3 pt-4 border-t border-[#262626]">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[#A09FA8]">
                      Max price
                    </span>
                    <span
                      className="font-mono font-semibold text-[#E8A03A]"
                      title={money.rateTitle}
                    >
                      {priceMax !== null && priceMax < apiMaxPrice
                        ? money.format(effectiveMaxSlider)
                        : money.format(apiMaxPrice, apiMaxPriceInr)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={String(apiMinPrice)}
                    max={String(apiMaxPrice)}
                    step="5"
                    value={effectiveMaxSlider}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      updateParams({
                        price_max: val < apiMaxPrice ? String(val) : null,
                        max_price: null,
                      });
                    }}
                    aria-label="Filter products by maximum price"
                    className="w-full accent-[#E8A03A] cursor-pointer"
                  />
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#A09FA8]">
                    <span>{money.format(apiMinPrice, apiMinPriceInr)}</span>
                    <span>{money.format(apiMaxPrice, apiMaxPriceInr)}</span>
                  </div>
                </div>
              )}

              <div className="space-y-2.5 pt-4 border-t border-[#262626]">
                <label className="flex items-center gap-2.5 text-sm text-[#F4F2EE] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) =>
                      updateParams({ in_stock: e.target.checked ? "1" : null })
                    }
                    className="w-4 h-4 rounded border-[#262626] bg-[#181818] accent-[#E8A03A] cursor-pointer"
                  />
                  <span>In stock only</span>
                </label>
                <label className="flex items-center gap-2.5 text-sm text-[#F4F2EE] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onSaleOnly}
                    onChange={(e) =>
                      updateParams({ on_sale: e.target.checked ? "1" : null })
                    }
                    className="w-4 h-4 rounded border-[#262626] bg-[#181818] accent-[#E8A03A] cursor-pointer"
                  />
                  <span>On sale only</span>
                </label>
              </div>
            </div>
          </aside>

          <main className="lg:col-span-9">
            <div className="flex items-center justify-between text-sm text-[#A09FA8] mb-6">
              <span>
                Showing {productsList.length} of {totalCount} items
              </span>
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
                  onPageChange={(page) =>
                    updateParams(
                      { page: page > 1 ? String(page) : null },
                      false,
                    )
                  }
                />
              </>
            ) : (
              <div className="py-16 text-center bg-[#121212] border border-[#262626] rounded-[10px] p-8 space-y-4">
                <h3 className="font-display text-3xl text-[#F4F2EE] uppercase">
                  No products found
                </h3>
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
          <div
            onClick={() => setMobileFilterOpen(false)}
            className="absolute inset-0 bg-black/80"
          />
          <div className="absolute bottom-0 left-0 right-0 max-h-[82vh] bg-[#121212] border-t border-[#262626] rounded-t-[10px] p-6 overflow-y-auto space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#262626]">
              <h3 className="font-display text-2xl text-[#F4F2EE] uppercase">
                Filters
              </h3>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="w-11 h-11 inline-flex items-center justify-center rounded-[6px] text-[#A09FA8] hover:text-[#E8A03A] hover:bg-[#181818] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
              >
                <CloseIcon className="text-[#E8A03A]" size={20} />
              </button>
            </div>

            {categoriesList.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-[#A09FA8]">Category</h4>
                <select
                  value={selectedCategory}
                  onChange={(e) => handleCategoryChange(e.target.value)}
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

            {dynamicFilters.map((attrGroup) => {
              const selectedVals = selectedAttributes[attrGroup.slug] || [];
              return (
                <div key={attrGroup.slug} className="space-y-2.5">
                  <h4 className="text-sm font-medium text-[#A09FA8]">
                    {attrGroup.name}
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {attrGroup.values.map((val) => {
                      const isChecked = selectedVals.includes(val.slug);
                      return (
                        <button
                          key={val.id}
                          type="button"
                          onClick={() =>
                            toggleAttributeValue(attrGroup.slug, val.slug)
                          }
                          className={`p-2.5 rounded-[6px] text-xs text-left border cursor-pointer flex items-center justify-between ${
                            isChecked
                              ? "bg-[#E8A03A] text-[#0A0A0A] border-[#E8A03A] font-semibold"
                              : "bg-[#181818] border-[#262626] text-[#F4F2EE]"
                          }`}
                        >
                          <span>{val.value}</span>
                          <span className="font-mono opacity-80">
                            ({val.count})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {dynamicBrands.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="text-sm font-medium text-[#A09FA8]">Brands</h4>
                <div className="grid grid-cols-2 gap-2">
                  {dynamicBrands.map((brand) => {
                    const isChecked = selectedBrands.includes(brand.slug);
                    return (
                      <button
                        key={brand.id}
                        type="button"
                        onClick={() => toggleBrand(brand.slug)}
                        className={`p-2.5 rounded-[6px] text-xs text-left border cursor-pointer flex items-center justify-between ${
                          isChecked
                            ? "bg-[#E8A03A] text-[#0A0A0A] border-[#E8A03A] font-semibold"
                            : "bg-[#181818] border-[#262626] text-[#F4F2EE]"
                        }`}
                      >
                        <span>{brand.name}</span>
                        {brand.count !== undefined && (
                          <span className="font-mono opacity-80">
                            ({brand.count})
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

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
                          ? "bg-[#E8A03A] text-[#0A0A0A] border-[#E8A03A] font-semibold"
                          : "bg-[#181818] border-[#262626] text-[#A09FA8]"
                      }`}
                    >
                      {s.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <label className="flex items-center gap-2.5 text-sm text-[#F4F2EE]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) =>
                    updateParams({ in_stock: e.target.checked ? "1" : null })
                  }
                  className="w-4 h-4 accent-[#E8A03A]"
                />
                <span>In stock only</span>
              </label>
              <label className="flex items-center gap-2.5 text-sm text-[#F4F2EE]">
                <input
                  type="checkbox"
                  checked={onSaleOnly}
                  onChange={(e) =>
                    updateParams({ on_sale: e.target.checked ? "1" : null })
                  }
                  className="w-4 h-4 accent-[#E8A03A]"
                />
                <span>On sale only</span>
              </label>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full"
              onClick={() => setMobileFilterOpen(false)}
            >
              Show results ({totalCount})
            </Button>
          </div>
        </div>
      )}
    </AppLayout>
  );
};
