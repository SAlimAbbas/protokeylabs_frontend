import React from 'react'
import { AccountLayout } from '@/Layouts/AccountLayout'
import { ProductCard } from '@/Components/ProductCard'
import { Button } from '@/Components/Button'
import { useWishlistStore } from '@/stores/wishlist'
import { Product, User } from '@/types'
import { Heart } from 'lucide-react'

export interface WishlistPageProps {
  products?: Product[];
  user: User;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({
  products = [],
  user = { id: 1, name: 'Collector Alim', email: 'collector@example.com' },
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

  // Filter figures saved in wishlist store (or show sample if none yet)
  const wishlistedFigures =
    ids.length > 0 ? allProducts.filter((p) => ids.includes(p.id)) : allProducts.slice(0, 2);

  return (
    <AccountLayout user={user} currentTab="wishlist">
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-4xl text-[#F4F2EE] uppercase tracking-wider">
            MY WISHLIST ({wishlistedFigures.length})
          </h1>
          <p className="text-xs text-[#8A8794]">Saved statues and grail figures you are eyeing.</p>
        </div>

        {wishlistedFigures.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistedFigures.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-12 text-center space-y-4">
            <Heart className="w-12 h-12 text-[#8A8794] mx-auto" />
            <h3 className="font-display text-2xl text-[#F4F2EE]">YOUR WISHLIST IS EMPTY</h3>
            <p className="text-xs text-[#8A8794]">
              Heart figures in the store to save them for later.
            </p>
            <Button variant="primary" size="md" onClick={() => (window.location.href = '/shop')}>
              Explore Collection
            </Button>
          </div>
        )}
      </div>
    </AccountLayout>
  );
};
