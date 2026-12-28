import React, { useState, useEffect, useRef } from "react";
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
import {
  CheckIcon,
  ChevronDownIcon,
  SearchIcon,
  ShareIcon,
  WishlistIcon,
} from "@/components/icons";
import {
  Product,
  ProductVariation,
  Review,
  ReviewEligibility,
  ReviewStats,
  User,
} from "@/types";
import { useCartStore } from "@/stores/cart";
import { useWishlistStore } from "@/stores/wishlist";
import { useUIStore } from "@/stores/ui";
import { customerApi, resolveApiMediaUrl, storefrontApi } from "@/services/api";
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
  const [openSpecSection, setOpenSpecSection] = useState<string>("description");
  const descriptionItemRef = useRef<HTMLDivElement | null>(null);
  const materialsItemRef = useRef<HTMLDivElement | null>(null);
  const [qty, setQty] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Dynamic calculated attributes based on selected option
  const hasScales = product.has_scales !== false;
  const currentPrice = selectedVariation
    ? Number(selectedVariation.price)
    : Number(product.price);
  const currentComparePrice = selectedVariation
    ? selectedVariation.compare_price
      ? Number(selectedVariation.compare_price)
      : null
    : product.compare_price
      ? Number(product.compare_price)
      : null;
  const currentPriceInr = selectedVariation
    ? selectedVariation.price_inr ?? product.price_inr ?? null
    : product.price_inr ?? null;
  const currentCompareInr = selectedVariation
    ? selectedVariation.compare_price_inr ?? null
    : product.compare_price_inr ?? null;
  const currentHeight =
    selectedVariation?.height_cm || product.height_cm || null;
  const currentStock = selectedVariation
    ? selectedVariation.stock_qty
    : product.stock_qty;
  const currentScale = selectedVariation?.scale || (hasScales ? "1/6" : "Standard");

  const isOnSale =
    currentComparePrice !== null && currentComparePrice > currentPrice;
  const savingsUsd = isOnSale
    ? Math.max(0, currentComparePrice! - currentPrice)
    : 0;
  const savingsInr =
    isOnSale && currentCompareInr != null && currentPriceInr != null
      ? Math.max(0, Number(currentCompareInr) - Number(currentPriceInr))
      : null;

  // Review Form state
  const [reviewsList, setReviewsList] = useState<Review[]>(
    product.reviews || reviews,
  );
  const [userRating, setUserRating] = useState(5);
  const [authorName, setAuthorName] = useState(user?.name || "");
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewBody, setReviewBody] = useState("");
  const [reviewImageFile, setReviewImageFile] = useState<File | null>(null);
  const [reviewImagePreview, setReviewImagePreview] = useState<string>("");
  const [eligibility, setEligibility] = useState<ReviewEligibility | null>(
    null,
  );
  const [checkingEligibility, setCheckingEligibility] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Dynamic Catalog Quick Search right on Product Detail page
  const [detailSearch, setDetailSearch] = useState("");
  const [detailSearchResults, setDetailSearchResults] = useState<Product[]>([]);
  const [isSearchingDetail, setIsSearchingDetail] = useState(false);
  const [detailSearchOpen, setDetailSearchOpen] = useState(false);

  const addItem = useCartStore((state) => state.addItem);
  const { toggle, isWishlisted } = useWishlistStore();
  const { addToast, openCartDrawer } = useUIStore();
  const money = useMoney();

  useEffect(() => {
    if (product?.slug) {
      storefrontApi.recordProductView(product.slug).catch(() => {});
    }
  }, [product?.slug]);

  useEffect(() => {
    const trimmed = detailSearch.trim();
    if (trimmed.length < 2) {
      setDetailSearchResults([]);
      setIsSearchingDetail(false);
      return;
    }
    let cancelled = false;
    setIsSearchingDetail(true);
    const timer = window.setTimeout(() => {
      storefrontApi
        .getProducts({ q: trimmed, per_page: 5 })
        .then((res) => {
          if (!cancelled) {
            const list =
              res?.products?.data ||
              (Array.isArray(res?.products) ? res.products : []);
            setDetailSearchResults(list);
          }
        })
        .catch(() => {
          if (!cancelled) setDetailSearchResults([]);
        })
        .finally(() => {
          if (!cancelled) setIsSearchingDetail(false);
        });
    }, 260);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [detailSearch]);

  useEffect(() => {
    if (!user?.id || !product?.id) {
      setEligibility(null);
      return;
    }
    let cancelled = false;
    setCheckingEligibility(true);
    customerApi
      .getReviewEligibility(product.id)
      .then((res) => {
        if (!cancelled && res?.success) {
          setEligibility(res);
        }
      })
      .catch(() => {
        if (!cancelled) setEligibility(null);
      })
      .finally(() => {
        if (!cancelled) setCheckingEligibility(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id, product?.id]);

  useEffect(() => {
    return () => {
      if (reviewImagePreview) {
        URL.revokeObjectURL(reviewImagePreview);
      }
    };
  }, [reviewImagePreview]);

  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = () => {
    if (currentStock <= 0) return;

    const primaryImg =
      product.primary_image_url || product.images?.[0]?.url || "";

    const currentVersion = (selectedVariation?.version || "").trim();
    const showScaleBadge = hasScales && currentScale && currentScale !== "Standard";
    const optionSummary = [
      showScaleBadge ? `${currentScale} Scale` : "",
      currentVersion,
    ]
      .filter(Boolean)
      .join(" · ");
    addItem({
      product_id: product.id,
      variation_id: selectedVariation?.id,
      has_scales: hasScales,
      scale: currentScale,
      version: currentVersion || undefined,
      height_cm: currentHeight ?? undefined,
      name: optionSummary ? `${product.name} [${optionSummary}]` : product.name,
      slug: product.slug,
      image: selectedVariation?.image_urls?.[0] || primaryImg,
      price: currentPrice,
      compare_price: currentComparePrice,
      price_inr: currentPriceInr,
      compare_price_inr: currentCompareInr,
      qty,
      stock_qty: currentStock,
      series: product.series?.name || "Resin Figure",
    });

    setIsAdded(true);
    addToast({
      type: "success",
      title: "Added to cart",
      message: `${qty}x ${product.name}${optionSummary ? ` (${optionSummary})` : ""} added to your cart.`,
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

  const handleReviewImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      addToast({
        type: "error",
        title: "Unsupported image format",
        message: "Please select a single JPG, PNG, or WebP image.",
      });
      e.target.value = "";
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      addToast({
        type: "error",
        title: "Image too large",
        message: "Review photo must be 4 MB or smaller.",
      });
      e.target.value = "";
      return;
    }
    if (reviewImagePreview) {
      URL.revokeObjectURL(reviewImagePreview);
    }
    setReviewImageFile(file);
    setReviewImagePreview(URL.createObjectURL(file));
    e.target.value = "";
  };

  const clearReviewImage = () => {
    if (reviewImagePreview) {
      URL.revokeObjectURL(reviewImagePreview);
    }
    setReviewImageFile(null);
    setReviewImagePreview("");
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBody.trim()) return;
    setIsSubmittingReview(true);

    try {
      const formData = new FormData();
      formData.append("rating", String(userRating));
      if (reviewTitle.trim()) formData.append("title", reviewTitle.trim());
      formData.append("body", reviewBody.trim());
      if (authorName.trim() || user?.name) {
        formData.append(
          "author_name",
          (authorName || user?.name || "Collector").trim(),
        );
      }
      if (reviewImageFile) {
        formData.append("image", reviewImageFile);
      }

      await customerApi.submitReview(product.id, formData);

      setReviewSubmitted(true);
      setReviewBody("");
      setReviewTitle("");
      clearReviewImage();
      setEligibility((prev) =>
        prev
          ? {
              ...prev,
              can_review: false,
              has_reviewed: true,
              reason: "already_reviewed",
            }
          : {
              can_review: false,
              has_reviewed: true,
              has_delivered_purchase: true,
              has_pending_order: false,
              reason: "already_reviewed",
            },
      );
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
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 md:py-12 bg-[#0A0A0A]">
        {/* Breadcrumb + Dynamic Product Detail Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <Breadcrumb
            items={[
              { label: "Shop", href: "/shop" },
              ...(product.category
                ? [
                    {
                      label: product.category.name,
                      href: `/shop?category=${encodeURIComponent(product.category.slug)}`,
                    },
                  ]
                : []),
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

          <div className="relative w-full md:w-80">
            <SearchIcon
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#A09FA8]"
            />
            <input
              type="search"
              value={detailSearch}
              onFocus={() => setDetailSearchOpen(true)}
              onBlur={() =>
                window.setTimeout(() => setDetailSearchOpen(false), 180)
              }
              onChange={(e) => {
                setDetailSearch(e.target.value);
                setDetailSearchOpen(true);
              }}
              placeholder="Dynamic search (title, brand, spec)..."
              aria-label="Search products from detail page"
              className="w-full h-10 bg-[#121212] text-[#F4F2EE] text-sm rounded-[8px] border border-[#262626] focus:border-[#E8A03A] pl-9 pr-3 outline-none"
            />

            {detailSearchOpen && detailSearch.trim().length >= 2 && (
              <div className="absolute right-0 left-0 mt-1.5 z-50 bg-[#121212] border border-[#262626] rounded-[10px] shadow-xl shadow-black/60 overflow-hidden">
                {isSearchingDetail ? (
                  <div className="px-4 py-3 text-xs font-mono text-[#A09FA8]">
                    Searching catalog...
                  </div>
                ) : detailSearchResults.length === 0 ? (
                  <div className="px-4 py-3 text-xs text-[#A09FA8]">
                    No products found matching "{detailSearch.trim()}".
                  </div>
                ) : (
                  <div className="divide-y divide-[#262626]/70">
                    {detailSearchResults.map((item) => (
                      <a
                        key={item.id}
                        href={`/shop/${item.slug}`}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#181818]"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[#F4F2EE] truncate">
                            {item.name}
                          </div>
                          <div className="text-[11px] font-mono text-[#A09FA8] truncate">
                            {[
                              item.brand?.name,
                              item.category?.name,
                              item.series?.name,
                            ]
                              .filter(Boolean)
                              .join(" · ") || "Catalog"}
                          </div>
                        </div>
                        <span className="text-xs font-mono font-semibold text-[#E8A03A] shrink-0">
                          {money.format(item.price, item.price_inr)}
                        </span>
                      </a>
                    ))}
                    <a
                      href={`/shop?q=${encodeURIComponent(detailSearch.trim())}`}
                      className="block px-3.5 py-2 text-center text-xs font-medium text-[#E8A03A] bg-[#181818] hover:underline"
                    >
                      Open dynamic filters for "{detailSearch.trim()}"
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Top Product Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mt-6">
          {/* Left Column: Image & Video Gallery */}
          <div className="lg:col-span-7">
            <ImageGallery
              images={product.images}
              productName={product.name}
              preferredImageUrls={selectedVariation?.image_urls || []}
            />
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
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-2">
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
            <div
              className="p-4 sm:p-5 rounded-2xl bg-[#121212] flex flex-wrap items-center justify-between gap-2.5"
              title={money.rateTitle}
            >
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 min-w-0">
                {isOnSale ? (
                  <>
                    <span className="font-mono tabular-nums text-2xl sm:text-3xl lg:text-4xl font-bold text-[#E8A03A]">
                      {money.format(currentPrice, currentPriceInr)}
                    </span>
                    <span className="font-mono tabular-nums text-base sm:text-lg text-[#706E7A] line-through">
                      {money.format(currentComparePrice ?? 0, currentCompareInr)}
                    </span>
                  </>
                ) : (
                  <span className="font-mono tabular-nums text-2xl sm:text-3xl lg:text-4xl font-bold text-[#F4F2EE]">
                    {money.format(currentPrice, currentPriceInr)}
                  </span>
                )}
              </div>

              {isOnSale && (
                <span className="bg-[#E8A03A]/15 text-[#E8A03A] font-mono tabular-nums text-xs font-bold px-3 py-1 rounded-full border border-[#E8A03A]/30 whitespace-nowrap shrink-0">
                  Save {money.format(savingsUsd, savingsInr)}
                </span>
              )}
            </div>

            {product.variations && product.variations.length > 0 && (() => {
              const uniqueScales = Array.from(
                new Set(product.variations.map((v) => v.scale).filter(Boolean)),
              );
              const showScaleSelector =
                hasScales && uniqueScales.some((s) => s !== "Standard");
              const uniqueVersions = Array.from(
                new Set(
                  product.variations
                    .map((v) => (v.version || "").trim())
                    .filter((ver) => ver.length > 0),
                ),
              );
              const currentVersion = (selectedVariation?.version || "").trim();
              const baseVarForScale =
                product.variations.find(
                  (v) => v.scale === currentScale && !(v.version || "").trim(),
                ) || product.variations.find((v) => !(v.version || "").trim());

              if (!showScaleSelector && uniqueVersions.length === 0) {
                return null;
              }

              return (
                <div className="space-y-4">
                  {/* Scale selector (shown only when product uses scale sizes) */}
                  {showScaleSelector && (
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-medium text-[#A09FA8]">
                          Select scale
                        </span>
                        <span className="text-sm font-mono text-[#E8A03A] font-semibold">
                          {selectedVariation?.scale_label ||
                            `${currentScale}${currentHeight ? ` (${currentHeight} cm)` : ""}`}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {uniqueScales.map((scaleName) => {
                          const candidates = product.variations!.filter(
                            (v) => v.scale === scaleName,
                          );
                          const preferred =
                            (currentVersion
                              ? candidates.find(
                                  (v) => (v.version || "").trim() === currentVersion,
                                )
                              : candidates.find((v) => !(v.version || "").trim())) ||
                            candidates[0];
                          const isSelected = currentScale === scaleName;
                          const minScaleVar = [...candidates].sort(
                            (a, b) => Number(a.price) - Number(b.price),
                          )[0];

                          return (
                            <button
                              key={scaleName}
                              type="button"
                              onClick={() => preferred && setSelectedVariation(preferred)}
                              className={`p-3 rounded-[6px] text-left cursor-pointer border min-w-0 ${
                                isSelected
                                  ? "bg-[#181818] border-[#E8A03A]"
                                  : "bg-[#121212] border-[#262626] hover:border-[#A09FA8] text-[#A09FA8]"
                              }`}
                            >
                              <div
                                className={`text-sm font-mono font-semibold truncate ${isSelected ? "text-[#E8A03A]" : "text-[#F4F2EE]"}`}
                              >
                                {scaleName}
                              </div>
                              {preferred?.height_cm ? (
                                <div className="text-xs text-[#A09FA8] font-mono">
                                  ~{preferred.height_cm} cm
                                </div>
                              ) : null}
                              <div
                                className={`text-sm font-mono tabular-nums font-semibold mt-1 truncate ${isSelected ? "text-[#F4F2EE]" : "text-[#A09FA8]"}`}
                              >
                                {candidates.length > 1
                                  ? `From ${money.format(minScaleVar.price, minScaleVar.price_inr)}`
                                  : money.format(
                                      preferred?.price ?? minScaleVar.price,
                                      preferred?.price_inr ?? minScaleVar.price_inr,
                                    )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Separate Version selector (click active version or Standard to deselect) */}
                  {uniqueVersions.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-medium text-[#A09FA8]">
                          Select version {baseVarForScale ? "(optional)" : ""}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-[#E8A03A]">
                            {currentVersion || "Standard (Base)"}
                          </span>
                          {currentVersion && baseVarForScale && (
                            <button
                              type="button"
                              onClick={() => setSelectedVariation(baseVarForScale)}
                              className="text-xs font-mono text-[#A09FA8] hover:text-[#F4F2EE] underline cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {baseVarForScale && (
                          <button
                            type="button"
                            onClick={() => setSelectedVariation(baseVarForScale)}
                            className={`p-3 rounded-[6px] text-left cursor-pointer border min-w-0 flex items-center justify-between gap-2 ${
                              !currentVersion
                                ? "bg-[#181818] border-[#E8A03A]"
                                : "bg-[#121212] border-[#262626] hover:border-[#A09FA8]"
                            }`}
                          >
                            <div className="min-w-0">
                              <div
                                className={`text-sm font-medium truncate ${!currentVersion ? "text-[#E8A03A]" : "text-[#F4F2EE]"}`}
                              >
                                Standard (Base)
                              </div>
                            </div>
                            <span
                              className={`text-sm font-mono tabular-nums font-semibold shrink-0 ${!currentVersion ? "text-[#F4F2EE]" : "text-[#A09FA8]"}`}
                            >
                              {money.format(baseVarForScale.price, baseVarForScale.price_inr)}
                            </span>
                          </button>
                        )}
                        {uniqueVersions.map((versionName) => {
                          const matchForScale = product.variations!.find(
                            (v) =>
                              v.scale === currentScale &&
                              (v.version || "").trim() === versionName,
                          );
                          const fallbackMatch = product.variations!.find(
                            (v) => (v.version || "").trim() === versionName,
                          );
                          const targetVar = matchForScale || fallbackMatch;
                          const isSelected = currentVersion === versionName;

                          return (
                            <button
                              key={versionName}
                              type="button"
                              onClick={() => {
                                if (isSelected && baseVarForScale) {
                                  setSelectedVariation(baseVarForScale);
                                } else if (targetVar) {
                                  setSelectedVariation(targetVar);
                                }
                              }}
                              aria-pressed={isSelected}
                              className={`p-3 rounded-[6px] text-left cursor-pointer border min-w-0 flex items-center justify-between gap-2 ${
                                isSelected
                                  ? "bg-[#181818] border-[#E8A03A]"
                                  : "bg-[#121212] border-[#262626] hover:border-[#A09FA8]"
                              }`}
                            >
                              <div className="min-w-0">
                                <div
                                  className={`text-sm font-medium truncate ${isSelected ? "text-[#E8A03A]" : "text-[#F4F2EE]"}`}
                                >
                                  {versionName}
                                </div>
                                {showScaleSelector && !matchForScale && targetVar?.scale && (
                                  <div className="text-[11px] font-mono text-[#A09FA8]">
                                    Available in {targetVar.scale}
                                  </div>
                                )}
                              </div>
                              {targetVar && (
                                <span
                                  className={`text-sm font-mono tabular-nums font-semibold shrink-0 ${isSelected ? "text-[#F4F2EE]" : "text-[#A09FA8]"}`}
                                >
                                  {money.format(targetVar.price, targetVar.price_inr)}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {(() => {
              const customFieldTiles = (product.custom_fields || []).filter(
                (f) => f && f.label?.trim() && f.value?.trim(),
              );
              const specTiles: Array<{ label: string; value: string; accent?: boolean }> = [];
              if (hasScales && currentScale && currentScale !== "Standard") {
                specTiles.push({ label: "Scale", value: currentScale, accent: true });
              }
              if (product.material) {
                specTiles.push({ label: "Material", value: product.material });
              }
              if (currentHeight && Number(currentHeight) > 0) {
                specTiles.push({ label: "Height", value: `${currentHeight} cm` });
              }
              customFieldTiles.forEach((f) => {
                specTiles.push({ label: f.label.trim(), value: f.value.trim() });
              });
              if (specTiles.length === 0) return null;

              return (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                  {specTiles.map((tile, tIdx) => (
                    <div
                      key={`${tile.label}-${tIdx}`}
                      className="bg-[#121212] border border-[#262626] rounded-[10px] p-2.5 sm:p-3 text-center min-w-0"
                    >
                      <span className="text-[11px] sm:text-xs text-[#A09FA8] block truncate">
                        {tile.label}
                      </span>
                      <span
                        className={`font-mono text-xs sm:text-sm font-semibold block mt-0.5 truncate ${
                          tile.accent ? "text-[#E8A03A]" : "text-[#F4F2EE]"
                        }`}
                      >
                        {tile.value}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })()}

            <div className="text-sm text-[#A09FA8] bg-[#121212] border border-[#262626] px-3.5 py-2.5 rounded-[8px] flex items-center justify-between">
              <span>Estimated production & delivery</span>
              <span className="font-mono text-[#F4F2EE] font-semibold">
                {product.estimated_weeks_min ?? 4}–{product.estimated_weeks_max ?? 8} weeks
              </span>
            </div>

            {currentStock <= 10 && currentStock > 0 && (
              <div className="text-sm font-medium text-[#E5605A] bg-[#181818]  px-3.5 py-2.5 rounded-[6px]">
                Only {currentStock} left in stock for this option — est. delivery{" "}
                {product.estimated_weeks_min ?? 4}–{product.estimated_weeks_max ?? 8} weeks.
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
                      : `Add to cart - ${money.format(currentPrice * qty, currentPriceInr != null ? Number(currentPriceInr) * qty : null)}`}
                </Button>

                <div className="flex flex-wrap sm:flex-nowrap gap-3">
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={handleWishlistToggle}
                    className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2"
                  >
                    <WishlistIcon
                      size={17}
                      className={
                        wishlisted ? "fill-[#E8A03A] text-[#E8A03A]" : ""
                      }
                    />
                    <span>{wishlisted ? "Saved" : "Save to wishlist"}</span>
                  </Button>

                  <Button
                    variant="ghost"
                    size="md"
                    onClick={handleShare}
                    className="inline-flex items-center justify-center gap-2"
                  >
                    {copiedLink ? (
                      <>
                        <CheckIcon size={17} />
                        <span>Link copied</span>
                      </>
                    ) : (
                      <>
                        <ShareIcon size={17} />
                        <span>Copy link</span>
                      </>
                    )}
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

          {(product.brand ||
            (product.attributes && product.attributes.length > 0)) && (
            <div className="flex flex-wrap items-center gap-2.5 mb-5">
              {product.brand && (
                <a
                  href={`/shop?${product.category ? `category=${encodeURIComponent(product.category.slug)}&` : ""}brands=${encodeURIComponent(product.brand.slug)}`}
                  className="px-3 py-1.5 rounded-[6px] bg-[#121212] border border-[#262626] hover:border-[#E8A03A] text-xs font-mono text-[#F4F2EE]"
                >
                  <span className="text-[#A09FA8]">Brand:</span>{" "}
                  {product.brand.name}
                </a>
              )}
              {(product.attributes || []).map((attr) => (
                <a
                  key={attr.id}
                  href={`/shop?${product.category ? `category=${encodeURIComponent(product.category.slug)}&` : ""}attr_${encodeURIComponent(attr.attribute_slug)}=${encodeURIComponent(attr.slug)}`}
                  className="px-3 py-1.5 rounded-[6px] bg-[#121212] border border-[#262626] hover:border-[#E8A03A] text-xs font-mono text-[#F4F2EE]"
                >
                  <span className="text-[#A09FA8]">{attr.attribute_name}:</span>{" "}
                  {attr.value}
                </a>
              ))}
            </div>
          )}

          <Accordion.Root
            type="single"
            collapsible
            value={openSpecSection}
            onValueChange={(nextVal) => {
              setOpenSpecSection(nextVal);
              if (nextVal === "description" || nextVal === "materials") {
                window.requestAnimationFrame(() => {
                  window.requestAnimationFrame(() => {
                    const target =
                      nextVal === "materials"
                        ? materialsItemRef.current
                        : descriptionItemRef.current;
                    target?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  });
                });
              }
            }}
            className="space-y-3"
          >
            <Accordion.Item
              ref={descriptionItemRef}
              value="description"
              className="scroll-mt-24 bg-[#121212] border border-[#262626] rounded-[10px] overflow-hidden"
            >
              <Accordion.Header>
                <Accordion.Trigger className="w-full p-5 flex items-center justify-between text-left text-lg font-semibold text-[#F4F2EE] hover:text-[#E8A03A] cursor-pointer">
                  <span>Description</span>
                  <span className="text-xs font-mono text-[#A09FA8]">
                    <ChevronDownIcon />
                  </span>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="p-5 pt-0 text-base text-[#A09FA8] leading-relaxed">
                <RichHtml html={product.description} />
              </Accordion.Content>
            </Accordion.Item>

            <Accordion.Item
              ref={materialsItemRef}
              value="materials"
              className="scroll-mt-24 bg-[#121212] border border-[#262626] rounded-[10px] overflow-hidden"
            >
              <Accordion.Header>
                <Accordion.Trigger className="w-full p-5 flex items-center justify-between text-left text-lg font-semibold text-[#F4F2EE] hover:text-[#E8A03A] cursor-pointer">
                  <span>Materials and finish</span>
                  <span className="text-xs font-mono text-[#A09FA8]">
                    <ChevronDownIcon />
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

              {/* Submit Review Form (Delivered purchasers only + single image upload) */}
              {!user ? (
                <div className="p-4 rounded-[8px] bg-[#181818] border border-[#262626] space-y-3 text-sm">
                  <h3 className="text-base font-semibold text-[#F4F2EE]">
                    Verified buyer reviews
                  </h3>
                  <p className="text-[#A09FA8] leading-relaxed">
                    Sign in with the account that ordered and received this
                    figure to share a review and collector photo.
                  </p>
                  <a
                    href={`/login?redirect=${encodeURIComponent(`/shop/${product.slug}#reviews`)}`}
                    className="inline-block px-4 py-2 rounded-[6px] bg-[#E8A03A] text-[#0A0A0A] font-semibold text-xs"
                  >
                    Sign in to review
                  </a>
                </div>
              ) : checkingEligibility ? (
                <div className="p-4 rounded-[8px] bg-[#181818] border border-[#262626] text-xs font-mono text-[#A09FA8]">
                  Checking verified purchase eligibility...
                </div>
              ) : eligibility?.can_review ? (
                <form onSubmit={handleReviewSubmit} className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold text-[#F4F2EE]">
                      Leave a review
                    </h3>
                    <span className="text-[11px] font-mono text-[#4CAF7D] bg-[#181818] border border-[#4CAF7D]/40 px-2 py-0.5 rounded-[4px]">
                      Delivered buyer
                    </span>
                  </div>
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

                  <div className="space-y-2">
                    <label className="text-xs text-[#A09FA8] block">
                      Collector photo (optional, 1 image max, JPG/PNG/WebP up to
                      4 MB)
                    </label>
                    {reviewImagePreview ? (
                      <div className="relative w-28 h-28 rounded-[8px] bg-[#0A0A0A] border border-[#262626] p-1 flex items-center justify-center">
                        <img
                          src={reviewImagePreview}
                          alt="Selected review upload preview"
                          className="w-full h-full object-contain rounded-[4px]"
                        />
                        <button
                          type="button"
                          onClick={clearReviewImage}
                          className="mt-1 px-2 py-0.5 rounded-[4px] bg-[#181818] border border-[#E5605A] text-[10px] font-mono text-[#E5605A] absolute -top-2 -right-2 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleReviewImageChange}
                        className="block w-full text-xs text-[#A09FA8] file:mr-3 file:py-1.5 file:px-3 file:rounded-[6px] file:border file:border-[#262626] file:text-xs file:font-medium file:bg-[#181818] file:text-[#F4F2EE] hover:file:border-[#E8A03A] cursor-pointer"
                      />
                    )}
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
              ) : (
                <div className="p-4 rounded-[8px] bg-[#181818] border border-[#262626] space-y-2 text-sm">
                  <h3 className="text-base font-semibold text-[#F4F2EE]">
                    {eligibility?.reason === "already_reviewed" ||
                    reviewSubmitted
                      ? "Review received"
                      : "Verified buyer only"}
                  </h3>
                  <p className="text-[#A09FA8] leading-relaxed">
                    {eligibility?.reason === "already_reviewed" ||
                    reviewSubmitted
                      ? "Thank you — you have already reviewed this figure. Approved reviews appear beside this panel."
                      : eligibility?.reason === "awaiting_delivery"
                        ? "Your order for this figure is in progress. Once your order is delivered, you can write a review and upload a photo."
                        : eligibility?.reason === "email_unverified"
                          ? "Please verify your email address before submitting a review for delivered orders."
                          : "Only collectors who have purchased and received this figure (Delivered order) can post a review."}
                  </p>
                </div>
              )}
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
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-base text-[#F4F2EE]">
                          {rev.user?.name || "Collector"}
                        </span>
                        {rev.is_verified_buyer && (
                          <span className="text-[11px] font-mono text-[#4CAF7D] bg-[#181818] border border-[#4CAF7D]/40 px-2 py-0.5 rounded-[4px]">
                            Verified buyer
                          </span>
                        )}
                      </div>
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
                    {rev.image_url && (
                      <div className="pt-1">
                        <img
                          src={resolveApiMediaUrl(rev.image_url)}
                          alt={rev.title || "Collector review photo"}
                          loading="lazy"
                          className="max-h-56 w-auto rounded-[8px] border border-[#262626] object-contain bg-[#0A0A0A]"
                        />
                      </div>
                    )}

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
