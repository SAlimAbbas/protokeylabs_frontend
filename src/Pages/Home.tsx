import React, { useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { AppLayout } from '@/Layouts/AppLayout'
import { ProductCard } from '@/Components/ProductCard'
import { Button } from '@/Components/Button'
import { SectionHeader } from '@/Components/SectionHeader'
import { StarRating } from '@/Components/StarRating'
import { Product, Series, Review, User } from '@/types'
import { Sparkles, Box, Layers, Brush, PackageCheck, ArrowRight, Zap, Shield } from 'lucide-react'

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

  // Hero Scroll Parallax
  const { scrollY } = useScroll();
  const heroRotateY = useTransform(scrollY, [0, 500], [0, 15]);
  const heroScale = useTransform(scrollY, [0, 500], [1, 0.95]);

  const defaultHeroImg =
    heroProduct?.primary_image_url ||
    heroProduct?.images?.[0]?.url ||
    'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80';

  const defaultProducts: Product[] = featuredProducts.length > 0 ? featuredProducts : [
    {
      id: 1,
      name: 'Tanjiro Kamado — Hinokami Kagura',
      slug: 'tanjiro-kamado-hinokami-kagura',
      short_description: 'Hand-painted 25cm resin statue with flame dragon resin effect.',
      description: 'Stunning collectible piece capturing Tanjiro mid-strike.',
      price: 89.99,
      compare_price: 109.99,
      stock_qty: 4,
      low_stock_threshold: 5,
      is_active: true,
      is_featured: true,
      is_new_arrival: false,
      series: { id: 1, name: 'Demon Slayer', slug: 'demon-slayer', accent_color: '#C94040' },
      primary_image_url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 2,
      name: 'Jett — Tailwind Operator',
      slug: 'jett-tailwind-operator',
      short_description: 'Dynamic pose with wind cloud acrylic base.',
      description: 'Hand-painted with vibrant neon wind accents.',
      price: 79.99,
      compare_price: null,
      stock_qty: 7,
      low_stock_threshold: 5,
      is_active: true,
      is_featured: true,
      is_new_arrival: true,
      series: { id: 2, name: 'Valorant', slug: 'valorant', accent_color: '#5B9CF6' },
      primary_image_url: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 3,
      name: 'Anby Demara — Electric Stunner',
      slug: 'anby-demara-electric-stunner',
      short_description: 'Precision resin figure with translucent lightning sword blade.',
      description: 'Crafted with premium matte coat and gloss eyes.',
      price: 94.99,
      compare_price: 115.00,
      stock_qty: 3,
      low_stock_threshold: 5,
      is_active: true,
      is_featured: true,
      is_new_arrival: true,
      series: { id: 3, name: 'Zenless Zone Zero', slug: 'zenless-zone-zero', accent_color: '#4ECDC4' },
      primary_image_url: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 4,
      name: 'Nezuko Kamado — Demon Form Awakening',
      slug: 'nezuko-kamado-awakening',
      short_description: '22cm resin statue with botanical demon vein detailing.',
      description: 'Hand-painted gradients on hair ribbons and bamboo muzzle.',
      price: 84.99,
      compare_price: null,
      stock_qty: 5,
      low_stock_threshold: 5,
      is_active: true,
      is_featured: true,
      is_new_arrival: false,
      series: { id: 1, name: 'Demon Slayer', slug: 'demon-slayer', accent_color: '#C94040' },
      primary_image_url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
    },
  ];

  const collectorLetters = 'COLLECTORS'.split('');

  const filteredSeriesProducts =
    activeSeriesTab === 'all'
      ? defaultProducts
      : defaultProducts.filter(
          (p) =>
            p.series?.slug === activeSeriesTab ||
            p.series?.name?.toLowerCase().includes(activeSeriesTab)
        );

  return (
    <AppLayout user={user} products={defaultProducts} currentPath="/">
      {/* ========================================================================= */}
      {/* SECTION B: HERO SECTION                                                   */}
      {/* ========================================================================= */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden border-b border-[#2A2A34]/60">
        {/* Ambient Backlight Glow */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#E8A03A]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-[500px] h-[500px] bg-[#E8A03A]/8 rounded-full blur-[140px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Column (55% / 7 cols) */}
            <div className="lg:col-span-7 flex flex-col items-start z-10 space-y-6">
              {/* Eyebrow */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 bg-[#16161C] border border-[#2A2A34] px-3.5 py-1.5 rounded-full"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E8A03A]" />
                <span className="label-upper text-[#E8A03A]">NEW COLLECTION 2025</span>
              </motion.div>

              {/* Title with letter stagger */}
              <div className="flex flex-col">
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                  className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-9xl text-[#F4F2EE] tracking-tight uppercase leading-[0.9]"
                >
                  CRAFTED FOR
                </motion.h1>
                <div className="flex overflow-hidden">
                  {collectorLetters.map((char, index) => (
                    <motion.span
                      key={index}
                      initial={{ y: 80, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{
                        duration: 0.5,
                        delay: 0.3 + index * 0.04,
                        ease: [0.33, 1, 0.68, 1],
                      }}
                      className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-9xl text-[#E8A03A] tracking-tight uppercase leading-[0.9]"
                    >
                      {char}
                    </motion.span>
                  ))}
                </div>
              </div>

              {/* Subtitle */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="font-body text-base sm:text-lg text-[#8A8794] max-w-xl leading-relaxed"
              >
                Hand-painted resin collectible figures with museum-grade acrylic finishes. Limited batch runs sculpted with extreme fidelity. Ships worldwide.
              </motion.p>

              {/* CTA Row */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.8 }}
                className="flex flex-wrap items-center gap-4 pt-2"
              >
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => (window.location.href = '/shop')}
                >
                  Shop Collection <ArrowRight className="w-5 h-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={() => (window.location.href = '/about#process')}
                >
                  View Craft Process
                </Button>
              </motion.div>

              {/* Floating Stat Pills */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 1 }}
                className="flex flex-wrap items-center gap-3 pt-6"
              >
                {[
                  { label: 'Limited Run Figures', icon: Box },
                  { label: '100% Hand-Painted', icon: Brush },
                  { label: 'Worldwide Tracked', icon: Shield },
                ].map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <motion.div
                      key={stat.label}
                      animate={{ y: [0, -6, 0] }}
                      transition={{
                        duration: 3.5,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: i * 0.8,
                      }}
                      className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#16161C]/80 border border-[#2A2A34] text-xs font-semibold text-[#F4F2EE] backdrop-blur-md"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#E8A03A]" />
                      <span>{stat.label}</span>
                    </motion.div>
                  );
                })}
              </motion.div>
            </div>

            {/* Right Column (45% / 5 cols) Figure Showcase */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              {/* Radial Spotlight */}
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_40%,rgba(232,160,58,0.2)_0%,transparent_70%)] pointer-events-none" />

              {/* Decorative Lightning Glyphs */}
              <div className="absolute -top-6 right-6 text-[#E8A03A]/30">
                <Zap className="w-12 h-12" />
              </div>
              <div className="absolute -bottom-4 left-4 text-[#E8A03A]/20">
                <Zap className="w-10 h-10" />
              </div>

              {/* Hero Figure Image */}
              <motion.div
                style={{ rotateY: heroRotateY, scale: heroScale }}
                className="relative z-10 w-full max-w-[480px] aspect-[4/5] flex items-center justify-center p-4"
              >
                <img
                  src={defaultHeroImg}
                  alt="Featured Tanjiro Figure"
                  className="w-full h-full object-contain filter drop-shadow-[0_25px_45px_rgba(0,0,0,0.9)] transition-transform duration-700 hover:scale-105"
                />
              </motion.div>

              {/* Vertical Series Indicator (01 - 04) */}
              <div className="hidden lg:flex flex-col items-center gap-3 absolute -right-6 top-1/2 -translate-y-1/2 font-mono text-[10px] text-[#8A8794]">
                {['01', '02', '03', '04'].map((dot, idx) => (
                  <span
                    key={dot}
                    className={`transition-colors ${
                      idx === 0 ? 'text-[#E8A03A] font-bold scale-110' : 'text-[#5C5A66]'
                    }`}
                  >
                    {dot}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION C: TRUST MARQUEE                                                  */}
      {/* ========================================================================= */}
      <div className="h-14 bg-[#16161C] border-y border-[#2A2A34] overflow-hidden flex items-center relative select-none">
        <div className="flex whitespace-nowrap animate-[marquee_35s_linear_infinite] hover:[animation-play-state:paused]">
          {[1, 2].map((repeat) => (
            <span
              key={repeat}
              className="text-xs font-semibold uppercase tracking-[0.25em] text-[#E8A03A] mx-4 flex items-center gap-4"
            >
              <span>RESIN PRINTED</span>
              <span>✦</span>
              <span>HAND PAINTED</span>
              <span>✦</span>
              <span>LIMITED EDITIONS</span>
              <span>✦</span>
              <span>WORLDWIDE SHIPPING</span>
              <span>✦</span>
              <span>CUSTOM ORDERS OPEN</span>
              <span>✦</span>
              <span>DEMON SLAYER</span>
              <span>✦</span>
              <span>VALORANT</span>
              <span>✦</span>
              <span>ZZZ FIGURES</span>
              <span>✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION D: FEATURED COLLECTION                                            */}
      {/* ========================================================================= */}
      <section className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <SectionHeader
            eyebrow="THE COLLECTION"
            title="EVERY FIGURE, A STORY"
            subtitle="Explore our hand-painted artisan statues sculpted with 0.05mm resin precision."
            className="mb-0"
          />
          <a
            href="/shop"
            className="text-xs uppercase font-semibold tracking-wider text-[#E8A03A] hover:text-[#F4F2EE] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            View All Figures <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {defaultProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION E: HOW IT'S MADE (PROCESS STRIP)                                   */}
      {/* ========================================================================= */}
      <section className="py-20 bg-[#16161C] border-y border-[#2A2A34] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="THE CRAFT"
            title="HOW IT'S MADE"
            subtitle="From digital polygon to hand-painted reality on your shelf."
            align="center"
          />

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative mt-12">
            {[
              {
                step: '01',
                title: '3D Design',
                icon: Box,
                desc: 'Sculpted digitally, refined for print tolerance and dynamic anime poses.',
              },
              {
                step: '02',
                title: 'Resin Printing',
                icon: Layers,
                desc: '8K UV resin printing at 0.05mm micro layer heights for flawless edges.',
              },
              {
                step: '03',
                title: 'Hand Painting',
                icon: Brush,
                desc: 'Multi-layer acrylic washes, airbrush shading, and hand-detailed eyes.',
              },
              {
                step: '04',
                title: 'QC & Worldwide Ship',
                icon: PackageCheck,
                desc: 'Inspected under magnifying lamps, padded with protective foam, and shipped.',
              },
            ].map((step, idx) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.step}
                  className="bg-[#12121A] border border-[#2A2A34] rounded-2xl p-6 relative flex flex-col justify-between group hover:border-[#E8A03A]/50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-[#E8A03A]/10 border border-[#E8A03A]/30 flex items-center justify-center text-[#E8A03A] group-hover:scale-110 transition-transform">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="font-mono text-2xl font-bold text-[#5C5A66] group-hover:text-[#E8A03A] transition-colors">
                      {step.step}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-base text-[#F4F2EE] mb-2">{step.title}</h4>
                    <p className="text-xs text-[#8A8794] leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION F: BROWSE BY SERIES                                               */}
      {/* ========================================================================= */}
      <section className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="FRANCHISES"
          title="BROWSE BY SERIES"
          subtitle="Select your universe. Every collection captures signature character energy."
        />

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-[#2A2A34] pb-4 mb-10 overflow-x-auto scrollbar-none">
          {[
            { id: 'all', label: 'All Series' },
            { id: 'demon-slayer', label: 'Demon Slayer' },
            { id: 'valorant', label: 'Valorant' },
            { id: 'zenless-zone-zero', label: 'Zenless Zone Zero' },
          ].map((tab) => {
            const isActive = activeSeriesTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSeriesTab(tab.id)}
                className={`relative px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#E8A03A] text-[#0E0E12] shadow-[0_0_15px_rgba(232,160,58,0.4)]'
                    : 'bg-[#16161C] border border-[#2A2A34] text-[#8A8794] hover:text-[#F4F2EE]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Series Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredSeriesProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION G: SOCIAL PROOF / REVIEWS                                         */}
      {/* ========================================================================= */}
      <section className="py-20 bg-[#12121A] border-y border-[#2A2A34]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="COLLECTOR PRAISE"
            title="TRUSTED BY COLLECTORS"
            subtitle="Verified reviews from passionate anime and gaming figure enthusiasts."
            align="center"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            {[
              {
                name: 'Vikram S.',
                location: 'Mumbai, India',
                rating: 5,
                title: 'The detail on Tanjiro is unreal',
                comment:
                  'The flame effects are semi-translucent and the eye paint is crystal clear. Arrived safely double-boxed. Absolutely buying again!',
                figure: 'Tanjiro Kamado Figure',
              },
              {
                name: 'Alex R.',
                location: 'California, USA',
                rating: 5,
                title: 'Cleanest Jett statue on the market',
                comment:
                  'Tracking was updated the whole way to the US. Paint finish is matte and smooth. 10/10 craftsmanship.',
                figure: 'Jett Valorant Figure',
              },
              {
                name: 'Elena K.',
                location: 'Berlin, Germany',
                rating: 5,
                title: 'Custom commission was beyond expectations',
                comment:
                  'I ordered a custom pose and the team sent progress photos during painting. Arrived in perfect condition.',
                figure: 'Custom Commission Figure',
              },
            ].map((review, idx) => (
              <div
                key={idx}
                className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <StarRating rating={review.rating} size="sm" />
                  <h4 className="font-semibold text-sm text-[#F4F2EE]">"{review.title}"</h4>
                  <p className="text-xs text-[#8A8794] leading-relaxed">{review.comment}</p>
                </div>

                <div className="pt-4 mt-6 border-t border-[#2A2A34] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#E8A03A] text-[#0E0E12] font-bold text-xs flex items-center justify-center">
                      {review.name.charAt(0)}
                    </div>
                    <div>
                      <span className="block text-xs font-semibold text-[#F4F2EE]">{review.name}</span>
                      <span className="block text-[10px] text-[#8A8794]">{review.location}</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-[#E8A03A] font-semibold">{review.figure}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION H: CUSTOM ORDERS CTA                                              */}
      {/* ========================================================================= */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-[#16161C] border-l-4 border-l-[#E8A03A] border border-[#2A2A34] p-8 sm:p-14 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="label-upper text-[#E8A03A]">CUSTOM COMMISSIONS</span>
              <h3 className="font-display text-4xl sm:text-5xl text-[#F4F2EE] tracking-wide uppercase">
                GOT A CHARACTER IN MIND?
              </h3>
              <p className="text-sm text-[#8A8794] leading-relaxed max-w-lg">
                Send us your character reference, pose concept, and size preference. We will 3D sculpt, resin print, hand paint, and ship it anywhere in the world.
              </p>
              <div className="pt-4">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => (window.location.href = '/custom-order')}
                >
                  Request Custom Figure <ArrowRight className="w-5 h-5" />
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=400&auto=format&fit=crop&q=80',
                'https://images.unsplash.com/photo-1563089145-599997674d42?w=400&auto=format&fit=crop&q=80',
                'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=400&auto=format&fit=crop&q=80',
                'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&auto=format&fit=crop&q=80',
              ].map((img, i) => (
                <div
                  key={i}
                  className="aspect-square bg-[#12121A] rounded-xl overflow-hidden border border-[#2A2A34] p-2 flex items-center justify-center hover:border-[#E8A03A] transition-colors"
                >
                  <img src={img} alt="Custom work preview" className="w-full h-full object-contain" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </AppLayout>
  );
};
