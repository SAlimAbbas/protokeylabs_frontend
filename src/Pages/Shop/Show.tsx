import React, { useState, useEffect } from 'react'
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
import { Product, ProductVariation, Review, ReviewStats, User } from '@/types'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { useUIStore } from '@/stores/ui'
import { customerApi, storefrontApi } from '@/services/api'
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
  const [reviewsList, setReviewsList] = useState<Review[]>(product.reviews || reviews);
  const [userRating, setUserRating] = useState(5);
  const [authorName, setAuthorName] = useState(user?.name || '');
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewBody, setReviewBody] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const addItem = useCartStore((state) => state.addItem);
  const { toggle, isWishlisted } = useWishlistStore();
  const { addToast, openCartDrawer } = useUIStore();

  useEffect(() => {
    if (product?.slug) {
      storefrontApi.recordProductView(product.slug).catch(() => {});
    }
  }, [product?.slug]);

  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = () => {
    if (currentStock <= 0) return;

    const primaryImg =
      product.primary_image_url ||
      product.images?.[0]?.url ||
      '';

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
      title: 'Added to Shelf',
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
    if (typeof window !== 'undefined' && navigator.clipboard) {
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

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBody.trim()) return;
    setIsSubmittingReview(true);

    try {
      await customerApi.submitReview(product.id, {
        rating: userRating,
        title: reviewTitle.trim() || undefined,
        body: reviewBody,
        author_name: authorName || user?.name || 'Collector',
      });

      setReviewSubmitted(true);
      setReviewBody('');
      setReviewTitle('');
      addToast({
        type: 'success',
        title: 'Review Submitted',
        message: 'Thank you for reviewing! Your feedback has been submitted for moderation.',
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Submission Failed',
        message: err?.response?.data?.message || 'Could not post review. Please try again.',
      });
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const approvedReviews: Review[] = reviewsList;
  const approvedCount = reviewStats?.count ?? approvedReviews.length;
  const averageRating = approvedCount > 0 ? (reviewStats?.average ?? 5.0) : 0;

  return (
    <AppLayout user={user}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 bg-[#0A0A0A]">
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
              {product.series && (
                <span
                  className="text-xs font-mono tracking-widest uppercase font-bold"
                  style={{ color: product.series.accent_color || '#E8A03A' }}
                >
                  {product.series.name}
                </span>
              )}
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#F4F2EE] tracking-wider uppercase leading-tight mt-2">
                {product.name}
              </h1>

              {/* Rating row */}
              <div className="flex items-center gap-3 pt-2">
                <StarRating rating={averageRating} count={approvedCount} />
                <a
                  href="#reviews"
                  className="text-sm font-mono text-[#A09FA8] hover:text-[#E8A03A] underline transition-colors"
                >
                  {approvedCount > 0 ? `Read Reviews (${approvedCount})` : 'Be the first to review'}
                </a>
              </div>
            </div>

            {/* Dynamic Price Block (Clean without heavy borders) */}
            <div className="p-5 rounded-2xl bg-[#121212] flex items-center justify-between">
              <div className="flex items-baseline gap-3">
                {isOnSale ? (
                  <>
                    <span className="font-mono text-3xl sm:text-4xl font-bold text-[#E8A03A]">
                      ${currentPrice.toFixed(2)}
                    </span>
                    <span className="font-mono text-lg text-[#706E7A] line-through">
                      ${currentComparePrice?.toFixed(2)}
                    </span>
                  </>
                ) : (
                  <span className="font-mono text-3xl sm:text-4xl font-bold text-[#F4F2EE]">
                    ${currentPrice.toFixed(2)}
                  </span>
                )}
              </div>

              {isOnSale && (
                <span className="bg-[#E8A03A]/15 text-[#E8A03A] font-mono text-xs font-bold px-3 py-1 rounded-full border border-[#E8A03A]/30">
                  Save ${savings}
                </span>
              )}
            </div>

            {/* Interactive Scale & Height Selector */}
            {product.variations && product.variations.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-mono uppercase tracking-wider text-[#A09FA8] flex items-center gap-1.5 font-semibold">
                    <Layers className="w-4 h-4 text-[#E8A03A]" />
                    Select Scale & Height:
                  </span>
                  <span className="text-sm font-mono text-[#E8A03A] font-bold">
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
                        className={`p-3 rounded-xl text-left transition-all cursor-pointer border ${
                          isSelected
                            ? 'bg-[#E8A03A]/10 border-[#E8A03A] shadow-[0_0_15px_rgba(232,160,58,0.2)]'
                            : 'bg-[#121212] border-[#222222] hover:border-[#333333] text-[#A09FA8]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-base font-display tracking-wider ${isSelected ? 'text-[#E8A03A]' : 'text-[#F4F2EE]'}`}>
                            {v.scale} Scale
                          </span>
                          {isSelected && <span className="w-2 h-2 rounded-full bg-[#E8A03A]" />}
                        </div>
                        <div className="text-xs text-[#A09FA8] font-mono">
                          ~{v.height_cm || 25} cm
                        </div>
                        <div className={`text-sm font-mono font-bold mt-1 ${isSelected ? 'text-[#F4F2EE]' : 'text-[#A09FA8]'}`}>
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
              <div className="bg-[#121212] rounded-xl p-3 text-center">
                <span className="text-xs uppercase font-mono font-semibold text-[#A09FA8] block">
                  Scale
                </span>
                <span className="font-display text-xl text-[#E8A03A] block mt-0.5">
                  {currentScale}
                </span>
              </div>
              <div className="bg-[#121212] rounded-xl p-3 text-center">
                <span className="text-xs uppercase font-mono font-semibold text-[#A09FA8] block">
                  Material
                </span>
                <span className="font-display text-xl text-[#F4F2EE] block mt-0.5 truncate">
                  {product.material || '8K RESIN'}
                </span>
              </div>
              <div className="bg-[#121212] rounded-xl p-3 text-center">
                <span className="text-xs uppercase font-mono font-semibold text-[#A09FA8] block">
                  Height
                </span>
                <span className="font-display text-xl text-[#F4F2EE] block mt-0.5">
                  {currentHeight} CM
                </span>
              </div>
            </div>

            {/* Stock Urgency Indicator */}
            {currentStock <= 10 && currentStock > 0 && (
              <div className="flex items-center gap-2 text-sm font-semibold text-[#FF7A7A] bg-[#C94040]/10 px-3.5 py-2.5 rounded-xl">
                <span className="w-2 h-2 rounded-full bg-[#C94040] animate-ping" />
                <span>🔥 Only {currentStock} left in stock for this scale — ships in 2-3 business days</span>
              </div>
            )}

            {/* Quantity Stepper & Buy Actions */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-mono uppercase tracking-wider text-[#A09FA8]">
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
                  className="w-full text-lg py-4 shadow-[0_0_20px_rgba(232,160,58,0.3)] font-display tracking-wider"
                >
                  {isAdded ? (
                    <span className="flex items-center gap-2">
                      <Check className="w-5 h-5 text-[#0A0A0A]" /> Added to Shelf!
                    </span>
                  ) : currentStock <= 0 ? (
                    'Out of Stock for Selected Scale'
                  ) : (
                    <span className="flex items-center gap-2">
                      <ShoppingBag className="w-5 h-5" /> Add {currentScale} Scale to Shelf — ${ (currentPrice * qty).toFixed(2) }
                    </span>
                  )}
                </Button>

                <div className="flex gap-3">
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={handleWishlistToggle}
                    className="flex-1 py-3 text-sm font-mono border border-[#2A2A2A] hover:border-[#E8A03A]"
                  >
                    <Heart
                      className={`w-4 h-4 mr-2 ${
                        wishlisted ? 'fill-[#E8A03A] text-[#E8A03A]' : 'text-[#8A8794]'
                      }`}
                    />
                    {wishlisted ? 'Wishlisted' : 'Save to Wishlist'}
                  </Button>

                  <Button
                    variant="ghost"
                    size="md"
                    onClick={handleShare}
                    className="px-4 py-3 bg-[#121212] hover:bg-[#181818]"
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
            <div className="border-t border-[#1E1E1E] pt-6 space-y-3">
              <div className="flex items-center gap-3 text-sm text-[#A09FA8]">
                <Truck className="w-4 h-4 text-[#E8A03A] shrink-0" />
                <span>Complimentary custom foam shockproof packaging included.</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-[#A09FA8]">
                <ShieldCheck className="w-4 h-4 text-[#E8A03A] shrink-0" />
                <span>Individually inspected and numbered certificate of authenticity.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Product Accordion & Story */}
        <div className="mt-16 max-w-4xl">
          <h2 className="font-display text-3xl text-[#F4F2EE] tracking-wider uppercase mb-6">
            Studio Specifications & Lore
          </h2>

          <Accordion.Root type="single" collapsible className="space-y-3">
            <Accordion.Item
              value="description"
              className="bg-[#121212] rounded-2xl overflow-hidden"
            >
              <Accordion.Header>
                <Accordion.Trigger className="w-full p-5 flex items-center justify-between text-left font-display text-xl text-[#F4F2EE] hover:text-[#E8A03A] transition-colors group cursor-pointer">
                  <span>Figure Lore & Sculpt Description</span>
                  <ChevronDown className="w-5 h-5 text-[#8A8794] transition-transform duration-300 group-data-[state=open]:rotate-180" />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="p-5 pt-0 text-base text-[#A09FA8] leading-relaxed">
                {product.description}
              </Accordion.Content>
            </Accordion.Item>

            <Accordion.Item
              value="materials"
              className="bg-[#121212] rounded-2xl overflow-hidden"
            >
              <Accordion.Header>
                <Accordion.Trigger className="w-full p-5 flex items-center justify-between text-left font-display text-xl text-[#F4F2EE] hover:text-[#E8A03A] transition-colors group cursor-pointer">
                  <span>Materials & Paintwork Technique</span>
                  <ChevronDown className="w-5 h-5 text-[#8A8794] transition-transform duration-300 group-data-[state=open]:rotate-180" />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="p-5 pt-0 text-base text-[#A09FA8] leading-relaxed space-y-2">
                <p>• Sculpted at 8K UV Resin precision to eliminate visible layer stepping.</p>
                <p>• Hand-airbrushed with high-pigment acrylic lacquers and UV-resistant top coat.</p>
                <p>• Base features embedded magnetic keyways for effortless assembly without glue.</p>
              </Accordion.Content>
            </Accordion.Item>
          </Accordion.Root>
        </div>

        {/* Customer Reviews Section */}
        <div id="reviews" className="mt-20">
          <h2 className="font-display text-3xl text-[#F4F2EE] tracking-wider uppercase mb-6">
            Collector Reviews
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 bg-[#121212] rounded-2xl p-6 h-fit space-y-6">
              <div className="text-center pb-6 border-b border-[#1E1E1E]">
                <span className="font-mono text-5xl font-bold text-[#E8A03A]">
                  {approvedCount > 0 ? averageRating.toFixed(1) : '—'}
                </span>
                <div className="flex justify-center mt-2">
                  <StarRating rating={averageRating} />
                </div>
                <span className="text-sm text-[#A09FA8] mt-1 block">
                  {approvedCount > 0
                    ? `Based on ${approvedCount} verified collector ${approvedCount === 1 ? 'review' : 'reviews'}`
                    : 'No approved reviews yet'}
                </span>
              </div>

              {/* Submit Review Form */}
              <form onSubmit={handleReviewSubmit} className="space-y-3.5">
                <h4 className="font-display text-lg uppercase text-[#F4F2EE]">Leave a Review</h4>
                <div>
                  <label className="text-xs text-[#A09FA8] block mb-1">Your Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setUserRating(star)}
                        className={`text-xl cursor-pointer ${
                          star <= userRating ? 'text-[#E8A03A]' : 'text-[#333333]'
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs text-[#A09FA8] block mb-1">Your Name</label>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Collector Name"
                    className="w-full bg-[#0A0A0A] border border-[#222222] rounded-xl px-3 py-2 text-sm text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-[#A09FA8] block mb-1">Headline</label>
                  <input
                    type="text"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="e.g. Masterpiece paint detail"
                    className="w-full bg-[#0A0A0A] border border-[#222222] rounded-xl px-3 py-2 text-sm text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-[#A09FA8] block mb-1">Review</label>
                  <textarea
                    required
                    value={reviewBody}
                    onChange={(e) => setReviewBody(e.target.value)}
                    placeholder="Share your impressions on the paint and packaging..."
                    rows={3}
                    className="w-full bg-[#0A0A0A] border border-[#222222] rounded-xl p-3 text-sm text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  />
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={isSubmittingReview}
                  className="w-full"
                >
                  {isSubmittingReview ? 'Submitting...' : 'Post Review'}
                </Button>
              </form>
            </div>

            <div className="lg:col-span-8 space-y-4">
              {approvedReviews.length === 0 ? (
                <div className="bg-[#121212] rounded-2xl p-8 text-center text-[#A09FA8] text-sm">
                  {reviewSubmitted
                    ? 'Your review has been submitted for moderation and will appear once approved.'
                    : 'No collector reviews have been approved for this figure yet.'}
                </div>
              ) : (
                approvedReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-[#121212] rounded-2xl p-6 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-base text-[#F4F2EE]">
                        {rev.user?.name || 'Collector'}
                      </span>
                      <StarRating rating={rev.rating} />
                    </div>
                    {rev.title && <h4 className="font-semibold text-base text-[#F4F2EE]">{rev.title}</h4>}
                    <p className="text-base text-[#A09FA8] leading-relaxed">{rev.body}</p>

                    {rev.admin_reply && (
                      <div className="mt-3 p-3 bg-[#0A0A0A] border-l-2 border-[#E8A03A] rounded-r-xl text-sm text-[#E8A03A]">
                        <span className="font-bold block text-xs uppercase font-mono mb-1">
                          ProtoKeyLabs Studio Artisan:
                        </span>
                        {rev.admin_reply}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Related Statues Shelf */}
        {relatedProducts.length > 0 && (
          <div className="mt-24">
            <h2 className="font-display text-3xl text-[#F4F2EE] tracking-wider uppercase mb-8">
              More from this Franchise
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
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
