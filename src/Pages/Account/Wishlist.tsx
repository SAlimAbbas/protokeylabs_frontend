import React from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { ProductCard } from '@/Components/ProductCard'
import { Breadcrumb } from '@/Components/Breadcrumb'
import { Button } from '@/Components/Button'
import { useWishlistStore } from '@/stores/wishlist'
import { Product, User } from '@/types'
import { Heart, ShoppingBag, ArrowRight } from 'lucide-react'

export interface WishlistPageProps {
  products?: Product[];
  user?: User | null;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({
  products = [],
  user,
}) => {
  const { ids } = useWishlistStore();

  const allProducts: Product[] = products.length > 0 ? products : [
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
  ];

  // Filter figures saved in wishlist store
  const wishlistedFigures = allProducts.filter((p) => ids.includes(p.id));

  return (
    <AppLayout user={user} products={allProducts} currentPath="/wishlist">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 bg-[#0A0A0A]">
        {/* Header */}
        <div className="mb-8">
          <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Wishlist' }]} />
          <h1 className="font-display text-4xl sm:text-5xl text-[#F4F2EE] uppercase tracking-wider mt-3">
            SAVED STATUES ({wishlistedFigures.length})
          </h1>
          <p className="text-base text-[#A09FA8] mt-1">
            Grail collectible figures and 3D sculpts you are eyeing for your showcase.
          </p>
        </div>

        {wishlistedFigures.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {wishlistedFigures.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="bg-[#121212] rounded-3xl p-12 sm:p-20 text-center max-w-xl mx-auto my-12 space-y-6">
            <div className="w-20 h-20 rounded-full bg-[#181818] flex items-center justify-center mx-auto text-[#E8A03A]">
              <Heart className="w-10 h-10" />
            </div>
            <h2 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wider">
              YOUR WISHLIST IS EMPTY
            </h2>
            <p className="text-base text-[#A09FA8] leading-relaxed">
              Click the heart icon on any collectible figure to save it to your wishlist and monitor stock drops.
            </p>
            <div className="pt-2">
              <Button variant="primary" size="lg" onClick={() => (window.location.href = '/shop')}>
                Explore Collection
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};
