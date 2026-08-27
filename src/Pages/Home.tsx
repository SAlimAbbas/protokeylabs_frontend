import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AppLayout } from '@/Layouts/AppLayout'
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
  Check,
  Heart,
} from 'lucide-react'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { useUIStore } from '@/stores/ui'

export interface HomeProps {
  heroProduct?: Product;
  featuredProducts?: Product[];
  newArrivals?: Product[];
  series?: Series[];
  testimonials?: Review[];
  user?: User | null;
}

interface CharacterPortal {
  id: number;
  name: string;
  alias: string;
  themeColor: string;
  accentBg: string;
  borderColor: string;
  characterImage: string;
  price: number;
  slug: string;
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
  const [topProductPage, setTopProductPage] = useState<number>(0);

  const addItem = useCartStore((state) => state.addItem);
  const { toggle, isWishlisted } = useWishlistStore();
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

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    if (product.stock_qty <= 0) return;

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

  // Character Portal Sets for the Top Products 4-Card Section (Image 3 Reference)
  const characterPortalPages: CharacterPortal[][] = [
    // Page 1: Z Warriors & Legends
    [
      {
        id: 101,
        name: 'PICCOLO',
        alias: 'Namekian Warrior',
        themeColor: '#8BC34A',
        accentBg: 'from-[#8BC34A]/20 to-[#689F38]/10',
        borderColor: '#8BC34A',
        characterImage: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80',
        price: 89.99,
        slug: 'tanjiro-kamado-hinokami-kagura',
      },
      {
        id: 102,
        name: 'SHIYUE',
        alias: 'Gamma Android 2',
        themeColor: '#00B0FF',
        accentBg: 'from-[#00B0FF]/20 to-[#0091EA]/10',
        borderColor: '#00B0FF',
        characterImage: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
        price: 94.99,
        slug: 'jett-tailwind-operator',
      },
      {
        id: 103,
        name: 'SUPER SAIYAN',
        alias: 'SSJ4 Primal Form',
        themeColor: '#FF1744',
        accentBg: 'from-[#FF1744]/20 to-[#D50000]/10',
        borderColor: '#FF1744',
        characterImage: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
        price: 109.99,
        slug: 'nezuko-kamado-awakening',
      },
      {
        id: 104,
        name: 'SUPER GOKU',
        alias: 'Legendary Super Saiyan',
        themeColor: '#FFD600',
        accentBg: 'from-[#FFD600]/20 to-[#FFAB00]/10',
        borderColor: '#FFD600',
        characterImage: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=600&auto=format&fit=crop&q=80',
        price: 119.99,
        slug: 'anby-demara-electric-stunner',
      },
    ],
    // Page 2: Demon Slayer & Hashira
    [
      {
        id: 201,
        name: 'TANJIRO',
        alias: 'Sun Breathing',
        themeColor: '#C94040',
        accentBg: 'from-[#C94040]/20 to-[#9B1D20]/10',
        borderColor: '#C94040',
        characterImage: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80',
        price: 89.99,
        slug: 'tanjiro-kamado-hinokami-kagura',
      },
      {
        id: 202,
        name: 'NEZUKO',
        alias: 'Demon Awakening',
        themeColor: '#E91E63',
        accentBg: 'from-[#E91E63]/20 to-[#C2185B]/10',
        borderColor: '#E91E63',
        characterImage: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
        price: 84.99,
        slug: 'nezuko-kamado-awakening',
      },
      {
        id: 203,
        name: 'ZENITSU',
        alias: 'Thunderclap Sixfold',
        themeColor: '#FFD600',
        accentBg: 'from-[#FFD600]/20 to-[#FF9800]/10',
        borderColor: '#FFD600',
        characterImage: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=600&auto=format&fit=crop&q=80',
        price: 92.99,
        slug: 'anby-demara-electric-stunner',
      },
      {
        id: 204,
        name: 'RENGOKU',
        alias: 'Flame Hashira',
        themeColor: '#FF5722',
        accentBg: 'from-[#FF5722]/20 to-[#E64A19]/10',
        borderColor: '#FF5722',
        characterImage: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
        price: 114.99,
        slug: 'tanjiro-kamado-hinokami-kagura',
      },
    ],
    // Page 3: Modern Anime & Gaming
    [
      {
        id: 301,
        name: 'JETT',
        alias: 'Tailwind Duelist',
        themeColor: '#5B9CF6',
        accentBg: 'from-[#5B9CF6]/20 to-[#1976D2]/10',
        borderColor: '#5B9CF6',
        characterImage: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
        price: 79.99,
        slug: 'jett-tailwind-operator',
      },
      {
        id: 302,
        name: 'ANBY',
        alias: 'Cunning Hares',
        themeColor: '#4ECDC4',
        accentBg: 'from-[#4ECDC4]/20 to-[#009688]/10',
        borderColor: '#4ECDC4',
        characterImage: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=600&auto=format&fit=crop&q=80',
        price: 94.99,
        slug: 'anby-demara-electric-stunner',
      },
      {
        id: 303,
        name: 'GOJO',
        alias: 'Six Eyes Master',
        themeColor: '#7F5AF0',
        accentBg: 'from-[#7F5AF0]/20 to-[#512DA8]/10',
        borderColor: '#7F5AF0',
        characterImage: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
        price: 119.99,
        slug: 'tanjiro-kamado-hinokami-kagura',
      },
      {
        id: 304,
        name: 'VEGETA',
        alias: 'Prince of All Saiyans',
        themeColor: '#3F51B5',
        accentBg: 'from-[#3F51B5]/20 to-[#1A237E]/10',
        borderColor: '#3F51B5',
        characterImage: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80',
        price: 104.99,
        slug: 'jett-tailwind-operator',
      },
    ],
  ];

