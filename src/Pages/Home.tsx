import React, { Suspense, lazy } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AppLayout } from '@/Layouts/AppLayout'
import { storefrontApi } from '@/services/api'
import { HomeBanner, HomeSectionPayload, Product, User } from '@/types'
import { Skeleton } from '@/components/ui/skeleton'
import { ProductCardSkeleton } from '@/components/ProductCard'

const HeroBannerSection = lazy(() =>
  import('@/components/home/HeroBannerSection').then((m) => ({ default: m.HeroBannerSection }))
)
const SeriesStripSection = lazy(() =>
  import('@/components/home/SeriesStripSection').then((m) => ({ default: m.SeriesStripSection }))
)
const StatementSection = lazy(() =>
  import('@/components/home/StatementSection').then((m) => ({ default: m.StatementSection }))
)
const CollectionTilesSection = lazy(() =>
  import('@/components/home/CollectionTilesSection').then((m) => ({ default: m.CollectionTilesSection }))
)
const ProductGridSection = lazy(() =>
  import('@/components/home/ProductGridSection').then((m) => ({ default: m.ProductGridSection }))
)
const ProductCarouselSection = lazy(() =>
  import('@/components/home/ProductCarouselSection').then((m) => ({ default: m.ProductCarouselSection }))
)
const PromoTilesSection = lazy(() =>
  import('@/components/home/PromoTilesSection').then((m) => ({ default: m.PromoTilesSection }))
)
const WideBannerSection = lazy(() =>
  import('@/components/home/WideBannerSection').then((m) => ({ default: m.WideBannerSection }))
)
const TestimonialsSection = lazy(() =>
  import('@/components/home/TestimonialsSection').then((m) => ({ default: m.TestimonialsSection }))
)
const FaqSection = lazy(() =>
  import('@/components/home/FaqSection').then((m) => ({ default: m.FaqSection }))
)
const UspStripSection = lazy(() =>
  import('@/components/home/UspStripSection').then((m) => ({ default: m.UspStripSection }))
)
const CommissionCtaSection = lazy(() =>
  import('@/components/home/CommissionCtaSection').then((m) => ({ default: m.CommissionCtaSection }))
)
const WorkshopMasonrySection = lazy(() =>
  import('@/components/home/WorkshopMasonrySection').then((m) => ({ default: m.WorkshopMasonrySection }))
)
import { ShortVideoPopup } from '@/components/home/ShortVideoPopup'

export interface HomeProps {
  user?: User | null;
}

const HomeSkeleton: React.FC = () => (
  <div className="space-y-10 pb-12">
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2">
      <Skeleton className="w-full aspect-[4/5] md:aspect-[8/3] rounded-[10px]" />
    </div>

    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 border-t border-[#262626]">
      <Skeleton className="h-9 w-52 mb-6" />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="w-full aspect-[4/3] rounded-[10px]" />
        ))}
      </div>
    </div>

    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 border-t border-[#262626]">
      <Skeleton className="h-9 w-60 mb-6" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  </div>
);

const SectionFallback: React.FC<{ type: string }> = ({ type }) => {
  if (type === 'banner_hero' || type === 'wide_banner') {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Skeleton className="w-full aspect-[4/5] md:aspect-[8/3] rounded-[10px]" />
      </div>
    );
  }
  if (type === 'product_grid' || type === 'product_carousel') {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Skeleton className="h-32 w-full rounded-[10px]" />
    </div>
  );
};

function renderSection(section: HomeSectionPayload, banners: HomeBanner[]) {
  switch (section.type) {
    case 'banner_hero': {
      const heroBanners = section.banners && section.banners.length > 0 ? section.banners : banners;
      if (heroBanners.length === 0) return null;
      return <HeroBannerSection banners={heroBanners} />;
    }
    case 'series_strip':
      return <SeriesStripSection section={section} />;
    case 'statement':
      return <StatementSection section={section} />;
    case 'collection_tiles':
      return <CollectionTilesSection section={section} />;
    case 'product_grid':
      return <ProductGridSection section={section} />;
    case 'product_carousel':
      return <ProductCarouselSection section={section} />;
    case 'promo_tiles':
      return <PromoTilesSection section={section} />;
    case 'wide_banner':
      return <WideBannerSection section={section} />;
    case 'testimonials':
      return <TestimonialsSection section={section} />;
    case 'faq':
      return <FaqSection section={section} />;
    case 'usp_strip':
      return <UspStripSection section={section} />;
    case 'commission_cta':
      return <CommissionCtaSection section={section} />;
    case 'workshop_gallery':
      return <WorkshopMasonrySection section={section} />;
    default:
      return null;
  }
}

export const Home: React.FC<HomeProps> = ({ user }) => {
  const { data: homeData, isLoading } = useQuery({
    queryKey: ['home'],
    queryFn: storefrontApi.getHome,
    staleTime: 60_000,
  });

  const banners: HomeBanner[] = homeData?.banners || [];
  const sections: HomeSectionPayload[] = homeData?.sections || [];
  const productsList: Product[] = homeData?.featuredProducts || [];
  const storeName: string = homeData?.settings?.store_name || 'ProtoKeyLabs';
  const pageTitle = banners.length > 0 && banners[0]?.title ? banners[0].title : storeName;

  return (
    <AppLayout user={user} products={productsList} currentPath="/">
      <h1 className="sr-only">{pageTitle}</h1>

      {isLoading && !homeData ? (
        <HomeSkeleton />
      ) : (
        <div className="pb-12">
          {sections.map((section) => {
            const node = renderSection(section, banners);
            if (!node) return null;
            return (
              <Suspense key={section.id} fallback={<SectionFallback type={section.type} />}>
                {node}
              </Suspense>
            );
          })}
        </div>
      )}

      <ShortVideoPopup config={homeData?.settings?.short_video} />
    </AppLayout>
  );
};
