export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  avatar_url?: string;
  is_active?: boolean;
}

export interface Series {
  id: number;
  name: string;
  slug: string;
  description?: string;
  cover_image?: string;
  accent_color: string;
  products_count?: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parent_id?: number | null;
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  count?: number;
}

export interface ProductAttributeSpec {
  id: number;
  attribute_id: number;
  attribute_name: string;
  attribute_slug: string;
  attribute_type: 'checkbox' | 'range' | string;
  value: string;
  slug: string;
}

export interface FacetAttributeOption {
  id: number;
  value: string;
  slug: string;
  count: number;
}

export interface FacetAttributeGroup {
  id: number;
  name: string;
  slug: string;
  type: 'checkbox' | 'range' | string;
  values: FacetAttributeOption[];
}

export interface ProductVariation {
  id?: number;
  product_id?: number;
  scale: string;
  scale_label?: string;
  version?: string | null;
  version_extra_inr?: number | null;
  height_cm?: number;
  price: number;
  compare_price?: number | null;
  price_inr?: number | null;
  compare_price_inr?: number | null;
  sku?: string;
  stock_qty: number;
  is_default?: boolean;
  sort_order?: number;
  image_urls?: string[];
}

export interface ProductImage {
  id?: number;
  url: string;
  media_type?: 'image' | 'video';
  thumbnail_url?: string | null;
  cloudinary_public_id?: string | null;
  alt_text?: string;
  is_primary?: boolean;
  sort_order?: number;
}

export interface ProductTag {
  id: number;
  name: string;
  slug: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  materials_and_finish?: string | null;
  series_id?: number | null;
  series?: Series;
  category_id?: number | null;
  category?: Category;
  brand_id?: number | null;
  brand?: Brand | null;
  attributes?: ProductAttributeSpec[];
  price: number;
  compare_price: number | null;
  price_inr?: number | null;
  compare_price_inr?: number | null;
  sku?: string;
  scale?: string;
  weight_kg?: number;
  height_cm?: number;
  material?: string;
  has_scales?: boolean;
  custom_fields?: Array<{ label: string; value: string }>;
  stock_qty: number;
  estimated_weeks_min?: number;
  estimated_weeks_max?: number;
  low_stock_threshold: number;
  is_active: boolean;
  is_featured: boolean;
  is_new_arrival: boolean;
  view_count?: number;
  images?: ProductImage[];
  primary_image?: ProductImage;
  primary_image_url?: string;
  tags?: ProductTag[];
  reviews?: Review[];
  variations?: ProductVariation[];
  average_rating?: number;
  reviews_count?: number;
}

export interface Review {
  id: number;
  product_id?: number;
  user_id?: number;
  user?: {
    name: string;
    avatar?: string;
    avatar_url?: string;
  };
  rating: number;
  title?: string;
  body: string;
  image_url?: string | null;
  is_verified_buyer?: boolean;
  is_approved?: boolean;
  admin_reply?: string | null;
  admin_replied_at?: string | null;
  created_at: string;
}

export interface ReviewEligibility {
  can_review: boolean;
  has_reviewed: boolean;
  has_delivered_purchase: boolean;
  has_pending_order: boolean;
  reason: 'ok' | 'already_reviewed' | 'email_unverified' | 'awaiting_delivery' | 'purchase_required';
}

export interface ReviewStats {
  average: number;
  count: number;
  distribution: Record<number, number>;
}

export interface CartItem {
  product_id: number;
  variation_id?: number;
  has_scales?: boolean;
  scale?: string;
  version?: string | null;
  version_extra_inr?: number | null;
  height_cm?: number;
  name: string;
  slug: string;
  image: string;
  price: number;
  compare_price: number | null;
  price_inr?: number | null;
  compare_price_inr?: number | null;
  qty: number;
  stock_qty: number;
  series: string;
}

export interface Coupon {
  id?: number;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  min_order_value?: number | null;
  max_discount?: number | null;
  discount?: number;
}

export interface Address {
  id: number;
  user_id?: number;
  label: string;
  name: string;
  phone: string;
  address_line1: string;
  address_line2?: string | null;
  city: string;
  state: string;
  state_code?: string | null;
  pincode: string;
  country: string;
  country_code?: string | null;
  is_default: boolean;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id?: number | null;
  product_name: string;
  scale?: string | null;
  version?: string | null;
  version_extra_inr?: number | null;
  product_sku?: string | null;
  product_image: string;
  product_series?: string | null;
  price: number;
  qty: number;
  subtotal: number;
}

export interface OrderStatusHistory {
  id: number;
  order_id: number;
  from_status?: string | null;
  to_status: string;
  note?: string | null;
  created_at: string;
}

export interface Order {
  id: number;
  order_number: string;
  user_id?: number | null;
  guest_email?: string | null;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  payment_method: 'razorpay' | 'cod' | 'free';
  subtotal: number;
  discount_amount: number;
  shipping_charge: number;
  tax_amount: number;
  total: number;
  display_currency?: string;
  fx_rate?: number;
  display_total?: number;
  gateway_currency?: string | null;
  gateway_fx_rate?: number | null;
  gateway_total?: number | null;
  cod_charge?: number;
  coupon_id?: number | null;
  coupon_code?: string | null;
  coupon_discount?: number;
  shipping_name: string;
  shipping_phone: string;
  shipping_address_line1: string;
  shipping_address_line2?: string | null;
  shipping_city: string;
  shipping_state: string;
  shipping_state_code?: string | null;
  shipping_pincode: string;
  shipping_country: string;
  shipping_country_code?: string | null;
  shipping_method: 'standard' | 'express';
  customer_notes?: string | null;
  admin_notes?: string | null;
  tracking_number?: string | null;
  tracking_url?: string | null;
  shipping_carrier?: string | null;
  confirmed_at?: string | null;
  shipped_at?: string | null;
  delivered_at?: string | null;
  cancelled_at?: string | null;
  items?: OrderItem[];
  status_histories?: OrderStatusHistory[];
  created_at: string;
}