  const currentPortals = characterPortalPages[topProductPage] || characterPortalPages[0];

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

                {/* Figure Title in Saiyan Font */}
                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#F4F2EE] tracking-wider uppercase leading-none">
                  {activeHero.name}
                </h1>

                {/* Rating row */}
                <div className="flex items-center gap-3">
                  <StarRating rating={4.9} count={1260} />
                  <span className="text-sm font-mono text-[#A09FA8]">4.9 (1,260 collectors)</span>
                </div>

                {/* Figure Lore Description (16px minimum text) */}
                <p className="text-base text-[#A09FA8] leading-relaxed max-w-xl">
                  {activeHero.short_description || activeHero.description}
                </p>

                {/* 3-Column Physical Specs Grid */}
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
                  <div className="w-[94%] h-[94%] saiyan-polygon bg-gradient-to-br from-[#E8A03A] to-[#FFA726] opacity-95" />
                </div>

                {/* Manga Action Lightning Bolt Accents */}
                <div className="absolute -top-4 -left-4 w-12 h-16 manga-bolt opacity-90 hidden sm:block" />
                <div className="absolute -bottom-6 -left-6 w-16 h-20 manga-bolt opacity-80 hidden sm:block" />
                <div className="absolute top-8 -right-4 w-14 h-18 manga-bolt opacity-90 hidden sm:block" />
                <div className="absolute -bottom-4 right-10 w-12 h-14 manga-bolt opacity-70 hidden sm:block" />

