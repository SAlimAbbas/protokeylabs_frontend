import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useUIStore } from "@/stores/ui";
import { Product, Series } from "@/types";
import { storefrontApi } from "@/services/api";
import { ProductCard } from "@/components/ProductCard";
import { CloseIcon } from "./icons";

export interface SearchOverlayProps {
  products?: Product[];
  onSelectProduct?: (slug: string) => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
  products: initialProducts = [],
  onSelectProduct,
}) => {
  const navigate = useNavigate();
  const { searchOpen, closeSearch } = useUIStore();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [featuredStatues, setFeaturedStatues] =
    useState<Product[]>(initialProducts);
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
      setQuery("");
      setResults([]);
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && searchOpen) {
        closeSearch();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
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
          const source =
            featuredStatues.length > 0 ? featuredStatues : initialProducts;
          setResults(
            source.filter(
              (p) =>
                p.name.toLowerCase().includes(q) ||
                p.short_description?.toLowerCase().includes(q) ||
                p.series?.name?.toLowerCase().includes(q),
            ),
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

  if (!searchOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Catalog search"
      className="fixed inset-0 z-[200] flex flex-col"
    >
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
              onClick={() => setQuery("")}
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
            <CloseIcon className="text-[#E8A03A]" size={24} />
          </button>
        </div>

        <div className="pt-8">
          {query.trim() ? (
            <div>
              <div className="flex items-center justify-between mb-6 text-sm text-[#A09FA8]">
                <span>Results for &ldquo;{query}&rdquo;</span>
                <span className="font-mono">
                  {isLoading ? "Searching..." : `${results.length} found`}
                </span>
              </div>

              {results.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                  {results.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onNavigate={handleSelect}
                    />
                  ))}
                </div>
              ) : !isLoading ? (
                <div className="py-12 text-center bg-[#121212] border border-[#262626] rounded-[10px] space-y-3">
                  <h3 className="font-display text-2xl text-[#F4F2EE] uppercase">
                    No figures found
                  </h3>
                  <p className="text-base text-[#A09FA8]">
                    Try another character or series name.
                  </p>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="space-y-8">
              {seriesList.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-[#A09FA8] mb-3">
                    Series
                  </h3>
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
                  <h3 className="text-sm font-semibold text-[#A09FA8] mb-4">
                    Featured catalog
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
                    {featuredStatues.slice(0, 4).map((p) => (
                      <ProductCard
                        key={p.id}
                        product={p}
                        onNavigate={handleSelect}
                      />
                    ))}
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
