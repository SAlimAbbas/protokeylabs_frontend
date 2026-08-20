import React, { useState, useEffect } from 'react'
import { Home } from '@/Pages/Home'
import { ShopIndex } from '@/Pages/Shop/Index'
import { ShopShow } from '@/Pages/Shop/Show'
import { CartIndex } from '@/Pages/Cart/Index'
import { CheckoutIndex } from '@/Pages/Checkout/Index'
import { CheckoutSuccess } from '@/Pages/Checkout/Success'
import { Login } from '@/Pages/Auth/Login'
import { Register } from '@/Pages/Auth/Register'
import { ForgotPassword } from '@/Pages/Auth/ForgotPassword'
import { ResetPassword } from '@/Pages/Auth/ResetPassword'
import { VerifyEmail } from '@/Pages/Auth/VerifyEmail'
import { OrdersIndex } from '@/Pages/Account/Orders/Index'
import { OrderShow } from '@/Pages/Account/Orders/Show'
import { WishlistPage } from '@/Pages/Account/Wishlist'
import { Profile } from '@/Pages/Account/Profile'
import { AddressesPage } from '@/Pages/Account/Addresses'
import { ChangePassword } from '@/Pages/Account/ChangePassword'
import { CustomOrderIndex } from '@/Pages/CustomOrder/Index'
import { CustomOrderSuccess } from '@/Pages/CustomOrder/Success'
import { About } from '@/Pages/About'
import { Contact } from '@/Pages/Contact'
import { PrivacyPolicy } from '@/Pages/Legal/Privacy'
import { RefundPolicy } from '@/Pages/Legal/Refunds'
import { ShippingPolicy } from '@/Pages/Legal/Shipping'
import { TermsOfService } from '@/Pages/Legal/Terms'
import { NotFound } from '@/Pages/Errors/404'
import { Product, User } from '@/types'

