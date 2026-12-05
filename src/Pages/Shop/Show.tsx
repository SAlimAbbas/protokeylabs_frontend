import React, { useState, useEffect } from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { AppLayout } from "@/Layouts/AppLayout";
import { ImageGallery } from "@/components/ImageGallery";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Badge } from "@/components/Badge";
import { StarRating } from "@/components/StarRating";
import { QuantityStepper } from "@/components/QuantityStepper";
import { Button } from "@/components/Button";
import { ProductCard } from "@/components/ProductCard";
import { RichHtml } from "@/components/RichHtml";
import { Product, ProductVariation, Review, ReviewStats, User } from "@/types";
import { useCartStore } from "@/stores/cart";
import { useWishlistStore } from "@/stores/wishlist";
import { useUIStore } from "@/stores/ui";
import { customerApi, storefrontApi } from "@/services/api";
import { useMoney } from "@/lib/money";

export interface ShopShowProps {
  product: Product;
  relatedProducts?: Product[];
  reviews?: Review[];
  reviewStats?: ReviewStats;
  user?: User | null;
  defaultMaterialsAndFinish?: string | null;
}

const DEFAULT_MATERIALS_FALLBACK =
  "<ul><li>Sculpted at 8K UV Resin precision to eliminate visible layer stepping.</li><li>Hand-airbrushed with high-pigment acrylic lacquers and UV-resistant top coat.</li><li>Base features embedded magnetic keyways for effortless assembly without glue.</li></ul>";