                {/* 3D Collectible Figure Image */}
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
      {/* SECTION: TOP COLLECTIBLE STATUES (WITH MANGA GOLD & CLOUD UI - IMAGE 2)    */}
      {/* ========================================================================= */}
      <section className="relative bg-[#FF9800] text-[#0A0A0A] pt-12 overflow-hidden">
        {/* Top Monochrome Brand Partners Strip */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 border-b border-[#E65100]/20">
          <div className="flex items-center justify-between gap-6 opacity-85 overflow-x-auto pb-2 scrollbar-none">
            <span className="font-display text-2xl tracking-widest uppercase font-bold text-white shrink-0">TOEI ANIMATION</span>
            <span className="font-display text-2xl tracking-widest uppercase font-bold text-white shrink-0">BANDAI NAMCO</span>
            <span className="font-display text-2xl tracking-widest uppercase font-bold text-white shrink-0">SHUEISHA</span>
            <span className="font-display text-2xl tracking-widest uppercase font-bold text-white shrink-0">GOOD SMILE</span>
            <span className="font-display text-2xl tracking-widest uppercase font-bold text-white shrink-0">PROTOKEYLABS</span>
          </div>
        </div>

        {/* Manga Corner Lightning Accents */}
        <div className="absolute top-2 left-2 w-16 h-20 manga-bolt opacity-90 hidden md:block" />
        <div className="absolute top-2 right-2 w-16 h-20 manga-bolt opacity-90 hidden md:block" />

        {/* Section Header & Franchise Filter Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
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

            {/* Franchise Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
              <button
                type="button"
                onClick={() => setActiveSeriesTab('all')}
                className={`px-4 py-2 rounded-xl text-xs font-mono uppercase font-bold transition-all cursor-pointer shadow-md ${
                  activeSeriesTab === 'all'
                    ? 'bg-white text-[#0A0A0A]'
                    : 'bg-[#E65100]/30 text-white hover:bg-white/20'
                }`}
              >
                All Series
              </button>
              {series.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSeriesTab(s.slug)}
                  className={`px-4 py-2 rounded-xl text-xs font-mono uppercase font-bold transition-all cursor-pointer shadow-md ${
                    activeSeriesTab === s.slug
                      ? 'bg-white text-[#0A0A0A]'
                      : 'bg-[#E65100]/30 text-white hover:bg-white/20'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Collectible Statues Grid (Manga Gold Card Style) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {filteredSeriesProducts.map((product) => {
              const wishlisted = isWishlisted(product.id);
              const imgUrl =
                product.primary_image_url ||
                product.images?.[0]?.url ||
                'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80';

              return (
                <div
                  key={product.id}
                  onClick={() => (window.location.href = `/shop/${product.slug}`)}
                  className="group relative rounded-3xl bg-white p-4 shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col justify-between border-2 border-[#FFD54F] hover:scale-105 cursor-pointer"
                >
                  {/* Statue Image Frame */}
                  <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#0A0A0A] mb-3 flex items-center justify-center p-3">
                    <img
                      src={imgUrl}
                      alt={product.name}
                      className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500 filter drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)]"
                    />