export interface CustomOrderRequest {
  id: number;
  reference_number: string;
  name: string;
  email: string;
  phone: string;
  character_name: string;
  series_reference?: string | null;
  size_preference: 'chibi' | 'standard' | 'large';
  budget_range?: string | null;
  notes?: string | null;
  reference_images?: string[] | null;
  status: 'new' | 'reviewing' | 'quoted' | 'accepted' | 'in_production' | 'shipped' | 'rejected' | 'completed';
  quoted_price?: number | null;
  quoted_at?: string | null;
  created_at: string;
}

export interface PaginatedResource<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  next_page_url?: string | null;
  prev_page_url?: string | null;
}

export type BannerLinkType = 'collection' | 'series' | 'category' | 'product' | 'url' | 'none';

export interface HomeBanner {
  id: number;
  title: string;
  alt: string;
  desktop_url: string;
  mobile_url: string;
  href: string | null;
  external: boolean;
  open_in_new_tab: boolean;
}

export interface CollectionTileItem {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  cover_image?: string | null;
  href: string;
}

export interface PromoTileItem {
  label?: string | null;
  alt: string;
  desktop_url: string;
  mobile_url: string;
  href: string | null;
  external: boolean;
  open_in_new_tab: boolean;
}

export interface HomeTestimonialItem {
  id: number;
  rating: number;
  title?: string | null;
  body: string;
  author_name: string;
  product_name?: string | null;
  product_slug?: string | null;
  created_at?: string | null;
}

export interface HomeFaqItem {
  id: number;
  question: string;
  answer: string;
}

export interface HomeUspItem {
  title: string;
  detail?: string | null;
}

export interface WorkshopGalleryImage {
  url: string;
  caption?: string | null;
  aspect?: 'auto' | 'portrait' | 'landscape' | 'square';
}

export interface HomeShortVideoConfig {
  enabled: boolean;
  url: string | null;
  poster?: string | null;
  title?: string;
  cta_label?: string | null;
  cta_href?: string | null;
  delay_ms: number;
}

export type HomeSectionType =
  | 'banner_hero'
  | 'series_strip'
  | 'statement'
  | 'collection_tiles'
  | 'product_grid'
  | 'product_carousel'
  | 'promo_tiles'
  | 'wide_banner'
  | 'testimonials'
  | 'faq'
  | 'usp_strip'
  | 'commission_cta'
  | 'workshop_gallery';

export interface HomeSectionPayload {
  id: number;
  type: HomeSectionType | string;
  title?: string | null;
  subtitle?: string | null;
  banners?: HomeBanner[];
  series?: Series[];
  headline?: string;
  link_label?: string | null;
  href?: string | null;
  external?: boolean;
  open_in_new_tab?: boolean;
  tiles?: CollectionTileItem[] | PromoTileItem[];
  collection?: {
    id: number;
    name: string;
    slug: string;
    href: string;
  };
  products?: Product[];
  desktop_url?: string;
  mobile_url?: string;
  alt?: string;
  reviews?: HomeTestimonialItem[];
  faqs?: HomeFaqItem[];
  items?: HomeUspItem[];
  cta_label?: string;
  images?: WorkshopGalleryImage[];
}

export interface AdminBanner {
  id: number;
  title: string;
  desktop_image: string;
  mobile_image: string;
  link_type: BannerLinkType;
  link_target?: string | null;
  link_url?: string | null;
  open_in_new_tab: boolean;
  starts_at?: string | null;
  ends_at?: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface AdminCollection {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  cover_image?: string | null;
  type: 'manual' | 'series' | 'category' | 'tag' | 'rule';
  rule?: 'new_arrivals' | 'sale' | 'featured' | 'bestsellers' | null;
  source_id?: number | null;
  product_limit: number;
  is_active: boolean;
  sort_order: number;
  products_count?: number;
  home_sections_count?: number;
  products?: Array<Product & { pivot?: { position: number } }>;
}

export interface AdminHomeSection {
  id: number;
  type: HomeSectionType;
  title?: string | null;
  subtitle?: string | null;
  collection_id?: number | null;
  collection?: { id: number; name: string; slug: string } | null;
  config?: Record<string, unknown> | null;
  is_active: boolean;
  sort_order: number;
}

export interface AdminFaq {
  id: number;
  question: string;
  answer: string;
  is_active: boolean;
  sort_order: number;
}

export interface AppNotification {
  id: number;
  user_id?: number;
  type: string;
  title: string;
  message: string;
  link?: string | null;
  data?: Record<string, unknown> | null;
  read_at?: string | null;
  created_at: string;
}

export interface ContactMessageRow {
  id: number;
  name: string;
  email: string;
  subject?: string | null;
  message: string;
  read_at?: string | null;
  created_at: string;
}