export const ShopShow: React.FC<ShopShowProps> = ({
  product,
  relatedProducts = [],
  reviews = [],
  reviewStats,
  user,
  defaultMaterialsAndFinish,
}) => {
  // Scale Variations Handling
  const defaultVar =
    product.variations?.find((v) => v.is_default) ||
    product.variations?.[0] ||
    null;

  const [selectedVariation, setSelectedVariation] =
    useState<ProductVariation | null>(defaultVar);
  const [qty, setQty] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Dynamic calculated attributes based on selected scale
  const currentPrice = selectedVariation
    ? Number(selectedVariation.price)
    : Number(product.price);
  const currentComparePrice = selectedVariation?.compare_price
    ? Number(selectedVariation.compare_price)
    : product.compare_price
      ? Number(product.compare_price)
      : null;
  const currentHeight =
    selectedVariation?.height_cm || product.height_cm || 25.0;
  const currentStock = selectedVariation
    ? selectedVariation.stock_qty
    : product.stock_qty;
  const currentScale = selectedVariation?.scale || "1/6";

  const isOnSale =
    currentComparePrice !== null && currentComparePrice > currentPrice;
  const savingsUsd = isOnSale
    ? Math.max(0, currentComparePrice! - currentPrice)
    : 0;

  // Review Form state
  const [reviewsList, setReviewsList] = useState<Review[]>(
    product.reviews || reviews,
  );
  const [userRating, setUserRating] = useState(5);
  const [authorName, setAuthorName] = useState(user?.name || "");
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewBody, setReviewBody] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const addItem = useCartStore((state) => state.addItem);
  const { toggle, isWishlisted } = useWishlistStore();
  const { addToast, openCartDrawer } = useUIStore();
  const money = useMoney();

  useEffect(() => {
    if (product?.slug) {
      storefrontApi.recordProductView(product.slug).catch(() => {});
    }
  }, [product?.slug]);

  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = () => {
    if (currentStock <= 0) return;

    const primaryImg =
      product.primary_image_url || product.images?.[0]?.url || "";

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
      series: product.series?.name || "Resin Figure",
    });

    setIsAdded(true);
    addToast({
      type: "success",
      title: "Added to cart",
      message: `${qty}x ${product.name} (${currentScale}) added to your cart.`,
    });
    openCartDrawer();

    setTimeout(() => {
      setIsAdded(false);
    }, 1500);
  };

  const handleWishlistToggle = () => {
    toggle(product.id);
    addToast({
      type: "info",
      title: wishlisted ? "Removed from Wishlist" : "Saved to Wishlist",
      message: `${product.name} ${wishlisted ? "removed from" : "added to"} your wishlist.`,
    });
  };

  const handleShare = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      addToast({
        type: "info",
        title: "Link Copied",
        message: "Product link copied to clipboard.",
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
        author_name: authorName || user?.name || "Collector",
      });

      setReviewSubmitted(true);
      setReviewBody("");
      setReviewTitle("");
      addToast({
        type: "success",
        title: "Review Submitted",
        message:
          "Thank you for reviewing! Your feedback has been submitted for moderation.",
      });
    } catch (err: any) {
      addToast({
        type: "error",
        title: "Submission Failed",
        message:
          err?.response?.data?.message ||
          "Could not post review. Please try again.",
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
            { label: "Shop", href: "/shop" },
            ...(product.series
              ? [
                  {
                    label: product.series.name,
                    href: `/shop?series=${product.series.slug}`,
                  },
                ]
              : []),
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
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#F4F2EE] uppercase leading-tight">
                {product.name}
              </h1>
              {product.series && (
                <p className="text-sm text-[#A09FA8] mt-1">
                  {product.series.name}
                </p>
              )}

              {/* Rating row */}
              <div className="flex items-center gap-3 pt-2">
                <StarRating rating={averageRating} count={approvedCount} />
                <a
                  href="#reviews"
                  className="text-sm font-mono text-[#A09FA8] hover:text-[#E8A03A] underline transition-colors"
                >
                  {approvedCount > 0
                    ? `Read Reviews (${approvedCount})`
                    : "Be the first to review"}
                </a>
              </div>
            </div>

            {/* Dynamic Price Block (Clean without heavy borders) */}
            <div className="p-5 rounded-2xl bg-[#121212] flex items-center justify-between" title={money.rateTitle}>
              <div className="flex items-baseline gap-3">
                {isOnSale ? (
                  <>
                    <span className="font-mono tabular-nums text-3xl sm:text-4xl font-bold text-[#E8A03A]">
                      {money.format(currentPrice)}
                    </span>
                    <span className="font-mono tabular-nums text-lg text-[#706E7A] line-through">
                      {money.format(currentComparePrice ?? 0)}
                    </span>
                  </>
                ) : (
                  <span className="font-mono tabular-nums text-3xl sm:text-4xl font-bold text-[#F4F2EE]">
                    {money.format(currentPrice)}
                  </span>
                )}
              </div>

              {isOnSale && (
                <span className="bg-[#E8A03A]/15 text-[#E8A03A] font-mono tabular-nums text-xs font-bold px-3 py-1 rounded-full border border-[#E8A03A]/30">
                  Save {money.format(savingsUsd)}
                </span>
              )}
            </div>

            {product.variations && product.variations.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#A09FA8]">
                    Select scale & height
                  </span>
                  <span className="text-sm font-mono text-[#E8A03A] font-semibold">
                    {selectedVariation?.scale_label ||
                      `${currentScale} (${currentHeight} cm)`}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {product.variations.map((v) => {
                    const isSelected =
                      selectedVariation?.id === v.id ||
                      selectedVariation?.scale === v.scale;
                    return (
                      <button
                        key={v.id || v.scale}
                        type="button"
                        onClick={() => setSelectedVariation(v)}
                        className={`p-3 rounded-[6px] text-left cursor-pointer border ${
                          isSelected
                            ? "bg-[#181818] border-[#E8A03A]"
                            : "bg-[#121212] border-[#262626] hover:border-[#A09FA8] text-[#A09FA8]"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span
                            className={`text-sm font-mono font-semibold ${isSelected ? "text-[#E8A03A]" : "text-[#F4F2EE]"}`}
                          >
                            {v.scale}
                          </span>
                        </div>
                        <div className="text-xs text-[#A09FA8] font-mono">
                          ~{v.height_cm || 25} cm
                        </div>
                        <div
                          className={`text-sm font-mono tabular-nums font-semibold mt-1 ${isSelected ? "text-[#F4F2EE]" : "text-[#A09FA8]"}`}
                        >
                          {money.format(v.price)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-3">
              <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-3 text-center">
                <span className="text-xs text-[#A09FA8] block">Scale</span>
                <span className="font-mono text-base font-semibold text-[#E8A03A] block mt-0.5">
                  {currentScale}
                </span>
              </div>
              <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-3 text-center">
                <span className="text-xs text-[#A09FA8] block">Material</span>
                <span className="text-base font-semibold text-[#F4F2EE] block mt-0.5 truncate">
                  {product.material || "8K Resin"}
                </span>
              </div>
              <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-3 text-center">
                <span className="text-xs text-[#A09FA8] block">Height</span>
                <span className="font-mono text-base font-semibold text-[#F4F2EE] block mt-0.5">
                  {currentHeight} cm
                </span>
              </div>
            </div>

            {currentStock <= 10 && currentStock > 0 && (
              <div className="text-sm font-medium text-[#E5605A] bg-[#181818] border border-[#E5605A] px-3.5 py-2.5 rounded-[6px]">
                Only {currentStock} left in stock for this scale - ships in 2-3
                business days.
              </div>
            )}

            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium text-[#A09FA8]">
                  Quantity
                </span>
                <QuantityStepper
                  qty={qty}
                  max={currentStock}
                  onChange={(newQ) => setQty(newQ)}
                />
              </div>

              <div className="flex flex-col gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleAddToCart}
                  disabled={currentStock <= 0}
                  className="w-full"
                >
                  {isAdded
                    ? "Added to cart"
                    : currentStock <= 0
                      ? "Out of stock"
                      : `Add to cart - ${money.format(currentPrice * qty)}`}
                </Button>

                <div className="flex gap-3">
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={handleWishlistToggle}
                    className="flex-1"
                  >
                    {wishlisted ? "Saved" : "Save to wishlist"}
                  </Button>

                  <Button variant="ghost" size="md" onClick={handleShare}>
                    {copiedLink ? "Link copied" : "Copy link"}
                  </Button>
                </div>
              </div>
            </div>

            <div className="border-t border-[#262626] pt-6 space-y-2 text-sm text-[#A09FA8]">
              <p>Custom foam shockproof packaging included.</p>
              <p>
                Individually inspected and numbered certificate of authenticity.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 max-w-full">
          <h2 className="font-display text-3xl text-[#F4F2EE] tracking-wide uppercase mb-6">
            Specifications
          </h2>

          <Accordion.Root type="single" collapsible defaultValue="description" className="space-y-3">
            <Accordion.Item
              value="description"
              className="bg-[#121212] border border-[#262626] rounded-[10px] overflow-hidden"
            >
              <Accordion.Header>
                <Accordion.Trigger className="w-full p-5 flex items-center justify-between text-left text-lg font-semibold text-[#F4F2EE] hover:text-[#E8A03A] cursor-pointer">
                  <span>Description</span>
                  <span className="text-xs font-mono text-[#A09FA8]">
                    Toggle
                  </span>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="p-5 pt-0 text-base text-[#A09FA8] leading-relaxed">
                <RichHtml html={product.description} />
              </Accordion.Content>
            </Accordion.Item>

            <Accordion.Item
              value="materials"
              className="bg-[#121212] border border-[#262626] rounded-[10px] overflow-hidden"
            >
              <Accordion.Header>
                <Accordion.Trigger className="w-full p-5 flex items-center justify-between text-left text-lg font-semibold text-[#F4F2EE] hover:text-[#E8A03A] cursor-pointer">
                  <span>Materials and finish</span>
                  <span className="text-xs font-mono text-[#A09FA8]">
                    Toggle
                  </span>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="p-5 pt-0 text-base text-[#A09FA8] leading-relaxed">
                <RichHtml
                  html={
                    product.materials_and_finish ||
                    defaultMaterialsAndFinish ||
                    DEFAULT_MATERIALS_FALLBACK
                  }
                />
              </Accordion.Content>
            </Accordion.Item>
          </Accordion.Root>
        </div>

        {/* Customer Reviews Section */}
        <div id="reviews" className="mt-20">
          <h2 className="font-display text-3xl text-[#F4F2EE] uppercase mb-6">
            Collector Reviews
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 bg-[#121212] border border-[#262626] rounded-[10px] p-6 h-fit space-y-6">
              <div className="text-center pb-6 border-b border-[#262626]">
                <span className="font-mono text-5xl font-bold text-[#E8A03A]">
                  {approvedCount > 0 ? averageRating.toFixed(1) : "0.0"}
                </span>
                <div className="flex justify-center mt-2">
                  <StarRating rating={averageRating} />
                </div>
                <span className="text-sm text-[#A09FA8] mt-1 block">
                  {approvedCount > 0
                    ? `Based on ${approvedCount} verified collector ${approvedCount === 1 ? "review" : "reviews"}`
                    : "No approved reviews yet"}
                </span>
              </div>

              {/* Submit Review Form */}
              <form onSubmit={handleReviewSubmit} className="space-y-3.5">
                <h3 className="text-lg font-semibold text-[#F4F2EE]">
                  Leave a review
                </h3>
                <div>
                  <label className="text-sm text-[#A09FA8] block mb-1.5">
                    Your rating
                  </label>
                  <StarRating
                    interactive
                    rating={userRating}
                    onChange={setUserRating}
                  />
                </div>

                <div>
                  <label className="text-xs text-[#A09FA8] block mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Collector Name"
                    className="w-full bg-[#0A0A0A] border border-[#222222] rounded-xl px-3 py-2 text-sm text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-[#A09FA8] block mb-1">
                    Headline
                  </label>
                  <input
                    type="text"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="e.g. Masterpiece paint detail"
                    className="w-full bg-[#0A0A0A] border border-[#222222] rounded-xl px-3 py-2 text-sm text-[#F4F2EE] focus:border-[#E8A03A] outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-[#A09FA8] block mb-1">
                    Review
                  </label>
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
                  {isSubmittingReview ? "Submitting..." : "Post Review"}
                </Button>
              </form>
            </div>

            <div className="lg:col-span-8 space-y-4">
              {approvedReviews.length === 0 ? (
                <div className="bg-[#121212] rounded-2xl p-8 text-center text-[#A09FA8] text-sm">
                  {reviewSubmitted
                    ? "Your review has been submitted for moderation and will appear once approved."
                    : "No collector reviews have been approved for this figure yet."}
                </div>
              ) : (
                approvedReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-[#121212] rounded-2xl p-6 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-base text-[#F4F2EE]">
                        {rev.user?.name || "Collector"}
                      </span>
                      <StarRating rating={rev.rating} />
                    </div>
                    {rev.title && (
                      <h4 className="font-semibold text-base text-[#F4F2EE]">
                        {rev.title}
                      </h4>
                    )}
                    <p className="text-base text-[#A09FA8] leading-relaxed">
                      {rev.body}
                    </p>

                    {rev.admin_reply && (
                      <div className="mt-3 p-3 bg-[#181818] border-l-2 border-[#E8A03A] rounded-r-[6px] text-sm text-[#F4F2EE]">
                        <span className="font-semibold block text-sm text-[#E8A03A] mb-1">
                          Studio response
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
