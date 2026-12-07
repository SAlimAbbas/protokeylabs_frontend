import React from 'react'
import { useLocation } from 'react-router-dom'
import { Navbar } from '@/components/Navbar'
import { MobileBottomBar } from '@/components/MobileBottomBar'
import { SearchOverlay } from '@/components/SearchOverlay'
import { CartDrawer } from '@/components/CartDrawer'
import { ToastProvider } from '@/components/Toast'
import { Footer } from '@/components/Footer'
import { useAuthStore } from '@/stores/auth'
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
  const location = useLocation();
  const storeUser = useAuthStore((s) => s.user);
  const resolvedUser = user !== undefined ? user : storeUser;
  const resolvedPath = currentPath || location.pathname;

  return (
    <div className="min-h-screen flex flex-col bg-[#0A0A0A] text-[#F4F2EE] pb-20 md:pb-0">
      <Navbar user={resolvedUser} currentPath={resolvedPath} />
      <SearchOverlay products={products} />
      <CartDrawer />
      <ToastProvider />
      <main className="flex-1 pt-16 min-w-0 overflow-x-hidden">{children}</main>
      <Footer />
      <MobileBottomBar user={resolvedUser} currentPath={resolvedPath} />
    </div>
  );
};
