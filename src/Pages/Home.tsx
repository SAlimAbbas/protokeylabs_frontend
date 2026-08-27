import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AppLayout } from '@/Layouts/AppLayout'
import { ProductCard } from '@/Components/ProductCard'
import { StarRating } from '@/Components/StarRating'
import { Product, Series, Review, User } from '@/types'
import {
  Sparkles,
  ShoppingBag,
  ArrowRight,
  Shield,
  Truck,
  RotateCcw,
  Zap,
  ChevronLeft,
  ChevronRight,
  Flame,
} from 'lucide-react'
import { useCartStore } from '@/stores/cart'
import { useUIStore } from '@/stores/ui'

export interface HomeProps {
  heroProduct?: Product;
  featuredProducts?: Product[];
  newArrivals?: Product[];
  series?: Series[];
  testimonials?: Review[];
  user?: User | null;
}

export const Home: React.FC<HomeProps> = ({
  heroProduct,
  featuredProducts = [],
  series = [],
  testimonials = [],
  user,
}) => {
  const [activeSeriesTab, setActiveSeriesTab] = useState<string>('all');
  const [currentHeroIndex, setCurrentHeroIndex] = useState<number>(0);
  const [isHeroHovered, setIsHeroHovered] = useState<boolean>(false);

  const addItem = useCartStore((state) => state.addItem);
  const { addToast, openCartDrawer } = useUIStore();

  const defaultProducts: Product[] = featuredProducts.length > 0 ? featuredProducts : [
    {
      id: 1,
      name: 'Tanjiro Kamado — Hinokami Kagura',
      slug: 'tanjiro-kamado-hinokami-kagura',
      short_description: 'Hand-painted 25cm resin statue with flame dragon resin effect.',
      description: 'Stunning collectible piece capturing Tanjiro mid-strike with the Sun Breathing style. Features multi-layered acrylic flame gradations, metallic sword highlights, and an engraved resin display base.',
      price: 89.99,
      compare_price: 109.99,
      sku: 'PKL-DS-001',
      weight_kg: 0.95,
      height_cm: 26.5,
      material: '8K UV Resin',
      stock_qty: 4,
      low_stock_threshold: 5,
      is_active: true,
      is_featured: true,
      is_new_arrival: false,
      series: { id: 1, name: 'Demon Slayer', slug: 'demon-slayer', accent_color: '#C94040' },
      primary_image_url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80',
      images: [
        { id: 1, url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80', media_type: 'image', is_primary: true },
        { id: 2, url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&auto=format&fit=crop&q=80', media_type: 'image', is_primary: false },
      ],
    },
    {
      id: 2,
      name: 'Jett — Tailwind Operator',
      slug: 'jett-tailwind-operator',
      short_description: 'Dynamic pose with wind cloud acrylic base and floating kunai.',
      description: 'Hand-painted with vibrant neon wind accents, signature kunai blades, and ultra-crisp facial rendering. Finished with satin coat on garments and glossy eyes.',
      price: 79.99,
      compare_price: 99.99,
      sku: 'PKL-VAL-001',
      weight_kg: 0.80,
      height_cm: 24.0,
      material: '8K UV Resin',
      stock_qty: 7,
      low_stock_threshold: 5,
      is_active: true,
      is_featured: true,
      is_new_arrival: true,
      series: { id: 2, name: 'Valorant', slug: 'valorant', accent_color: '#5B9CF6' },
      primary_image_url: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
      images: [
        { id: 3, url: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=800&auto=format&fit=crop&q=80', media_type: 'image', is_primary: true },
      ],
    },
    {
      id: 3,
      name: 'Anby Demara — Electric Stunner',
      slug: 'anby-demara-electric-stunner',
      short_description: 'Precision resin figure with translucent lightning sword blade.',
      description: 'Crafted with premium matte coat, electro-blade effects, and headphone details. Features dynamic battle posture with stylized urban cobblestone base.',
      price: 94.99,
      compare_price: 115.00,
      sku: 'PKL-ZZZ-001',
      weight_kg: 0.90,
      height_cm: 25.0,
      material: '8K UV Resin',
      stock_qty: 3,
      low_stock_threshold: 5,
      is_active: true,
      is_featured: true,
      is_new_arrival: true,
      series: { id: 3, name: 'Zenless Zone Zero', slug: 'zenless-zone-zero', accent_color: '#4ECDC4' },
      primary_image_url: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=600&auto=format&fit=crop&q=80',
      images: [
        { id: 4, url: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&auto=format&fit=crop&q=80', media_type: 'image', is_primary: true },
      ],
    },
    {
      id: 4,
      name: 'Satoru Gojo — Infinite Void',
      slug: 'satoru-gojo-infinite-void',
      short_description: 'Masterpiece statue with translucent cosmic sphere base.',
      description: 'Depicts Gojo unmasking the Six Eyes. Gloss enamel painted eyes with iridescent purple hollow sphere effect piece.',
      price: 119.99,
      compare_price: 139.99,
      sku: 'PKL-JJK-001',
      weight_kg: 1.20,
      height_cm: 28.0,
      material: '8K UV Resin',
      stock_qty: 2,
      low_stock_threshold: 5,
      is_active: true,
      is_featured: true,
      is_new_arrival: true,
      series: { id: 4, name: 'Jujutsu Kaisen', slug: 'jujutsu-kaisen', accent_color: '#7F5AF0' },
      primary_image_url: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
      images: [
        { id: 5, url: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=800&auto=format&fit=crop&q=80', media_type: 'image', is_primary: true },
      ],
    },
  ];

  // Up to 5 on-sale or featured figures for the dynamic Hero auto-scroll carousel
  const heroProducts: Product[] = React.useMemo(() => {
    const saleList = defaultProducts.filter((p) => p.compare_price && p.compare_price > p.price);
    const combined = saleList.length >= 3 ? saleList : defaultProducts;
    return combined.slice(0, 5);
  }, [defaultProducts]);

  // Auto-scroll Hero parallax carousel
  useEffect(() => {
    if (heroProducts.length <= 1 || isHeroHovered) return;

    const timer = setInterval(() => {
      setCurrentHeroIndex((prev) => (prev + 1) % heroProducts.length);
    }, 5500);

    return () => clearInterval(timer);
  }, [heroProducts.length, isHeroHovered]);

  const activeHero = heroProducts[currentHeroIndex] || heroProducts[0] || defaultProducts[0];

  const handleHeroBuyNow = (product: Product) => {
    const primaryImg =
      product.primary_image_url ||
      product.images?.[0]?.url ||
      'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80';

    addItem({
      product_id: product.id,
      name: product.name,
      slug: product.slug,
      image: primaryImg,
      price: product.price,
      compare_price: product.compare_price,
      qty: 1,
      stock_qty: product.stock_qty,
      series: product.series?.name || 'ProtoKeyLabs',
    });

    addToast({
      type: 'success',
      title: 'Added to Shelf',
      message: `${product.name} added to your cart.`,
    });
    openCartDrawer();
  };

  const filteredSeriesProducts =
    activeSeriesTab === 'all'
      ? defaultProducts
      : defaultProducts.filter(
          (p) =>
            p.series?.slug === activeSeriesTab ||
            p.series?.name?.toLowerCase().includes(activeSeriesTab)
        );

  const heroImgUrl =
    activeHero.primary_image_url ||
    activeHero.images?.[0]?.url ||
    'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80';

  return (
    <AppLayout user={user} products={defaultProducts} currentPath="/">
      {/* ========================================================================= */}
      {/* SECTION: GOKU SAIYAN DYNAMIC HERO CAROUSEL (TOP 5 ON-SALE FIGURES)        */}
      {/* ========================================================================= */}
      <section
        onMouseEnter={() => setIsHeroHovered(true)}
        onMouseLeave={() => setIsHeroHovered(false)}
        className="relative min-h-[88vh] flex items-center justify-center overflow-hidden bg-[#0A0A0A] pt-6 pb-12"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeHero.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.5 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
            >
              {/* Left Column: Figure Lore, Specs, Rating & Price */}
              <div className="lg:col-span-6 flex flex-col items-start z-10 space-y-6">
                {/* Anime Franchise / Sale Tag */}
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-mono tracking-widest uppercase font-bold text-[#E8A03A] bg-[#E8A03A]/10 px-3 py-1 rounded-full border border-[#E8A03A]/30 flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-[#E8A03A]" />
                    {activeHero.series?.name || 'SUPER SAIYAN EDITION'} • SPECIAL SALE
                  </span>
                </div>

                {/* Figure Title in Saiyan Font (Not overly bold) */}
                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#F4F2EE] tracking-wider uppercase leading-none">
                  {activeHero.name}
                </h1>

                {/* Rating row */}
                <div className="flex items-center gap-3">
                  <StarRating rating={4.9} count={1260} />
                  <span className="text-sm font-mono text-[#A09FA8]">4.9 (1,260 collectors)</span>
                </div>

                {/* Figure Lore Description (16px minimum readable text) */}
                <p className="text-base text-[#A09FA8] leading-relaxed max-w-xl">
                  {activeHero.short_description || activeHero.description}
                </p>

                {/* 3-Column Physical Specs Grid (Reference: 0.75 KG WEIGHT, RUBBER/RESIN, 25 CM HEIGHT) */}
                <div className="grid grid-cols-3 gap-4 sm:gap-6 w-full max-w-lg py-2">
                  <div>
                    <span className="font-display text-2xl sm:text-3xl text-[#F4F2EE] block leading-none">
                      {activeHero.weight_kg ? `${activeHero.weight_kg} KG` : '0.85 KG'}
                    </span>
                    <span className="text-xs font-mono uppercase tracking-wider text-[#A09FA8] mt-1 block">
                      WEIGHT
                    </span>
                  </div>
                  <div>
                    <span className="font-display text-2xl sm:text-3xl text-[#F4F2EE] block leading-none truncate">
                      {activeHero.material || '8K RESIN'}
                    </span>
                    <span className="text-xs font-mono uppercase tracking-wider text-[#A09FA8] mt-1 block">
                      MATERIAL
                    </span>
                  </div>
                  <div>
                    <span className="font-display text-2xl sm:text-3xl text-[#F4F2EE] block leading-none">
                      {activeHero.height_cm ? `${activeHero.height_cm} CM` : '25 CM'}
                    </span>
                    <span className="text-xs font-mono uppercase tracking-wider text-[#A09FA8] mt-1 block">
                      HEIGHT
                    </span>
                  </div>
                </div>

                {/* Price & BUY NOW Button */}
                <div className="flex items-center gap-6 pt-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-3xl sm:text-4xl font-bold text-[#F4F2EE]">
                      ${Number(activeHero.price).toFixed(2)}
                    </span>
                    {activeHero.compare_price && activeHero.compare_price > activeHero.price && (
                      <span className="font-mono text-lg text-[#706E7A] line-through">
                        ${Number(activeHero.compare_price).toFixed(2)}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleHeroBuyNow(activeHero)}
                    className="px-8 py-3.5 rounded-xl bg-[#E8A03A] hover:bg-[#F5B942] text-[#0A0A0A] font-display text-xl tracking-wider uppercase transition-all duration-300 shadow-[0_0_25px_rgba(232,160,58,0.4)] hover:scale-105 cursor-pointer flex items-center gap-2"
                  >
                    <span>BUY NOW</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Right Column: Figure Showcase with Energy Polygon Aura & Manga Lightning */}
              <div className="lg:col-span-6 relative flex items-center justify-center min-h-[460px] sm:min-h-[540px]">
                {/* Hexagonal Super Saiyan Energy Aura Backdrop */}
                <div className="absolute w-[320px] sm:w-[420px] h-[360px] sm:h-[460px] saiyan-polygon flex items-center justify-center opacity-90 transition-transform duration-700 hover:rotate-3">
                  {/* Internal Glow */}
                  <div className="w-[94%] h-[94%] saiyan-polygon bg-gradient-to-br from-[#E8A03A] to-[#FFA726] opacity-95" />
                </div>

                {/* Manga Action Lightning Bolt Accents */}
                <div className="absolute -top-4 -left-4 w-12 h-16 manga-bolt opacity-90 hidden sm:block" />
                <div className="absolute -bottom-6 -left-6 w-16 h-20 manga-bolt opacity-80 hidden sm:block" />
                <div className="absolute top-8 -right-4 w-14 h-18 manga-bolt opacity-90 hidden sm:block" />
                <div className="absolute -bottom-4 right-10 w-12 h-14 manga-bolt opacity-70 hidden sm:block" />

                {/* 3D Collectible Figure Image with Parallax Floating */}
                <motion.div
                  initial={{ scale: 0.92, y: 10 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="relative z-10 w-full max-w-[380px] sm:max-w-[460px] aspect-[3/4] flex items-center justify-center cursor-pointer"
                  onClick={() => (window.location.href = `/shop/${activeHero.slug}`)}
                >
                  <img
                    src={heroImgUrl}
                    alt={activeHero.name}
                    className="w-full h-full object-contain filter drop-shadow-[0_20px_40px_rgba(0,0,0,0.9)] hover:scale-105 transition-transform duration-500"
                  />
                </motion.div>

                {/* Numbered Vertical Slide Indicators (01, 02, 03, 04, 05) */}
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex flex-col items-center gap-3 z-20">
                  {heroProducts.map((p, idx) => (
                    <button
                      key={p.id || idx}
                      type="button"
                      onClick={() => setCurrentHeroIndex(idx)}
                      className={`text-xs font-mono font-bold transition-all cursor-pointer ${
                        idx === currentHeroIndex
                          ? 'text-[#E8A03A] scale-125 border-b-2 border-[#E8A03A]'
                          : 'text-[#706E7A] hover:text-[#F4F2EE]'
                      }`}
                    >
                      0{idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION: TOP COLLECTIBLE FIGURES SHELF (BORDERLESS GOKU SAIYAN STYLE)      */}
      {/* ========================================================================= */}
      <section className="py-16 bg-[#0A0A0A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-[#E8A03A] block mb-1">
                LIMITED RESIN RUNS
              </span>
              <h2 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase tracking-wider">
                TOP COLLECTIBLE STATUES
              </h2>
            </div>

            {/* Franchise Tabs */}
            <div className="flex items-center gap-2 mt-4 sm:mt-0 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
              <button
                type="button"
                onClick={() => setActiveSeriesTab('all')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono uppercase font-semibold transition-all cursor-pointer ${
                  activeSeriesTab === 'all'
                    ? 'bg-[#E8A03A] text-[#0A0A0A]'
                    : 'text-[#A09FA8] hover:text-[#F4F2EE]'
                }`}
              >
                All Series
              </button>
              {series.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSeriesTab(s.slug)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono uppercase font-semibold transition-all cursor-pointer ${
                    activeSeriesTab === s.slug
                      ? 'bg-[#E8A03A] text-[#0A0A0A]'
                      : 'text-[#A09FA8] hover:text-[#F4F2EE]'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          {/* Product Cards Grid (Clean & Borderless) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {filteredSeriesProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION: STUDIO ARTISANSHIP & WORLDWIDE AIR DELIVERY                      */}
      {/* ========================================================================= */}
      <section className="py-20 bg-[#0A0A0A] border-t border-[#181818]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#E8A03A]/10 flex items-center justify-center text-[#E8A03A] mb-4">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-display text-2xl text-[#F4F2EE] tracking-wider uppercase">
                8K UV RESIN CASTING
              </h3>
              <p className="text-base text-[#A09FA8] leading-relaxed">
                Every figure is 3D printed with micron-level 8K resin precision, eliminating layer stepping for museum-grade display fidelity.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#E8A03A]/10 flex items-center justify-center text-[#E8A03A] mb-4">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="font-display text-2xl text-[#F4F2EE] tracking-wider uppercase">
                14+ HOURS HAND-PAINTED
              </h3>
              <p className="text-base text-[#A09FA8] leading-relaxed">
                Hand-airbrushed with high-pigment anime lacquer paints, metallic highlights, and gloss finish in dynamic eye sculpts.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#E8A03A]/10 flex items-center justify-center text-[#E8A03A] mb-4">
                <Truck className="w-6 h-6" />
              </div>
              <h3 className="font-display text-2xl text-[#F4F2EE] tracking-wider uppercase">
                WORLDWIDE SHOCKPROOF PACKAGING
              </h3>
              <p className="text-base text-[#A09FA8] leading-relaxed">
                Shipped in custom high-density foam shells with tracked air express delivery directly from our studio workshop to your doorstep.
              </p>
            </div>
          </div>
        </div>
      </section>
    </AppLayout>
  );
};
