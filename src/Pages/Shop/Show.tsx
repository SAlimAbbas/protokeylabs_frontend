import React, { useState } from 'react'
import { motion } from 'framer-motion'
import * as Accordion from '@radix-ui/react-accordion'
import { AppLayout } from '@/Layouts/AppLayout'
import { ImageGallery } from '@/Components/ImageGallery'
import { Breadcrumb } from '@/Components/Breadcrumb'
import { Badge } from '@/Components/Badge'
import { StarRating } from '@/Components/StarRating'
import { QuantityStepper } from '@/Components/QuantityStepper'
import { Button } from '@/Components/Button'
import { ProductCard } from '@/Components/ProductCard'
import { SectionHeader } from '@/Components/SectionHeader'
import { Product, Review, ReviewStats, User } from '@/types'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { useUIStore } from '@/stores/ui'
import {
  Heart,
  ShoppingBag,
  Share2,
  Check,
  ChevronDown,
  Truck,
  ShieldCheck,
  Sparkles,
  Box,
} from 'lucide-react'

export interface ShopShowProps {
  product: Product;
  relatedProducts?: Product[];
  reviews?: Review[];
  reviewStats?: ReviewStats;
  user?: User | null;
}

export const ShopShow: React.FC<ShopShowProps> = ({
  product,
  relatedProducts = [],
  reviews = [],
  reviewStats,
  user,
}) => {
  const [qty, setQty] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Review Form state
  const [userRating, setUserRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewBody, setReviewBody] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const addItem = useCartStore((state) => state.addItem);
  const { toggle, isWishlisted } = useWishlistStore();
  const { addToast, openCartDrawer } = useUIStore();

  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = () => {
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
      qty,
      stock_qty: product.stock_qty,
      series: product.series?.name || 'Resin Figure',
    });

    setIsAdded(true);
    addToast({
      type: 'success',
      title: 'Added to Cart',
      message: `${qty}× ${product.name} added to your cart.`,
    });
    openCartDrawer();

    setTimeout(() => {
      setIsAdded(false);
    }, 1500);
  };

  const handleWishlistToggle = () => {
    toggle(product.id);
    addToast({
      type: 'info',
      title: wishlisted ? 'Removed from Wishlist' : 'Saved to Wishlist',
      message: `${product.name} ${wishlisted ? 'removed from' : 'added to'} your wishlist.`,
    });
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      addToast({
        type: 'info',
        title: 'Link Copied',
        message: 'Product link copied to clipboard.',
      });
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBody.trim()) return;
    setReviewSubmitted(true);
    addToast({
      type: 'success',
      title: 'Review Submitted',
      message: 'Thank you for reviewing! Your feedback is under review.',
    });
  };

  const isOnSale = product.compare_price && product.compare_price > product.price;
  const savings = isOnSale ? Number(product.compare_price! - product.price).toFixed(2) : '0';

  const defaultReviews: Review[] = reviews.length > 0 ? reviews : [
    {
      id: 1,
      user_id: 1,
      user: { name: 'Aarav M.' },
      rating: 5,
      title: 'Breathtaking finish and paint precision',
      body: 'I collected many resin statues but the hand-painted gloss in the eyes and sharp blade highlights make this the centerpiece of my display cabinet.',
      created_at: '2025-08-10',
      admin_reply: 'Thank you so much Aarav! We spend 14+ hours hand detailing every piece.',
    },
    {
      id: 2,
      user_id: 2,
      user: { name: 'Danielle K.' },
      rating: 5,
      title: 'Packaged with extreme care',
      body: 'Shipped all the way to Canada without a single scratch. Custom foam cutouts protected all the fragile resin hair points.',
      created_at: '2025-08-04',
    },
  ];

  return (
    <AppLayout user={user} currentPath={`/shop/${product.slug}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14">
        {/* Breadcrumb */}
        <div className="mb-8">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Shop', href: '/shop' },
              {
                label: product.series?.name || 'Figures',
                href: `/shop?series=${product.series?.slug || ''}`,
              },
              { label: product.name },
            ]}
          />
        </div>

        {/* 2-Column Product Detail Layout (60/40) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Image Gallery (7 cols / ~60%) */}
          <div className="lg:col-span-7">
            <ImageGallery images={product.images} productName={product.name} />
          </div>

          {/* Right Column: Product Information & Buy Actions (5 cols / ~40%) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Series Pill & Title */}
            <div className="space-y-2">
              <Badge variant="series" series={product.series?.name || 'Resin Figure'} />
              <h1 className="font-display text-4xl sm:text-5xl text-[#F4F2EE] tracking-wide uppercase leading-tight">
                {product.name}
              </h1>

              {/* Rating row */}
              <div className="flex items-center gap-2 pt-1">
                <StarRating rating={reviewStats?.average || 5.0} count={reviewStats?.count || 2} />
                <a
                  href="#reviews"
                  className="text-xs text-[#8A8794] hover:text-[#E8A03A] underline transition-colors"
                >
                  Read Reviews
                </a>
              </div>
            </div>

            {/* Price Block */}
            <div className="p-4 rounded-2xl bg-[#16161C] border border-[#2A2A34] flex items-center justify-between">
              <div className="flex items-baseline gap-3">
                {isOnSale ? (
                  <>
                    <span className="font-mono text-3xl font-bold text-[#E8A03A]">
                      ${Number(product.price).toFixed(2)}
                    </span>
                    <span className="font-mono text-base text-[#8A8794] line-through">
                      ${Number(product.compare_price).toFixed(2)}
                    </span>
                  </>
                ) : (
                  <span className="font-mono text-3xl font-bold text-[#F4F2EE]">
                    ${Number(product.price).toFixed(2)}
                  </span>
                )}
              </div>

              {isOnSale && (
                <span className="bg-[#4CAF7D]/20 text-[#4CAF7D] border border-[#4CAF7D]/40 font-mono text-xs font-bold px-3 py-1 rounded-full">
                  Save ${savings}
                </span>
              )}
            </div>

            {/* Specs Row */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-[#12121A] border border-[#2A2A34] rounded-xl p-3 text-center">
                <span className="text-[10px] uppercase font-semibold text-[#8A8794] block">
                  Weight
                </span>
                <span className="font-mono font-bold text-sm text-[#F4F2EE]">
                  {product.weight_kg || '0.85'} KG
                </span>
              </div>
              <div className="bg-[#12121A] border border-[#2A2A34] rounded-xl p-3 text-center">
                <span className="text-[10px] uppercase font-semibold text-[#8A8794] block">
                  Material
                </span>
                <span className="font-mono font-bold text-sm text-[#F4F2EE] truncate block">
                  {product.material || 'UV Resin'}
                </span>
              </div>
              <div className="bg-[#12121A] border border-[#2A2A34] rounded-xl p-3 text-center">
                <span className="text-[10px] uppercase font-semibold text-[#8A8794] block">
                  Height
                </span>
                <span className="font-mono font-bold text-sm text-[#F4F2EE]">
                  {product.height_cm || '25'} CM
                </span>
              </div>
            </div>

            {/* Stock Urgency Indicator */}
            {product.stock_qty <= 10 && product.stock_qty > 0 && (
              <div className="flex items-center gap-2 text-xs font-semibold text-[#FF7A7A] bg-[#C94040]/10 border border-[#C94040]/30 px-3.5 py-2 rounded-xl">
                <span className="w-2 h-2 rounded-full bg-[#C94040] animate-ping" />
                <span>🔥 Only {product.stock_qty} left in stock — ships in 2-3 business days</span>
              </div>
            )}

            {/* Quantity Stepper & Buy Actions */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#8A8794]">
                  Quantity
                </span>
                <QuantityStepper
                  qty={qty}
                  max={product.stock_qty}
                  onChange={(newQ) => setQty(newQ)}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleAddToCart}
                  disabled={product.stock_qty <= 0}
                  className="w-full text-base py-4"
                >
                  {isAdded ? (
                    <>
                      <Check className="w-5 h-5" /> Added to Shelf
                    </>
                  ) : product.stock_qty <= 0 ? (
                    'Sold Out'
                  ) : (
                    <>
                      <ShoppingBag className="w-5 h-5" /> Add to Cart — $
                      {(product.price * qty).toFixed(2)}
                    </>
                  )}
                </Button>

                <div className="flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={handleWishlistToggle}
                    className="flex-1"
                  >
                    <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#E8A03A]' : ''}`} />
                    {wishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
                  </Button>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="p-3 bg-[#16161C] border border-[#2A2A34] hover:border-[#E8A03A] text-[#8A8794] hover:text-[#F4F2EE] rounded-xl transition-colors cursor-pointer"
                    aria-label="Share product"
                  >
                    {copiedLink ? <Check className="w-4 h-4 text-[#4CAF7D]" /> : <Share2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Accordions */}
            <Accordion.Root type="multiple" className="border-t border-[#2A2A34] pt-4 space-y-2">
              <Accordion.Item value="details" className="border border-[#2A2A34] rounded-xl overflow-hidden">
                <Accordion.Header>
                  <Accordion.Trigger className="w-full flex items-center justify-between p-4 bg-[#16161C] text-xs font-semibold uppercase tracking-wider text-[#F4F2EE] hover:text-[#E8A03A] transition-colors cursor-pointer group">
                    <span>Product Details & Craft</span>
                    <ChevronDown className="w-4 h-4 text-[#8A8794] transition-transform group-data-[state=open]:rotate-180" />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="p-4 bg-[#12121A] text-xs text-[#8A8794] leading-relaxed space-y-2">
                  <p>{product.description || product.short_description}</p>
                  <p>
                    Every figure is individually cured with UV resin, primed, and hand-painted with professional-grade acrylic lacquers. Sealed with a scratch-resistant matte varnish and gloss highlights on eyes and weapons.
                  </p>
                </Accordion.Content>
              </Accordion.Item>

              <Accordion.Item value="shipping" className="border border-[#2A2A34] rounded-xl overflow-hidden">
                <Accordion.Header>
                  <Accordion.Trigger className="w-full flex items-center justify-between p-4 bg-[#16161C] text-xs font-semibold uppercase tracking-wider text-[#F4F2EE] hover:text-[#E8A03A] transition-colors cursor-pointer group">
                    <span>Worldwide Shipping Info</span>
                    <ChevronDown className="w-4 h-4 text-[#8A8794] transition-transform group-data-[state=open]:rotate-180" />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="p-4 bg-[#12121A] text-xs text-[#8A8794] leading-relaxed space-y-2">
                  <p>• Ships within 2–3 business days from Kanpur, Uttar Pradesh, India.</p>
                  <p>• Worldwide tracked air shipping (7–21 business days depending on destination).</p>
                  <p>• Free shipping automatically applies on all orders over $75.</p>
                </Accordion.Content>
              </Accordion.Item>

              <Accordion.Item value="care" className="border border-[#2A2A34] rounded-xl overflow-hidden">
                <Accordion.Header>
                  <Accordion.Trigger className="w-full flex items-center justify-between p-4 bg-[#16161C] text-xs font-semibold uppercase tracking-wider text-[#F4F2EE] hover:text-[#E8A03A] transition-colors cursor-pointer group">
                    <span>Care Instructions</span>
                    <ChevronDown className="w-4 h-4 text-[#8A8794] transition-transform group-data-[state=open]:rotate-180" />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="p-4 bg-[#12121A] text-xs text-[#8A8794] leading-relaxed space-y-2">
                  <p>• Keep away from prolonged direct sunlight or heat sources.</p>
                  <p>• Clean periodically using a soft dry makeup brush or low-pressure air duster.</p>
                  <p>• Always lift and hold by the base, never by fragile character limbs or hair points.</p>
                </Accordion.Content>
              </Accordion.Item>
            </Accordion.Root>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* REVIEWS SECTION (#reviews)                                                */}
        {/* ========================================================================= */}
        <section id="reviews" className="py-16 sm:py-24 border-t border-[#2A2A34] mt-16 sm:mt-24">
          <SectionHeader
            eyebrow="COLLECTOR VERDICTS"
            title="CUSTOMER REVIEWS"
            subtitle="Verified impressions from fellow figure enthusiasts."
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Reviews Summary & Write Review (5 cols) */}
            <div className="lg:col-span-5 bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center gap-4">
                <span className="font-mono text-5xl font-bold text-[#E8A03A]">
                  {(reviewStats?.average || 5.0).toFixed(1)}
                </span>
                <div>
                  <StarRating rating={reviewStats?.average || 5.0} size="md" />
                  <span className="text-xs text-[#8A8794] block mt-1">
                    Based on {defaultReviews.length} collector reviews
                  </span>
                </div>
              </div>

              {/* Write Review Form */}
              <div className="pt-6 border-t border-[#2A2A34]">
                <h4 className="font-semibold text-sm text-[#F4F2EE] mb-4 uppercase tracking-wider">
                  Write a Review
                </h4>

                {reviewSubmitted ? (
                  <div className="p-4 rounded-xl bg-[#4CAF7D]/15 border border-[#4CAF7D]/30 text-xs text-[#4CAF7D]">
                    ✓ Thank you! Your review has been submitted for moderation.
                  </div>
                ) : (
                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    <div>
                      <span className="text-xs text-[#8A8794] font-semibold block mb-1">
                        Your Rating
                      </span>
                      <StarRating
                        rating={userRating}
                        interactive
                        onChange={(r) => setUserRating(r)}
                      />
                    </div>

                    <input
                      type="text"
                      placeholder="Headline (e.g. Amazing resin details)"
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      required
                      className="w-full bg-[#12121A] text-[#F4F2EE] placeholder-[#5C5A66] text-xs rounded-lg border border-[#2A2A34] focus:border-[#E8A03A] p-3 outline-none"
                    />

                    <textarea
                      rows={3}
                      placeholder="Share your impressions on the paint job, sculpt, and packaging..."
                      value={reviewBody}
                      onChange={(e) => setReviewBody(e.target.value)}
                      required
                      className="w-full bg-[#12121A] text-[#F4F2EE] placeholder-[#5C5A66] text-xs rounded-lg border border-[#2A2A34] focus:border-[#E8A03A] p-3 outline-none resize-none"
                    />

                    <Button type="submit" variant="primary" size="sm" className="w-full">
                      Submit Review
                    </Button>
                  </form>
                )}
              </div>
            </div>

            {/* Reviews List (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              {defaultReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#E8A03A] text-[#0E0E12] font-bold text-xs flex items-center justify-center">
                        {rev.user?.name?.charAt(0) || 'C'}
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-[#F4F2EE] block">
                          {rev.user?.name || 'Collector'}
                        </span>
                        <span className="text-[10px] text-[#8A8794] font-mono">{rev.created_at}</span>
                      </div>
                    </div>
                    <StarRating rating={rev.rating} size="sm" />
                  </div>

                  <h5 className="text-sm font-semibold text-[#F4F2EE]">{rev.title}</h5>
                  <p className="text-xs text-[#8A8794] leading-relaxed">{rev.body}</p>

                  {/* Admin Reply */}
                  {rev.admin_reply && (
                    <div className="mt-3 p-3 rounded-xl bg-[#12121A] border-l-2 border-l-[#E8A03A] border border-[#2A2A34] text-xs text-[#8A8794] space-y-1">
                      <span className="text-[11px] font-semibold text-[#E8A03A] uppercase tracking-wider block">
                        ProtoKeyLabs Replied:
                      </span>
                      <p>{rev.admin_reply}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* RELATED PRODUCTS                                                          */}
        {/* ========================================================================= */}
        {relatedProducts.length > 0 && (
          <section className="py-16 sm:py-24 border-t border-[#2A2A34]">
            <SectionHeader
              eyebrow={`MORE FROM ${product.series?.name?.toUpperCase() || 'COLLECTION'}`}
              title="COMPLETE YOUR SHELF"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </AppLayout>
  );
};
