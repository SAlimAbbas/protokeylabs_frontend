import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AppLayout } from "@/Layouts/AppLayout";
import { Product, Series, Review, User } from "@/types";
import {
  Sparkles,
  ShoppingBag,
  ArrowRight,
  Truck,
  Zap,
  ChevronLeft,
  ChevronRight,
  Flame,
  Heart,
} from "lucide-react";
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

// Manga Style Multi-Image Card for Top Collectible Statues Section
const MangaProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const addItem = useCartStore((state) => state.addItem);
  const { toggle, isWishlisted } = useWishlistStore();
  const { addToast, openCartDrawer } = useUIStore();

  const wishlisted = isWishlisted(product.id);

  const imageList = useMemo(() => {
    const list: string[] = [];
    if (product.images && product.images.length > 0) {
      product.images.forEach((img) => {
        if (img.url && !list.includes(img.url)) list.push(img.url);
      });
    }
    if (
      product.primary_image_url &&
      !list.includes(product.primary_image_url)
    ) {
      list.unshift(product.primary_image_url);
    }
    return list;
  }, [product]);

  useEffect(() => {
    if (imageList.length <= 1) return;
    const interval = setInterval(
      () => {
        setCurrentImgIndex((prev) => (prev + 1) % imageList.length);
      },
      isHovered ? 2500 : 4500,
    );
    return () => clearInterval(interval);
  }, [imageList.length, isHovered]);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    const variations = product.variations || [];
    const defaultVar = variations.find((v) => v.is_default) || variations[0];

    if (variations.length > 0 && !defaultVar?.id) {
      window.location.href = `/shop/${product.slug}`;
      return;
    }

    const effectiveStock = defaultVar ? defaultVar.stock_qty : product.stock_qty;
    if (effectiveStock <= 0) return;

    addItem({
      product_id: product.id,
      variation_id: defaultVar?.id,
      scale: defaultVar?.scale,
      height_cm: defaultVar?.height_cm,
      name: product.name,
      slug: product.slug,
      image: imageList[currentImgIndex] || imageList[0] || "",
      price: defaultVar ? Number(defaultVar.price) : Number(product.price),
      compare_price: defaultVar?.compare_price
        ? Number(defaultVar.compare_price)
        : product.compare_price
          ? Number(product.compare_price)
          : null,
      qty: 1,
      stock_qty: effectiveStock,
      series: product.series?.name || "ProtoKeyLabs",
    });

    addToast({
      type: "success",
      title: "Added to Shelf",
      message: `${product.name} added to your cart.`,
    });
    openCartDrawer();
  };

  return (
    <div
      onClick={() => (window.location.href = `/shop/${product.slug}`)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative rounded-3xl bg-white p-4 shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col justify-between hover:scale-105 cursor-pointer select-none"
    >
      {/* Statue Image Frame with Multi-Image Slide */}
      <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#0A0A0A] mb-3 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.img
            key={imageList[currentImgIndex]}
            src={imageList[currentImgIndex]}
            alt={product.name}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.35 }}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 filter drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)]"
          />
        </AnimatePresence>

        {/* Multi-Image Left/Right Slide Arrows */}
        {imageList.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentImgIndex(
                  (prev) => (prev - 1 + imageList.length) % imageList.length,
                );
              }}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-white/80 hover:bg-white text-[#0A0A0A] opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center cursor-pointer shadow-md hover:scale-110"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentImgIndex((prev) => (prev + 1) % imageList.length);
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-white/80 hover:bg-white text-[#0A0A0A] opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center cursor-pointer shadow-md hover:scale-110"
              aria-label="Next image"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Series Tag */}
        {product.series && (
          <span className="absolute top-2.5 left-2.5 bg-[#FF9800] text-white font-mono text-[9px] font-bold px-2 py-0.5 rounded shadow uppercase z-10">
            {product.series.name}
          </span>
        )}

        {/* Floating Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggle(product.id);
            addToast({
              type: "info",
              title: wishlisted ? "Removed" : "Wishlisted",
              message: `${product.name} ${wishlisted ? "removed from" : "saved to"} wishlist.`,
            });
          }}
          className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-[#757575] hover:text-[#E65100] transition-colors cursor-pointer shadow"
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart
            className={`w-4 h-4 ${wishlisted ? "fill-[#E65100] text-[#E65100]" : ""}`}
          />
        </button>

        {/* Multi-Image Dots */}
        {imageList.length > 1 && (
          <div className="absolute bottom-2 left-0 right-0 flex items-center justify-center gap-1.5 z-10">
            {imageList.map((_, idx) => (
              <span
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentImgIndex(idx);
                }}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === currentImgIndex
                    ? "w-4 bg-[#FF9800]"
                    : "w-1.5 bg-white/50 hover:bg-white"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Figure Name & Price Info */}
      <div className="mb-3 px-1">
        <h3 className="font-display text-lg text-[#0A0A0A] leading-tight group-hover:text-[#FF9800] transition-colors truncate">
          {product.name}
        </h3>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="font-mono text-base font-bold text-[#0A0A0A]">
            ${Number(product.price).toFixed(2)}
          </span>
          {product.compare_price && product.compare_price > product.price && (
            <span className="font-mono text-xs text-[#9E9E9E] line-through">
              ${Number(product.compare_price).toFixed(2)}
            </span>
          )}
        </div>
      </div>

      {/* Action Button */}
      <button
        type="button"
        onClick={handleAddToCart}
        className="w-full py-2.5 rounded-xl bg-[#FF9800] hover:bg-[#F57C00] text-white font-display text-sm tracking-wider uppercase flex items-center justify-center gap-1.5 transition-colors shadow-md cursor-pointer font-bold"
      >
        <ShoppingBag className="w-4 h-4" />
        <span>ADD TO SHELF</span>
      </button>
    </div>
  );
};

export const Home: React.FC<HomeProps> = ({
  heroProduct: initialHero,
  featuredProducts: initialProducts = [],
  series: initialSeries = [],
  user,
}) => {
  const [productsList, setProductsList] = useState<Product[]>(initialProducts);
  const [seriesList, setSeriesList] = useState<Series[]>(initialSeries);
  const [activeSeriesTab, setActiveSeriesTab] = useState<string>("all");
  const [currentHeroIndex, setCurrentHeroIndex] = useState<number>(0);
  const [isHeroHovered, setIsHeroHovered] = useState<boolean>(false);
  const [topProductPage, setTopProductPage] = useState<number>(0);
  const [selectedHeroScale, setSelectedHeroScale] = useState<string>("1/6");

  const addItem = useCartStore((state) => state.addItem);
  const { toggle: toggleWishlist, isWishlisted } = useWishlistStore();
  const { addToast, openCartDrawer } = useUIStore();

  const seriesSliderRef = useRef<HTMLDivElement>(null);

  // Sync state when props change
  useEffect(() => {
    if (initialProducts && initialProducts.length > 0) {
      setProductsList(initialProducts);
    }
  }, [initialProducts]);

  useEffect(() => {
    if (initialSeries && initialSeries.length > 0) {
      setSeriesList(initialSeries);
    }
  }, [initialSeries]);

  // Load live home products & series from API if not loaded or empty
  useEffect(() => {
    storefrontApi
      .getHome()
      .then((res) => {
        if (res.success) {
          if (res.featuredProducts && res.featuredProducts.length > 0) {
            setProductsList(res.featuredProducts);
          }
          if (res.seriesList && res.seriesList.length > 0) {
            setSeriesList(res.seriesList);
          }
        }
      })
      .catch((err) => console.error("Failed to refresh home data:", err));
  }, []);

  // Up to 5 figures for the dynamic Hero auto-scroll carousel
  const heroProducts: Product[] = useMemo(() => {
    return productsList.slice(0, 5);
  }, [productsList]);

  // Auto-scroll Hero parallax carousel
  useEffect(() => {
    if (heroProducts.length <= 1 || isHeroHovered) return;

    const timer = setInterval(() => {
      setCurrentHeroIndex((prev) => (prev + 1) % heroProducts.length);
    }, 5500);

    return () => clearInterval(timer);
  }, [heroProducts.length, isHeroHovered]);

  const activeHero =
    heroProducts[currentHeroIndex] || heroProducts[0] || productsList[0];

  const handlePrevHero = () => {
    setCurrentHeroIndex(
      (prev) => (prev - 1 + heroProducts.length) % heroProducts.length,
    );
  };

  const handleNextHero = () => {
    setCurrentHeroIndex((prev) => (prev + 1) % heroProducts.length);
  };

  const handleHeroAddToCart = (product: Product) => {
    const variations = product.variations || [];
    const matchedVar =
      variations.find((v) => v.scale === selectedHeroScale) ||
      variations.find((v) => v.is_default) ||
      variations[0];

    if (variations.length > 0 && !matchedVar?.id) {
      window.location.href = `/shop/${product.slug}`;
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
      title: "Added to Shelf",
      message: effectiveScale
        ? `${product.name} (Scale: ${effectiveScale}) added to your cart.`
        : `${product.name} added to your cart.`,
    });
    openCartDrawer();
  };

  const handleToggleHeroWishlist = (product: Product) => {
    toggleWishlist(product.id);
    const wish = !isWishlisted(product.id);
    addToast({
      type: wish ? "success" : "info",
      title: wish ? "Saved to Wishlist" : "Removed",
      message: wish ? `${product.name} saved to your wishlist.` : `${product.name} removed from wishlist.`,
    });
  };

  const slideSeriesLeft = () => {
    seriesSliderRef.current?.scrollBy({ left: -220, behavior: "smooth" });
  };

  const slideSeriesRight = () => {
    seriesSliderRef.current?.scrollBy({ left: 220, behavior: "smooth" });
  };

  const filteredSeriesProducts = useMemo(() => {
    if (activeSeriesTab === "all") return productsList;
    return productsList.filter(
      (p) =>
        p.series?.slug === activeSeriesTab ||
        p.series?.name?.toLowerCase().includes(activeSeriesTab.toLowerCase()) ||
        (seriesList.find((s) => s.slug === activeSeriesTab) &&
          p.series_id ===
            seriesList.find((s) => s.slug === activeSeriesTab)?.id),
    );
  }, [activeSeriesTab, productsList, seriesList]);

  const heroImgUrl =
    activeHero?.primary_image_url ||
    activeHero?.images?.[0]?.url ||
    "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80";

  // Dynamic Character Portals partitioned into pages of 4
  const themeColors = [
    "#8BC34A",
    "#00B0FF",
    "#FF1744",
    "#FFD600",
    "#9C27B0",
    "#FF9800",
  ];
  const heroCardThemes = [
    { bg: "#D32F2F", watermark: "STAR WARS", rate: 80, meter: "#FF5252" },
    { bg: "#E8A03A", watermark: "SUPER SAIYAN", rate: 95, meter: "#FFA726" },
    { bg: "#1565C0", watermark: "NARUTO SAGE", rate: 88, meter: "#42A5F5" },
    { bg: "#6A1B9A", watermark: "JUJUTSU REALM", rate: 92, meter: "#AB47BC" },
    { bg: "#C62828", watermark: "ONE PIECE", rate: 85, meter: "#EF5350" },
  ];
  const currentTheme = heroCardThemes[currentHeroIndex % heroCardThemes.length];

  const portalPages: Product[][] = [];
  for (let i = 0; i < productsList.length; i += 4) {
    portalPages.push(productsList.slice(i, i + 4));
  }
  const currentPortals =
    portalPages[topProductPage] || portalPages[0] || productsList.slice(0, 4);

  return (
    <AppLayout user={user} products={productsList} currentPath="/">
      {/* ========================================================================= */}
      {/* SECTION: 3D DUAL-LAYER OVERLAPPING HERO SLIDER (CODEPEN / PINTEREST STYLE)*/}
      {/* ========================================================================= */}
      {activeHero ? (
        <section
          onMouseEnter={() => setIsHeroHovered(true)}
          onMouseLeave={() => setIsHeroHovered(false)}
          className="relative min-h-[85vh] lg:min-h-[88vh] flex items-center justify-center overflow-hidden bg-[#0A0A0A] py-14 px-4 sm:px-6 lg:px-8 select-none"
          style={{
            backgroundImage: `radial-gradient(circle at center, rgba(14, 18, 28, 0.45) 0%, rgba(10, 10, 14, 0.88) 75%, #0A0A0A 100%), url('/images/hero-bg.jpg')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {/* Outer Centered Container with Floating Circular Prev / Next Buttons */}
          <div className="max-w-6xl w-full mx-auto relative flex items-center justify-between gap-2 sm:gap-4 md:gap-8">
            {/* Floating Left Circular Arrow Button */}
            <button
              type="button"
              onClick={handlePrevHero}
              aria-label="Previous Figure"
              className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-white text-[#0A0A0A] flex items-center justify-center shadow-[0_10px_25px_rgba(0,0,0,0.8)] hover:scale-110 active:scale-95 transition-all cursor-pointer z-40 shrink-0"
            >
              <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
            </button>

            {/* Overlapping 3D Dual-Card Slider */}
            <div className="relative flex-1 flex flex-col md:flex-row items-center justify-center py-6 sm:py-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeHero.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.4 }}
                  className="relative flex flex-col md:flex-row items-center justify-center w-full max-w-5xl"
                >
                  {/* Left / Back Colored Card with Vertical Watermark */}
                  <div
                    className="relative w-[280px] sm:w-[320px] md:w-[350px] h-[320px] sm:h-[380px] md:h-[440px] rounded-[32px] sm:rounded-[38px] transition-colors duration-500 shrink-0 flex items-center justify-center overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
                    style={{
                      backgroundColor: currentTheme.bg,
                    }}
                  >
                    {/* Vertical Watermark text running along left edge */}
                    <div className="absolute left-[-25px] sm:left-[-35px] top-1/2 -translate-y-1/2 -rotate-90 origin-center text-4xl sm:text-5xl md:text-6xl font-black tracking-widest text-black/20 select-none uppercase pointer-events-none whitespace-nowrap font-display">
                      {activeHero.series?.name || currentTheme.watermark}
                    </div>
                  </div>

                  {/* 3D Action Figure / Statue Image Floating in Overlap Zone */}
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="absolute -top-6 sm:-top-8 md:top-1/2 md:-translate-y-1/2 left-1/2 -translate-x-1/2 md:translate-x-0 md:left-4 lg:left-8 w-[240px] sm:w-[280px] md:w-[330px] h-[300px] sm:h-[360px] md:h-[420px] z-30 pointer-events-none flex items-center justify-center"
                  >
                    <img
                      src={heroImgUrl}
                      alt={activeHero.name}
                      className="w-full h-full object-contain filter drop-shadow-[0_25px_35px_rgba(0,0,0,0.9)] select-none rounded-2xl"
                    />
                  </motion.div>

                  {/* Right / Front Dark Slate Glassmorphic Card (Overlapping with left padding on desktop) */}
                  <div className="relative z-20 bg-[#0E131E]/95 backdrop-blur-2xl border border-white/10 rounded-[28px] sm:rounded-[36px] p-6 sm:p-8 md:p-10 md:pl-48 lg:pl-56 shadow-[0_30px_70px_rgba(0,0,0,0.85)] w-full max-w-[480px] md:max-w-[620px] lg:max-w-[660px] -mt-16 md:mt-0 md:-ml-48 lg:-ml-56 flex flex-col justify-between space-y-4">
                    {/* Statue Name & Dynamic Series Tag */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-[10px] sm:text-xs font-mono tracking-widest uppercase font-bold text-[#E8A03A] bg-[#E8A03A]/10 px-2.5 py-0.5 rounded-full border border-[#E8A03A]/30">
                          {activeHero.series?.name || "SPECIAL RUN"}
                        </span>
                      </div>
                      <a
                        href={`/shop/${activeHero.slug}`}
                        className="block text-2xl sm:text-3xl md:text-4xl font-black uppercase text-[#F4F2EE] font-display tracking-wide leading-tight hover:text-[#E8A03A] transition-colors"
                      >
                        {activeHero.name}
                      </a>
                    </div>

                    {/* Big Price with Superscript Decimal Cents */}
                    <div className="flex items-start">
                      <span className="text-3xl sm:text-4xl md:text-5xl font-extralight text-[#F4F2EE] tracking-tight font-display">
                        ${Math.floor(activeHero.price).toLocaleString()}
                      </span>
                      <span className="text-lg sm:text-xl font-light text-[#F4F2EE] ml-0.5 font-display">
                        ,{(Math.round((activeHero.price % 1) * 100)).toString().padStart(2, "0")}
                      </span>
                      {activeHero.compare_price && activeHero.compare_price > activeHero.price && (
                        <span className="ml-3 text-sm text-[#5C5A66] line-through font-mono self-center">
                          ${Number(activeHero.compare_price).toFixed(2)}
                        </span>
                      )}
                    </div>

                    {/* Scale Selector + Circular Durability Rate Meter */}
                    <div className="flex items-center justify-between gap-3 sm:gap-4 py-4 border-y border-[#1E2638]">
                      {/* Scale Selector */}
                      <div>
                        <span className="text-[10px] font-mono tracking-widest uppercase text-[#8A8794] block mb-2">
                          HELMET / STATUE SCALE
                        </span>
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          {["1/6", "1/4", "1/8", "1/1"].map((scale) => (
                            <button
                              key={scale}
                              type="button"
                              onClick={() => setSelectedHeroScale(scale)}
                              className={`w-8 h-8 rounded-full text-[11px] font-mono transition-all flex items-center justify-center cursor-pointer ${
                                selectedHeroScale === scale
                                  ? "border-2 border-white text-white font-bold bg-white/10 shadow-[0_0_10px_rgba(255,255,255,0.3)]"
                                  : "text-[#8A8794] hover:text-white border border-transparent"
                              }`}
                            >
                              {scale}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Divider */}
                      <div className="w-[1px] h-12 bg-[#1E2638] shrink-0" />

                      {/* Durability Rate Circular Gauge */}
                      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                        <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                          <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
                            <path
                              className="text-[#1E2638]"
                              strokeWidth="3.2"
                              stroke="currentColor"
                              fill="none"
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                            <path
                              stroke={currentTheme.meter}
                              strokeDasharray="100, 100"
                              strokeDashoffset={100 - currentTheme.rate}
                              strokeWidth="3.2"
                              strokeLinecap="round"
                              fill="none"
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                          </svg>
                          <span className="absolute text-xs font-mono font-bold text-white">
                            {currentTheme.rate}%
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-mono tracking-widest uppercase text-[#8A8794] whitespace-nowrap">
                            DURABILITY RATE
                          </span>
                          <span className="text-[10px] text-[#4CAF7D] font-mono whitespace-nowrap">
                            RESIN UV CURED
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Bottom CTA Buttons */}
                    <div className="flex items-center gap-4 pt-1">
                      <button
                        type="button"
                        onClick={() => handleHeroAddToCart(activeHero)}
                        className="px-8 py-3.5 rounded-full font-mono font-bold text-xs tracking-wider uppercase text-white transition-all cursor-pointer flex items-center gap-2 hover:scale-[1.03] active:scale-[0.98]"
                        style={{
                          backgroundColor: currentTheme.bg,
                          boxShadow: `0 8px 25px ${currentTheme.meter}55`,
                        }}
                      >
                        <span>ADD TO CART</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleHeroWishlist(activeHero)}
                        className="flex items-center gap-1.5 text-xs font-mono tracking-wider uppercase text-[#8A8794] hover:text-white transition-colors cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isWishlisted(activeHero.id)
                              ? "fill-[#E53935] text-[#E53935]"
                              : "text-[#8A8794]"
                          }`}
                        />
                        <span>
                          {isWishlisted(activeHero.id) ? "IN WISHLIST" : "ADD TO WISHLIST"}
                        </span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Floating Right Circular Arrow Button */}
            <button
              type="button"
              onClick={handleNextHero}
              aria-label="Next Figure"
              className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-white text-[#0A0A0A] flex items-center justify-center shadow-[0_10px_25px_rgba(0,0,0,0.8)] hover:scale-110 active:scale-95 transition-all cursor-pointer z-40 shrink-0"
            >
              <ChevronRight className="w-6 h-6 stroke-[2.5]" />
            </button>
          </div>
        </section>
      ) : (
        /* Seamless Hero Loading Skeleton Matching Codepen Layout */
        <section
          className="relative min-h-[85vh] lg:min-h-[88vh] flex items-center justify-center overflow-hidden bg-[#0A0A0A] py-14 px-4 sm:px-6 lg:px-8"
          style={{
            backgroundImage: `radial-gradient(circle at center, rgba(14, 18, 28, 0.45) 0%, rgba(10, 10, 14, 0.88) 75%, #0A0A0A 100%), url('/images/hero-bg.jpg')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="max-w-6xl w-full mx-auto flex items-center justify-center animate-pulse">
            <div className="relative flex flex-col md:flex-row items-center justify-center w-full max-w-4xl">
              <div className="w-[280px] sm:w-[330px] md:w-[360px] h-[340px] sm:h-[410px] md:h-[450px] rounded-[32px] sm:rounded-[38px] bg-[#16161C] border border-[#2A2A34]" />
              <div className="w-full max-w-[440px] sm:max-w-[490px] h-[380px] rounded-[28px] sm:rounded-[36px] bg-[#0E131E] border border-white/10 -mt-12 md:mt-0 md:-ml-28 p-8 flex flex-col justify-between" />
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* SECTION: TOP COLLECTIBLE STATUES (WITH MANGA GOLD & CLOUD UI)             */}
      {/* ========================================================================= */}
      <section className="relative bg-[#FF9800] text-[#0A0A0A] pt-12 overflow-hidden">
        {/* Top Monochrome Brand Partners Strip */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 border-b border-[#E65100]/20">
          <div className="flex items-center justify-between gap-6 opacity-85 overflow-x-auto pb-2 scrollbar-none">
            <span className="font-display text-2xl tracking-widest uppercase font-bold text-white shrink-0">
              TOEI ANIMATION
            </span>
            <span className="font-display text-2xl tracking-widest uppercase font-bold text-white shrink-0">
              BANDAI NAMCO
            </span>
            <span className="font-display text-2xl tracking-widest uppercase font-bold text-white shrink-0">
              SHUEISHA
            </span>
            <span className="font-display text-2xl tracking-widest uppercase font-bold text-white shrink-0">
              GOOD SMILE
            </span>
            <span className="font-display text-2xl tracking-widest uppercase font-bold text-white shrink-0">
              PROTOKEYLABS
            </span>
          </div>
        </div>

        {/* Section Header & Slide-Controlled Franchise Category Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-2 h-9 bg-white rounded-full" />
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-white/80 block font-bold">
                  LIMITED RUN RESIN STATUES
                </span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-white uppercase tracking-wider">
                  TOP COLLECTIBLE STATUES
                </h2>
              </div>
            </div>

            {/* Slider Controls with 3-4 Category View & Left/Right Arrows */}
            <div className="flex items-center gap-2 max-w-full lg:max-w-xl">
              <button
                type="button"
                onClick={slideSeriesLeft}
                className="w-9 h-9 rounded-xl bg-white/90 hover:bg-white text-[#0A0A0A] shrink-0 flex items-center justify-center cursor-pointer shadow-md transition-transform hover:scale-105"
                aria-label="Slide categories left"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div
                ref={seriesSliderRef}
                className="flex items-center gap-2 overflow-x-auto scrollbar-none scroll-smooth py-1 px-1"
              >
                <button
                  type="button"
                  onClick={() => setActiveSeriesTab("all")}
                  className={`px-4 py-2.5 rounded-xl text-xs font-mono uppercase font-bold transition-all cursor-pointer shadow-md shrink-0 ${
                    activeSeriesTab === "all"
                      ? "bg-[#0A0A0A] text-white ring-2 ring-white/50"
                      : "bg-[#E65100]/30 text-white hover:bg-white/20"
                  }`}
                >
                  All Series
                </button>
                {seriesList.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveSeriesTab(s.slug)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-mono uppercase font-bold transition-all cursor-pointer shadow-md shrink-0 whitespace-nowrap ${
                      activeSeriesTab === s.slug
                        ? "bg-[#0A0A0A] text-white ring-2 ring-white/50"
                        : "bg-[#E65100]/30 text-white hover:bg-white/20"
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={slideSeriesRight}
                className="w-9 h-9 rounded-xl bg-white/90 hover:bg-white text-[#0A0A0A] shrink-0 flex items-center justify-center cursor-pointer shadow-md transition-transform hover:scale-105"
                aria-label="Slide categories right"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Collectible Statues Grid (Multi-Image Manga Gold Card Style) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          {filteredSeriesProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {filteredSeriesProducts.map((product) => (
                <MangaProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center text-white space-y-2">
              <p className="font-display text-2xl uppercase">
                No Statues In This Series Yet
              </p>
              <p className="text-xs font-mono opacity-80">
                Select another series or view our full catalog in shop.
              </p>
            </div>
          )}
        </div>

        {/* Flying Nimbus Manga Cloud Shape Separator */}
        <div className="relative w-full overflow-hidden leading-none z-10 -mb-1">
          <svg
            className="w-full h-20 sm:h-28 text-[#0A0A0A] fill-current"
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
          >
            <path d="M0,0 C150,90 350,-40 500,50 C650,140 900,-30 1200,60 L1200,120 Z" />
          </svg>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION: STUDIO ARTISANSHIP & CRAFT SHOWCASE                             */}
      {/* ========================================================================= */}
      <section className="py-20 bg-[#0A0A0A] border-b border-[#181818]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#E8A03A]/10 flex items-center justify-center text-[#E8A03A] mb-4">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-display text-2xl text-[#F4F2EE] tracking-wider uppercase">
                8K UV RESIN CASTING
              </h3>
              <p className="text-base text-[#8A8794] leading-relaxed">
                Precision sculpted with industrial 8K photopolymer resin for
                ultra-sharp microscopic detail.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#E8A03A]/10 flex items-center justify-center text-[#E8A03A] mb-4">
                <Flame className="w-6 h-6" />
              </div>
              <h3 className="font-display text-2xl text-[#F4F2EE] tracking-wider uppercase">
                14+ HOURS HAND-PAINTED
              </h3>
              <p className="text-base text-[#8A8794] leading-relaxed">
                Every single figure undergoes multi-layer airbrushing, matte
                lacquer sealing, and hand-detailing.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#E8A03A]/10 flex items-center justify-center text-[#E8A03A] mb-4">
                <Truck className="w-6 h-6" />
              </div>
              <h3 className="font-display text-2xl text-[#F4F2EE] tracking-wider uppercase">
                WORLDWIDE SHOCKPROOF PACKAGING
              </h3>
              <p className="text-base text-[#8A8794] leading-relaxed">
                Shipped in high-density laser-cut foam cases with numbered
                certificate of authenticity.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION: DYNAMIC CHARACTER PORTALS                                        */}
      {/* ========================================================================= */}
      <section className="py-20 bg-[#0A0A0A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10 pb-4 border-b border-[#2A2A34]">
            <div className="flex items-center gap-3">
              <div className="w-2 h-8 bg-[#E8A03A] rounded-full" />
              <h2 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase tracking-wider">
                FEATURED CHARACTER PORTALS
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setTopProductPage((prev) => Math.max(0, prev - 1))
                }
                disabled={topProductPage === 0}
                className="w-10 h-10 rounded-xl bg-[#16161C] border border-[#2A2A34] text-[#F4F2EE] disabled:opacity-30 hover:border-[#E8A03A] flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setTopProductPage((prev) =>
                    Math.min(portalPages.length - 1, prev + 1),
                  )
                }
                disabled={topProductPage >= portalPages.length - 1}
                className="w-10 h-10 rounded-xl bg-[#16161C] border border-[#2A2A34] text-[#F4F2EE] disabled:opacity-30 hover:border-[#E8A03A] flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {currentPortals.map((product) => (
              <MangaProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </AppLayout>
  );
};
