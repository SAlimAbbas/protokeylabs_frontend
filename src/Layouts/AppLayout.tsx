import React from 'react'
import { LenisProvider } from '@/Components/LenisProvider'
import { MagneticCursor } from '@/Components/MagneticCursor'
import { Navbar } from '@/Components/Navbar'
import { SearchOverlay } from '@/Components/SearchOverlay'
import { CartDrawer } from '@/Components/CartDrawer'
import { ToastProvider } from '@/Components/Toast'
import { Footer } from '@/Components/Footer'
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
    <LenisProvider>
      <MagneticCursor />
      <div className="min-h-screen flex flex-col bg-[#0A0A0A] text-[#F4F2EE]">
        <Navbar user={user} currentPath={currentPath} />
        <SearchOverlay products={products} />
        <CartDrawer />
        <ToastProvider />
        <main className="flex-1 pt-16">{children}</main>
        <Footer />
      </div>
    </LenisProvider>
  );
};
