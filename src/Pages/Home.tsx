import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AppLayout } from "@/Layouts/AppLayout";
import { ProductCard, ProductCardSkeleton } from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { cloudinaryImageUrl, cloudinarySrcSet, FALLBACK_IMAGE } from "@/lib/images";
import { Product, Series, Review, User } from "@/types";
import { useCartStore } from "@/stores/cart";
import { useWishlistStore } from "@/stores/wishlist";
import { useUIStore } from "@/stores/ui";
import { storefrontApi } from "@/services/api";

export interface HomeProps {
  heroProduct?: Product;
  featuredProducts?: Product[];
  newArrivals?: Product[];
  series?: Series[];
  testimonials?: Review[];
  user?: User | null;
}

const HomeHeroSkeleton: React.FC = () => (
  <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-5">
        <Skeleton className="w-full aspect-[4/5]" />
      </div>
      <div className="lg:col-span-7 space-y-4">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-12 w-4/5" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-10 w-48" />
      </div>
    </div>
  </section>
);

export const Home: React.FC<HomeProps> = ({
  featuredProducts: initialProducts = [],
  series: initialSeries = [],
  user,
}) => {
  const navigate = useNavigate();
  const [productsList, setProductsList] = useState<Product[]>(initialProducts);
  const [seriesList, setSeriesList] = useState<Series[]>(initialSeries);
  const [activeSeriesTab, setActiveSeriesTab] = useState<string>("all");
  const [currentHeroIndex, setCurrentHeroIndex] = useState<number>(0);
  const [selectedHeroScale, setSelectedHeroScale] = useState<string>("1/6");

  const addItem = useCartStore((state) => state.addItem);
  const { toggle: toggleWishlist, isWishlisted } = useWishlistStore();
  const { addToast, openCartDrawer } = useUIStore();

  const { data: homeQueryData, isLoading } = useQuery({
    queryKey: ["home"],
    queryFn: () => storefrontApi.getHome(),
  });

  useEffect(() => {
    if (homeQueryData?.success) {
      if (homeQueryData.featuredProducts) {
        setProductsList(homeQueryData.featuredProducts);
      }
      if (homeQueryData.seriesList) {
        setSeriesList(homeQueryData.seriesList);
      }
    }
  }, [homeQueryData]);

  const heroProducts: Product[] = useMemo(() => {
    return productsList.slice(0, 5);
  }, [productsList]);

  const activeHero: Product | null = useMemo(() => {
    return heroProducts[currentHeroIndex] || heroProducts[0] || homeQueryData?.heroProduct || null;
  }, [heroProducts, currentHeroIndex, homeQueryData]);

  useEffect(() => {
    if (activeHero?.variations && activeHero.variations.length > 0) {
      const def =
        activeHero.variations.find((v) => v.is_default) ||
        activeHero.variations[0];
      if (def?.scale) {
        setSelectedHeroScale(def.scale);
      }
    }
  }, [activeHero]);

  const handlePrevHero = () => {
    if (heroProducts.length === 0) return;
    setCurrentHeroIndex((prev) => (prev - 1 + heroProducts.length) % heroProducts.length);
  };

  const handleNextHero = () => {
    if (heroProducts.length === 0) return;
    setCurrentHeroIndex((prev) => (prev + 1) % heroProducts.length);
  };

  const heroImgUrl =
    activeHero?.primary_image_url ||
    activeHero?.images?.[0]?.url ||
    FALLBACK_IMAGE;

  const handleHeroAddToCart = (product: Product) => {
    const variations = product.variations || [];
    const matchedVar =
      variations.find((v) => v.scale === selectedHeroScale) ||
      variations.find((v) => v.is_default) ||
      variations[0];

    if (variations.length > 0 && !matchedVar?.id) {
      navigate(`/shop/${product.slug}`);
      return;
    }

    const effectiveStock = matchedVar ? matchedVar.stock_qty : product.stock_qty || 10;
    const effectiveScale = matchedVar?.scale;

    addItem({
      product_id: product.id,
      variation_id: matchedVar?.id,
      scale: effectiveScale,
      height_cm: matchedVar?.height_cm,
      name: product.name,
      slug: product.slug,
      image: heroImgUrl,
      price: matchedVar ? Number(matchedVar.price) : Number(product.price),
      compare_price: matchedVar?.compare_price
        ? Number(matchedVar.compare_price)
        : product.compare_price
          ? Number(product.compare_price)
          : null,
      qty: 1,
      stock_qty: effectiveStock,
      series: product.series?.name || "ProtoKeyLabs",
    });

    addToast({
      type: "success",
      title: "Added to cart",
      message: `${product.name} added to your cart.`,
    });
    openCartDrawer();
  };

  const handleToggleHeroWishlist = (product: Product) => {
    toggleWishlist(product.id);
    const wish = !isWishlisted(product.id);
    addToast({
      type: wish ? "success" : "info",
      title: wish ? "Saved" : "Removed",
      message: wish ? `${product.name} added to saved items.` : `${product.name} removed from saved items.`,
    });
  };

  const filteredSeriesProducts = useMemo(() => {
    if (activeSeriesTab === "all") return productsList;
    return productsList.filter(
      (p) =>
        p.series?.slug === activeSeriesTab ||
        p.series_id === seriesList.find((s) => s.slug === activeSeriesTab)?.id
    );
  }, [activeSeriesTab, productsList, seriesList]);

  const activeScaleObj = activeHero?.variations?.find((v) => v.scale === selectedHeroScale);
  const heroPrice = activeScaleObj ? Number(activeScaleObj.price) : Number(activeHero?.price || 0);
  const heroCompare = activeScaleObj?.compare_price
    ? Number(activeScaleObj.compare_price)
    : activeHero?.compare_price
      ? Number(activeHero.compare_price)
      : null;

  return (
    <AppLayout user={user} products={productsList} currentPath="/">
      {/* Editorial Dark Hero */}
      {isLoading && !activeHero ? (
        <HomeHeroSkeleton />
      ) : activeHero ? (
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 bg-[#181818] border border-[#262626] rounded-[10px] p-6 aspect-[4/5] flex items-center justify-center">
              <img
                src={cloudinaryImageUrl(heroImgUrl, 800)}
                srcSet={cloudinarySrcSet(heroImgUrl, [400, 800, 1200])}
                sizes="(max-width: 1024px) 100vw, 420px"
                width={420}
                height={520}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                alt={activeHero.name}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="lg:col-span-7 space-y-6">
              {activeHero.series && (
                <span className="inline-block px-3 py-1 rounded-[6px] bg-[#181818] border border-[#262626] text-xs font-medium text-[#E8A03A]">
                  {activeHero.series.name}
                </span>
              )}

              <h1 className="font-display text-4xl sm:text-5xl text-[#F4F2EE] uppercase tracking-wide leading-tight">
                {activeHero.name}
              </h1>

              <p className="text-base text-[#A09FA8] leading-relaxed max-w-2xl">
                {activeHero.short_description}
              </p>

              <div className="flex items-baseline gap-3">
                <span className="font-mono text-2xl sm:text-3xl font-semibold text-[#F4F2EE]">
                  ${heroPrice.toFixed(2)}
                </span>
                {heroCompare && heroCompare > heroPrice && (
                  <span className="font-mono text-base text-[#A09FA8] line-through">
                    ${heroCompare.toFixed(2)}
                  </span>
                )}
              </div>

              {(activeHero.variations?.length || 0) > 0 && (
                <div className="pt-4 border-t border-[#262626] space-y-2">
                  <span className="text-sm text-[#A09FA8] block">Available scales</span>
                  <div className="flex flex-wrap gap-2">
                    {activeHero.variations!.map((v) => (
                      <button
                        key={v.id || v.scale}
                        type="button"
                        onClick={() => setSelectedHeroScale(v.scale)}
                        className={`px-3 py-1.5 rounded-[6px] font-mono text-sm border cursor-pointer ${
                          selectedHeroScale === v.scale
                            ? "border-[#E8A03A] bg-[#181818] text-[#E8A03A]"
                            : "border-[#262626] bg-[#0A0A0A] text-[#A09FA8] hover:text-[#F4F2EE]"
                        }`}
                      >
                        {v.scale}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleHeroAddToCart(activeHero)}
                  className="px-6 py-2.5 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] text-base font-semibold cursor-pointer"
                >
                  Add to cart
                </button>
                <a
                  href={`/shop/${activeHero.slug}`}
                  className="px-5 py-2.5 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-base text-[#F4F2EE]"
                >
                  View details
                </a>
                <button
                  type="button"
                  onClick={() => handleToggleHeroWishlist(activeHero)}
                  className="px-4 py-2.5 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-base text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
                >
                  {isWishlisted(activeHero.id) ? "Saved" : "Save"}
                </button>
              </div>

              {heroProducts.length > 1 && (
                <div className="pt-4 border-t border-[#262626] flex items-center justify-between gap-4">
                  <span className="font-mono text-sm text-[#A09FA8]">
                    {currentHeroIndex + 1} / {heroProducts.length}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePrevHero}
                      className="px-3 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] text-sm text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      onClick={handleNextHero}
                      className="px-3 py-1.5 rounded-[6px] bg-[#181818] border border-[#262626] text-sm text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      ) : null}

      {/* Featured Catalog Grid */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-[#262626]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase tracking-wide">
              Featured figures
            </h2>
            <p className="text-base text-[#A09FA8] mt-1">
              8K resin statues hand-painted in small production batches.
            </p>
          </div>
          <a
            href="/shop"
            className="text-base text-[#E8A03A] hover:underline font-medium shrink-0"
          >
            Browse full catalog
          </a>
        </div>

        {seriesList.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            <button
              type="button"
              onClick={() => setActiveSeriesTab("all")}
              className={`px-3.5 py-1.5 rounded-[6px] text-sm border cursor-pointer ${
                activeSeriesTab === "all"
                  ? "bg-[#E8A03A] text-[#0A0A0A] border-[#E8A03A] font-semibold"
                  : "bg-[#121212] border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE]"
              }`}
            >
              All series
            </button>
            {seriesList.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSeriesTab(s.slug)}
                className={`px-3.5 py-1.5 rounded-[6px] text-sm border cursor-pointer ${
                  activeSeriesTab === s.slug
                    ? "bg-[#E8A03A] text-[#0A0A0A] border-[#E8A03A] font-semibold"
                    : "bg-[#121212] border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE]"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        )}

        {isLoading && productsList.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredSeriesProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredSeriesProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-10 text-center text-base text-[#A09FA8]">
            No figures match this series filter yet.
          </div>
        )}
      </section>

      {/* Custom Commission Banner */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase tracking-wide">
              Custom character commissions
            </h2>
            <p className="text-base text-[#A09FA8] leading-relaxed">
              Submit reference art, choose scale and finish preferences, and request a sculpted quote from our workshop.
            </p>
          </div>
          <a
            href="/custom-order"
            className="px-6 py-2.5 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] font-semibold text-base shrink-0"
          >
            Request custom quote
          </a>
        </div>
      </section>
    </AppLayout>
  );
};
