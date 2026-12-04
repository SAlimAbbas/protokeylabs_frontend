import React from 'react'
import { Navbar } from '@/components/Navbar'
import { MobileBottomBar } from '@/components/MobileBottomBar'
import { SearchOverlay } from '@/components/SearchOverlay'
import { CartDrawer } from '@/components/CartDrawer'
import { ToastProvider } from '@/components/Toast'
import { Footer } from '@/components/Footer'
import { User, Product } from '@/types'

export interface AppLayoutProps {
  user?: User | null;
  products?: Product[];
  currentPath?: string;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  user,
  products = [],
  currentPath,
  children,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#0A0A0A] text-[#F4F2EE] pb-20 md:pb-0">
      <Navbar user={user} currentPath={currentPath} />
      <SearchOverlay products={products} />
      <CartDrawer />
      <ToastProvider />
      <main className="flex-1 pt-16">{children}</main>
      <Footer />
      <MobileBottomBar user={user} currentPath={currentPath} />
    </div>
  );
};
