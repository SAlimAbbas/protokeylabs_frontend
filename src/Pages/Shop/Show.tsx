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
import { Product, ProductVariation, Review, ReviewStats, User } from '@/types'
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
  Layers,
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
  // Scale Variations Handling
  const defaultVar =
    product.variations?.find((v) => v.is_default) ||
    product.variations?.[0] ||
    null;

  const [selectedVariation, setSelectedVariation] = useState<ProductVariation | null>(defaultVar);
  const [qty, setQty] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Dynamic calculated attributes based on selected scale
  const currentPrice = selectedVariation ? Number(selectedVariation.price) : Number(product.price);
  const currentComparePrice = selectedVariation?.compare_price
    ? Number(selectedVariation.compare_price)
    : product.compare_price
    ? Number(product.compare_price)
    : null;
  const currentHeight = selectedVariation?.height_cm || product.height_cm || 25.0;
  const currentStock = selectedVariation ? selectedVariation.stock_qty : product.stock_qty;
  const currentScale = selectedVariation?.scale || '1/6';

  const isOnSale = currentComparePrice !== null && currentComparePrice > currentPrice;
  const savings = isOnSale ? Number(currentComparePrice! - currentPrice).toFixed(2) : '0';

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
    if (currentStock <= 0) return;

    const primaryImg =
      product.primary_image_url ||
      product.images?.[0]?.url ||
      'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80';

    addItem({
      product_id: product.id,
      variation_id: selectedVariation?.id,
      scale: currentScale,
      height_cm: currentHeight,
      name: `${product.name} [${currentScale} Scale]`,
      slug: product.slug,
      image: primaryImg,
      price: currentPrice,
      compare_price: currentComparePrice,
      qty,
      stock_qty: currentStock,
      series: product.series?.name || 'Resin Figure',
    });

    setIsAdded(true);
    addToast({
      type: 'success',
      title: 'Added to Cart',
      message: `${qty}× ${product.name} (${currentScale} Scale) added to your cart.`,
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
  ];

  return (
    <AppLayout user={user}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            { label: 'Shop', href: '/shop' },
            ...(product.series ? [{ label: product.series.name, href: `/shop?series=${product.series.slug}` }] : []),
            { label: product.name },
          ]}
        />

        {/* Top Product Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mt-6">
          {/* Left Column: Image & Video Gallery */}
          <div className="lg:col-span-7">
            <ImageGallery images={product.images} productName={product.name} />
          </div>

          {/* Right Column: Figure Details & Purchase */}
          <div className="lg:col-span-5 flex flex-col space-y-6">
            <div>
              <Badge variant="series" series={product.series?.name || 'Resin Figure'} />
              <h1 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] tracking-wide uppercase leading-tight mt-2">
                {product.name}
              </h1>

              {/* Rating row */}
              <div className="flex items-center gap-2 pt-2">
                <StarRating rating={reviewStats?.average || 5.0} count={reviewStats?.count || 2} />
                <a
                  href="#reviews"
                  className="text-xs text-[#8A8794] hover:text-[#E8A03A] underline transition-colors"
                >
                  Read Reviews
                </a>
              </div>
            </div>

            {/* Dynamic Price Block */}
            <div className="p-4 rounded-2xl bg-[#16161C] border border-[#2A2A34] flex items-center justify-between">
              <div className="flex items-baseline gap-3">
                {isOnSale ? (
                  <>
                    <span className="font-mono text-3xl font-bold text-[#E8A03A]">
                      ${currentPrice.toFixed(2)}
                    </span>
                    <span className="font-mono text-base text-[#8A8794] line-through">
                      ${currentComparePrice?.toFixed(2)}
                    </span>
                  </>
                ) : (
                  <span className="font-mono text-3xl font-bold text-[#F4F2EE]">
                    ${currentPrice.toFixed(2)}
                  </span>
                )}
              </div>

              {isOnSale && (
                <span className="bg-[#4CAF7D]/20 text-[#4CAF7D] border border-[#4CAF7D]/40 font-mono text-xs font-bold px-3 py-1 rounded-full">
                  Save ${savings}
                </span>
              )}
            </div>

            {/* Interactive Scale & Height Selector */}
            {product.variations && product.variations.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#8A8794] flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#E8A03A]" />
                    Select Scale & Height:
                  </span>
                  <span className="text-xs font-mono text-[#E8A03A]">
                    {selectedVariation?.scale_label || `${currentScale} Scale (${currentHeight} cm)`}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {product.variations.map((v) => {
                    const isSelected = selectedVariation?.id === v.id || selectedVariation?.scale === v.scale;
                    return (
                      <button
                        key={v.id || v.scale}
                        type="button"
                        onClick={() => setSelectedVariation(v)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#E8A03A]/10 border-[#E8A03A] shadow-[0_0_15px_rgba(232,160,58,0.15)]'
                            : 'bg-[#16161C] border-[#2A2A34] hover:border-[#3A3A48] text-[#8A8794]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-sm font-bold font-mono ${isSelected ? 'text-[#E8A03A]' : 'text-[#F4F2EE]'}`}>
                            {v.scale} Scale
                          </span>
                          {isSelected && <span className="w-2 h-2 rounded-full bg-[#E8A03A]" />}
                        </div>
                        <div className="text-[11px] text-[#8A8794] font-mono">
                          ~{v.height_cm || 25} cm
                        </div>
                        <div className={`text-xs font-mono font-semibold mt-1.5 ${isSelected ? 'text-[#F4F2EE]' : 'text-[#8A8794]'}`}>
                          ${Number(v.price).toFixed(2)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Figure Physical Specs */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-[#12121A] border border-[#2A2A34] rounded-xl p-3 text-center">
                <span className="text-[10px] uppercase font-semibold text-[#8A8794] block">
                  Scale
                </span>
                <span className="font-mono font-bold text-sm text-[#E8A03A]">
                  {currentScale}
                </span>
              </div>
              <div className="bg-[#12121A] border border-[#2A2A34] rounded-xl p-3 text-center">
                <span className="text-[10px] uppercase font-semibold text-[#8A8794] block">
                  Material
                </span>
                <span className="font-mono font-bold text-sm text-[#F4F2EE] truncate block">
                  {product.material || '8K UV Resin'}
                </span>
              </div>
              <div className="bg-[#12121A] border border-[#2A2A34] rounded-xl p-3 text-center">
                <span className="text-[10px] uppercase font-semibold text-[#8A8794] block">
                  Height
                </span>
                <span className="font-mono font-bold text-sm text-[#F4F2EE]">
                  {currentHeight} CM
                </span>
              </div>
            </div>

            {/* Stock Urgency Indicator */}
            {currentStock <= 10 && currentStock > 0 && (
              <div className="flex items-center gap-2 text-xs font-semibold text-[#FF7A7A] bg-[#C94040]/10 border border-[#C94040]/30 px-3.5 py-2 rounded-xl">
                <span className="w-2 h-2 rounded-full bg-[#C94040] animate-ping" />
                <span>🔥 Only {currentStock} left in stock for this scale — ships in 2-3 business days</span>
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
                  max={currentStock}
                  onChange={(newQ) => setQty(newQ)}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleAddToCart}
                  disabled={currentStock <= 0}
                  className="w-full text-base py-4 shadow-[0_0_20px_rgba(232,160,58,0.25)]"
                >
                  {isAdded ? (
                    <span className="flex items-center gap-2">
                      <Check className="w-5 h-5 text-[#0E0E12]" /> Added to Cart!
                    </span>
                  ) : currentStock <= 0 ? (
                    'Out of Stock for Selected Scale'
                  ) : (
                    <span className="flex items-center gap-2">
                      <ShoppingBag className="w-5 h-5" /> Add {currentScale} Scale to Cart — ${ (currentPrice * qty).toFixed(2) }
                    </span>
                  )}
                </Button>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    size="md"
                    onClick={handleWishlistToggle}
                    className="flex-1 py-3"
                  >
                    <Heart
                      className={`w-4 h-4 mr-2 ${
                        wishlisted ? 'fill-[#C94040] text-[#C94040]' : 'text-[#8A8794]'
                      }`}
                    />
                    {wishlisted ? 'Wishlisted' : 'Save to Wishlist'}
                  </Button>

                  <Button
                    variant="ghost"
                    size="md"
                    onClick={handleShare}
                    className="px-4 py-3"
                  >
                    {copiedLink ? (
                      <Check className="w-4 h-4 text-[#4CAF7D]" />
                    ) : (
                      <Share2 className="w-4 h-4 text-[#8A8794]" />
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {/* Value Props & Shipping details */}
            <div className="border-t border-[#2A2A34] pt-6 space-y-3">
              <div className="flex items-center gap-3 text-xs text-[#8A8794]">
                <Truck className="w-4 h-4 text-[#E8A03A] shrink-0" />
                <span>Complimentary custom foam shockproof packaging included.</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-[#8A8794]">
                <ShieldCheck className="w-4 h-4 text-[#E8A03A] shrink-0" />
                <span>Individually inspected and numbered certificate of authenticity.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Product Accordion & Story */}
        <div className="mt-16 max-w-4xl">
          <SectionHeader
            title="Studio Specifications"
            subtitle="Artisan Craftsmanship & Materials"
          />

          <Accordion.Root type="single" collapsible className="mt-6 space-y-3">
            <Accordion.Item
              value="description"
              className="bg-[#16161C] border border-[#2A2A34] rounded-2xl overflow-hidden"
            >
              <Accordion.Header>
                <Accordion.Trigger className="w-full p-5 flex items-center justify-between text-left font-display text-lg text-[#F4F2EE] hover:text-[#E8A03A] transition-colors group cursor-pointer">
                  <span>Figure Lore & Sculpt Description</span>
                  <ChevronDown className="w-5 h-5 text-[#8A8794] transition-transform duration-300 group-data-[state=open]:rotate-180" />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="p-5 pt-0 text-sm text-[#8A8794] leading-relaxed">
                {product.description}
              </Accordion.Content>
            </Accordion.Item>

            <Accordion.Item
              value="materials"
              className="bg-[#16161C] border border-[#2A2A34] rounded-2xl overflow-hidden"
            >
              <Accordion.Header>
                <Accordion.Trigger className="w-full p-5 flex items-center justify-between text-left font-display text-lg text-[#F4F2EE] hover:text-[#E8A03A] transition-colors group cursor-pointer">
                  <span>Materials & Paintwork Technique</span>
                  <ChevronDown className="w-5 h-5 text-[#8A8794] transition-transform duration-300 group-data-[state=open]:rotate-180" />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="p-5 pt-0 text-sm text-[#8A8794] leading-relaxed space-y-2">
                <p>• Sculpted at 8K UV Resin precision to eliminate visible layer stepping.</p>
                <p>• Hand-airbrushed with high-pigment acrylic lacquers and UV-resistant top coat.</p>
                <p>• Base features embedded magnetic keyways for effortless assembly without glue.</p>
              </Accordion.Content>
            </Accordion.Item>
          </Accordion.Root>
        </div>

        {/* Customer Reviews Section */}
        <div id="reviews" className="mt-20">
          <SectionHeader
            title="Collector Reviews"
            subtitle="Verified studio collectors from across the globe"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
            <div className="lg:col-span-4 bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 h-fit">
              <div className="text-center pb-6 border-b border-[#2A2A34]">
                <span className="font-mono text-5xl font-bold text-[#E8A03A]">
                  {(reviewStats?.average || 5.0).toFixed(1)}
                </span>
                <div className="flex justify-center mt-2">
                  <StarRating rating={reviewStats?.average || 5.0} />
                </div>
                <span className="text-xs text-[#8A8794] mt-1 block">
                  Based on {defaultReviews.length} verified collector reviews
                </span>
              </div>

              {/* Submit Review Form */}
              <form onSubmit={handleReviewSubmit} className="mt-6 space-y-4">
                <h4 className="font-display text-sm uppercase text-[#F4F2EE]">Leave a Review</h4>
                <div>
                  <label className="text-xs text-[#8A8794] block mb-1">Your Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setUserRating(star)}
                        className={`text-lg cursor-pointer ${
                          star <= userRating ? 'text-[#E8A03A]' : 'text-[#2A2A34]'
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs text-[#8A8794] block mb-1">Review</label>
                  <textarea
                    value={reviewBody}
                    onChange={(e) => setReviewBody(e.target.value)}
                    placeholder="Share your impressions on the paint and packaging..."
                    rows={3}
                    className="w-full bg-[#0E0E12] border border-[#2A2A34] rounded-xl p-3 text-xs text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  />
                </div>
                <Button type="submit" variant="primary" size="sm" className="w-full">
                  {reviewSubmitted ? 'Submitted!' : 'Post Review'}
                </Button>
              </form>
            </div>

            <div className="lg:col-span-8 space-y-4">
              {defaultReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#F4F2EE]">
                      {rev.user?.name || 'Collector'}
                    </span>
                    <StarRating rating={rev.rating} />
                  </div>
                  <h4 className="font-semibold text-sm text-[#F4F2EE]">{rev.title}</h4>
                  <p className="text-xs text-[#8A8794] leading-relaxed">{rev.body}</p>

                  {rev.admin_reply && (
                    <div className="mt-3 p-3 bg-[#0E0E12] border-l-2 border-[#E8A03A] rounded-r-xl text-xs text-[#E8A03A]">
                      <span className="font-bold block text-[10px] uppercase font-mono mb-1">
                        ProtoKeyLabs Studio Artisan:
                      </span>
                      {rev.admin_reply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Related Statues Carousel */}
        {relatedProducts.length > 0 && (
          <div className="mt-24">
            <SectionHeader
              title="More from this Franchise"
              subtitle="Complement your showcase collection"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};