export const App: React.FC = () => {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handleLocationChange);

    // Intercept internal clicks
    const handleClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a');
      if (
        target &&
        target.href &&
        target.origin === window.location.origin &&
        !target.getAttribute('target') &&
        !target.getAttribute('download') &&
        !target.href.includes('#')
      ) {
        e.preventDefault();
        window.history.pushState({}, '', target.href);
        setCurrentPath(window.location.pathname);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    document.addEventListener('click', handleClick);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      document.removeEventListener('click', handleClick);
    };
  }, []);

  const sampleUser: User = {
    id: 1,
    name: 'Collector Alim',
    email: 'collector@protokeylab.com',
    phone: '+91 98765 43210',
    avatar: '',
  };

  const sampleProducts: Product[] = [
    {
      id: 1,
      name: 'Tanjiro Kamado — Hinokami Kagura',
      slug: 'tanjiro-kamado-hinokami-kagura',
      short_description: 'Hand-painted 25cm resin statue with flame dragon resin effect.',
      description:
        'Stunning collectible piece capturing Tanjiro mid-strike with the Sun Breathing style. Features multi-layered acrylic flame gradations, metallic sword highlights, and an engraved resin display base.',
      price: 89.99,
      compare_price: 109.99,
      stock_qty: 4,
      low_stock_threshold: 5,
      weight_kg: 0.95,
      height_cm: 26.5,
      material: '8K UV Resin & Acrylics',
      sku: 'PKL-DS-001',
      is_active: true,
      is_featured: true,
      is_new_arrival: false,
      series: { id: 1, name: 'Demon Slayer', slug: 'demon-slayer', accent_color: '#C94040' },
      primary_image_url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80',
      images: [
        { id: 1, url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80', sort_order: 0, is_primary: true },
        { id: 2, url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&auto=format&fit=crop&q=80', sort_order: 1 },
      ],
    },
    {
      id: 2,
      name: 'Jett — Tailwind Operator',
      slug: 'jett-tailwind-operator',
      short_description: 'Dynamic pose with wind cloud acrylic base.',
      description:
        'Hand-painted with vibrant neon wind accents, signature kunai blades, and ultra-crisp facial rendering. Finished with satin coat on garments and glossy eyes.',
      price: 79.99,
      compare_price: null,
      stock_qty: 7,
      low_stock_threshold: 5,
      weight_kg: 0.8,
      height_cm: 24.0,
      material: '8K UV Resin',
      sku: 'PKL-VAL-001',
      is_active: true,
      is_featured: true,
      is_new_arrival: true,
      series: { id: 2, name: 'Valorant', slug: 'valorant', accent_color: '#5B9CF6' },
      primary_image_url: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=800&auto=format&fit=crop&q=80',
      images: [
        { id: 1, url: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=800&auto=format&fit=crop&q=80', sort_order: 0, is_primary: true },
      ],
    },
    {
      id: 3,
      name: 'Anby Demara — Electric Stunner',
      slug: 'anby-demara-electric-stunner',
      short_description: 'Precision resin figure with translucent lightning sword blade.',
      description: 'Crafted with premium matte coat, electro-blade effects, and headphone details.',
      price: 94.99,
      compare_price: 115.0,
      stock_qty: 3,
      low_stock_threshold: 5,
      weight_kg: 0.9,
      height_cm: 25.0,
      material: '8K UV Resin',
      sku: 'PKL-ZZZ-001',
      is_active: true,
      is_featured: true,
      is_new_arrival: true,
      series: { id: 3, name: 'Zenless Zone Zero', slug: 'zenless-zone-zero', accent_color: '#4ECDC4' },
      primary_image_url: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&auto=format&fit=crop&q=80',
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
      weight_kg: 0.85,
      height_cm: 22.0,
      material: '8K UV Resin',
      sku: 'PKL-DS-002',
      is_active: true,
      is_featured: true,
      is_new_arrival: false,
      series: { id: 1, name: 'Demon Slayer', slug: 'demon-slayer', accent_color: '#C94040' },
      primary_image_url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&auto=format&fit=crop&q=80',
    },
  ];

  // Route matching
  if (currentPath === '/' || currentPath === '') {
    return <Home user={sampleUser} featuredProducts={sampleProducts} heroProduct={sampleProducts[0]} />;
  }

  if (currentPath === '/shop') {
    return <ShopIndex user={sampleUser} products={sampleProducts} />;
  }

  if (currentPath.startsWith('/shop/')) {
    const slug = currentPath.replace('/shop/', '');
    const found = sampleProducts.find((p) => p.slug === slug) || sampleProducts[0];
    const related = sampleProducts.filter((p) => p.id !== found.id);
    return <ShopShow user={sampleUser} product={found} relatedProducts={related} />;
  }

  if (currentPath === '/cart') {
    return <CartIndex user={sampleUser} />;
  }

  if (currentPath === '/checkout') {
    return <CheckoutIndex user={sampleUser} />;
  }

  if (currentPath.startsWith('/checkout/success')) {
    return <CheckoutSuccess />;
  }

  if (currentPath === '/login') {
    return <Login />;
  }

  if (currentPath === '/register') {
    return <Register />;
  }

  if (currentPath === '/forgot-password') {
    return <ForgotPassword />;
  }

  if (currentPath.startsWith('/reset-password')) {
    return <ResetPassword />;
  }

  if (currentPath === '/email/verify') {
    return <VerifyEmail />;
  }

  if (currentPath === '/account/orders') {
    return <OrdersIndex user={sampleUser} />;
  }

  if (currentPath.startsWith('/account/orders/')) {
    return <OrderShow user={sampleUser} />;
  }

  if (currentPath === '/account/wishlist') {
    return <WishlistPage user={sampleUser} products={sampleProducts} />;
  }

  if (currentPath === '/account/profile') {
    return <Profile user={sampleUser} />;
  }

  if (currentPath === '/account/addresses') {
    return <AddressesPage user={sampleUser} />;
  }

  if (currentPath === '/account/change-password') {
    return <ChangePassword user={sampleUser} />;
  }

  if (currentPath === '/custom-order') {
    return <CustomOrderIndex user={sampleUser} />;
  }

  if (currentPath.startsWith('/custom-order/success')) {
    return <CustomOrderSuccess />;
  }

  if (currentPath === '/about') {
    return <About />;
  }

  if (currentPath === '/contact') {
    return <Contact />;
  }

  if (currentPath === '/privacy-policy') {
    return <PrivacyPolicy />;
  }

  if (currentPath === '/refund-policy') {
    return <RefundPolicy />;
  }

  if (currentPath === '/shipping-policy') {
    return <ShippingPolicy />;
  }

  if (currentPath === '/terms') {
    return <TermsOfService />;
  }

  return <NotFound />;
};