                    {/* Series Tag */}
                    {product.series && (
                      <span className="absolute top-2.5 left-2.5 bg-[#FF9800] text-white font-mono text-[9px] font-bold px-2 py-0.5 rounded shadow uppercase">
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
                          type: 'info',
                          title: wishlisted ? 'Removed' : 'Wishlisted',
                          message: `${product.name} ${wishlisted ? 'removed from' : 'saved to'} wishlist.`,
                        });
                      }}
                      className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-[#757575] hover:text-[#E65100] transition-colors cursor-pointer shadow"
                    >
                      <Heart
                        className={`w-4 h-4 ${wishlisted ? 'fill-[#E65100] text-[#E65100]' : ''}`}
                      />
                    </button>
                  </div>

                  {/* Figure Name & Price Info */}
                  <div className="mb-3 px-1">
                    <h3 className="font-display text-lg text-[#0A0A0A] leading-tight line-clamp-1 group-hover:text-[#FF9800] transition-colors">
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
                    onClick={(e) => handleAddToCart(e, product)}
                    className="w-full py-2.5 rounded-xl bg-[#FF9800] hover:bg-[#F57C00] text-white font-display text-sm tracking-wider uppercase flex items-center justify-center gap-1.5 transition-colors shadow-md cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>ADD TO SHELF</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Flying Nimbus Manga Cloud Shape Separator */}
        <div className="relative w-full overflow-hidden leading-none z-10 -mb-1">
          <svg
            className="w-full h-20 sm:h-28 text-[#0A0A0A] fill-current"
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
          >
            <path d="M0,0 C150,90 350,-40 500,50 C650,140 900,-30 1200,60 L1200,120 L0,120 Z" />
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

      {/* ========================================================================= */}
      {/* SECTION: TOP PRODUCTS CHARACTER PORTALS (IMAGE 3 REFERENCE)               */}
      {/* ========================================================================= */}
      <section className="py-20 bg-[#0A0A0A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-10 pb-4 border-b border-[#181818]">
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-8 bg-[#E8A03A] rounded-full" />
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#F4F2EE] uppercase tracking-wider">
                TOP PRODUCTS
              </h2>
            </div>

            <span className="text-xs font-mono text-[#A09FA8] uppercase tracking-widest hidden sm:inline">
              WARRIOR SELECT STAGE
            </span>
          </div>

          {/* 4 Pointed Character Portals Grid (Piccolo, Shiyue, Super Saiyan, Super Goku) */}
          <AnimatePresence mode="wait">
            <motion.div
              key={topProductPage}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8"
            >
              {currentPortals.map((char) => (
                <div
                  key={char.id}
                  onClick={() => (window.location.href = `/shop/${char.slug}`)}
                  className="group relative flex flex-col items-center cursor-pointer select-none transition-transform duration-300 hover:-translate-y-2"
                >
                  {/* Pointed Character Portal Frame (Top Pointed Roof) */}
                  <div
                    className="relative w-full aspect-[3/4] overflow-hidden flex items-end justify-center rounded-t-3xl pt-8 pb-4 px-4 transition-all duration-300"
                    style={{
                      borderTop: `2px solid ${char.borderColor}`,
                      borderLeft: `2px solid ${char.borderColor}`,
                      borderRight: `2px solid ${char.borderColor}`,
                      background: `linear-gradient(180deg, ${char.themeColor}15 0%, #0E0E0E 90%)`,
                      boxShadow: `0 0 25px ${char.themeColor}20`,
                    }}
                  >
                    {/* Glowing Aura Ring */}
                    <div
                      className="absolute w-40 h-40 rounded-full blur-2xl opacity-30 group-hover:opacity-60 transition-opacity"
                      style={{ backgroundColor: char.themeColor }}
                    />

                    {/* Standing Figure Sculpt */}
                    <img
                      src={char.characterImage}
                      alt={char.name}
                      className="relative z-10 max-h-[92%] object-contain filter drop-shadow-[0_15px_25px_rgba(0,0,0,0.9)] group-hover:scale-108 transition-transform duration-500"
                    />

                    {/* Floating Price Tag */}
                    <div className="absolute top-3 right-3 z-20">
                      <span className="font-mono text-xs font-bold text-white bg-[#0A0A0A]/80 px-2 py-0.5 rounded backdrop-blur">
                        ${char.price.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Solid Colored Character Nameplate Banner */}
                  <div
                    className="w-full py-3.5 text-center transition-all duration-300 rounded-b-xl shadow-lg flex items-center justify-center gap-2"
                    style={{
                      backgroundColor: char.themeColor,
                    }}
                  >
                    <span className="font-display text-xl tracking-widest text-[#0A0A0A] font-bold uppercase leading-none">
                      {char.name}
                    </span>
                  </div>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Stylized Anime Bracket Carousel Pagination: [ < ] 1/3 [ > ] */}
          <div className="flex items-center justify-center gap-4 mt-12">
            <button
              type="button"
              onClick={() =>
                setTopProductPage((prev) =>
                  prev === 0 ? characterPortalPages.length - 1 : prev - 1
                )
              }
              className="w-10 h-10 rounded-xl border border-[#E8A03A] text-[#E8A03A] hover:bg-[#E8A03A] hover:text-[#0A0A0A] transition-all flex items-center justify-center font-mono font-bold cursor-pointer"
              aria-label="Previous character page"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <span className="font-mono text-base font-bold text-[#E8A03A] px-2">
              0{topProductPage + 1} / 0{characterPortalPages.length}
            </span>

            <button
              type="button"
              onClick={() =>
                setTopProductPage((prev) => (prev + 1) % characterPortalPages.length)
              }
              className="w-10 h-10 rounded-xl border border-[#E8A03A] text-[#E8A03A] hover:bg-[#E8A03A] hover:text-[#0A0A0A] transition-all flex items-center justify-center font-mono font-bold cursor-pointer"
              aria-label="Next character page"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>
    </AppLayout>
  );
};
