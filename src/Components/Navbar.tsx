import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, ShoppingBag, Heart, Menu, X, User as UserIcon, LogOut, Package, Settings } from 'lucide-react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { useUIStore } from '@/stores/ui'
import { User } from '@/types'

export interface NavbarProps {
  user?: User | null;
  currentPath?: string;
}

export const Navbar: React.FC<NavbarProps> = ({ user, currentPath = '/' }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);

  const cartCount = useCartStore((state) => state.itemCount());
  const wishlistCount = useWishlistStore((state) => state.ids.length);
  const { openSearch, mobileNavOpen, toggleMobileNav, closeMobileNav } = useUIStore();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Shop', href: '/shop' },
    { label: 'Custom Order', href: '/custom-order' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 h-16 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-[#0A0A0A]/90 backdrop-blur-xl border-b border-[#1A1A1A] shadow-lg'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Brand Logo */}
          <a href="/" className="flex items-center gap-2 group cursor-pointer">
            {/* Hexagonal Resin Glyph */}
            <div className="w-8 h-8 rounded-lg bg-[#141414] border border-[#E8A03A] flex items-center justify-center shadow-[0_0_12px_rgba(232,160,58,0.3)] group-hover:scale-105 transition-transform">
              <svg className="w-5 h-5 text-[#E8A03A]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L2 7v10l10 5 10-5V7L12 2zm0 2.8L19.5 8 12 11.2 4.5 8 12 4.8zM4 9.8l7 3.1v7.3l-7-3.5V9.8zm16 6.9l-7 3.5v-7.3l7-3.1v6.9z" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-display text-2xl tracking-wider text-[#F4F2EE] group-hover:text-[#E8A03A] transition-colors leading-none">
                PROTOKEYLABS
              </span>
              <span className="text-[9px] uppercase tracking-[0.25em] text-[#8A8794] font-semibold -mt-0.5">
                Anime Collectibles
              </span>
            </div>
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => {
              const isActive = currentPath === link.href;
              return (
                <a
                  key={link.label}
                  href={link.href}
                  onMouseEnter={() => setHoveredNav(link.label)}
                  onMouseLeave={() => setHoveredNav(null)}
                  className={`relative px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                    isActive ? 'text-[#F4F2EE] font-semibold' : 'text-[#8A8794] hover:text-[#F4F2EE]'
                  }`}
                >
                  {link.label}
                  {/* Sliding Underline Indicator */}
                  {hoveredNav === link.label && (
                    <motion.div
                      layoutId="nav-underline"
                      className="absolute bottom-0 left-3 right-3 h-[2px] bg-[#E8A03A] shadow-[0_0_8px_rgba(232,160,58,0.8)]"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.3 }}
                    />
                  )}
                  {isActive && !hoveredNav && (
                    <div className="absolute bottom-0 left-3 right-3 h-[2px] bg-[#E8A03A]" />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Search Trigger */}
            <button
              type="button"
              onClick={openSearch}
              className="p-2 rounded-xl text-[#8A8794] hover:text-[#F4F2EE] hover:bg-[#141414] transition-colors cursor-pointer"
              aria-label="Search figures"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Wishlist Link */}
            <a
              href="/wishlist"
              className="relative p-2 rounded-xl text-[#8A8794] hover:text-[#E8A03A] hover:bg-[#141414] transition-colors cursor-pointer"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#E8A03A] text-[#0A0A0A] font-mono text-[10px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </a>

            {/* Cart Link with Animated Badge */}
            <a
              href="/cart"
              className="relative p-2 rounded-xl text-[#8A8794] hover:text-[#E8A03A] hover:bg-[#16161C] transition-colors cursor-pointer"
              aria-label="Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              <AnimatePresence mode="popLayout">
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0, rotate: -12 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                    className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#E8A03A] text-[#0E0E12] font-mono text-[10px] font-bold flex items-center justify-center shadow-[0_0_8px_rgba(232,160,58,0.6)]"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </a>

            {/* User Auth Dropdown */}
            {user ? (
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button className="flex items-center gap-2 p-1 pl-2 rounded-xl bg-[#16161C] border border-[#2A2A34] hover:border-[#E8A03A] transition-colors cursor-pointer">
                    <div className="w-6 h-6 rounded-full bg-[#E8A03A] text-[#0E0E12] font-bold text-xs flex items-center justify-center">
                      {(user.name || 'Collector').charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden sm:inline text-xs font-semibold text-[#F4F2EE] max-w-[90px] truncate">
                      {user.name || 'Account'}
                    </span>
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={8}
                    className="z-[120] min-w-[180px] bg-[#1E1E28] border border-[#2A2A34] rounded-xl p-1.5 shadow-2xl animate-in fade-in zoom-in-95 duration-150"
                  >
                    <div className="px-3 py-2 border-b border-[#2A2A34] mb-1">
                      <p className="text-xs font-semibold text-[#F4F2EE] truncate">{user.name || 'Collector'}</p>
                      <p className="text-[11px] text-[#8A8794] truncate">{user.email || ''}</p>
                    </div>

                    <DropdownMenu.Item asChild>
                      <a
                        href="/account/orders"
                        className="flex items-center gap-2 px-3 py-2 text-xs text-[#F4F2EE] hover:bg-[#2A2A34] rounded-lg transition-colors cursor-pointer outline-none"
                      >
                        <Package className="w-4 h-4 text-[#E8A03A]" /> My Orders
                      </a>
                    </DropdownMenu.Item>

                    <DropdownMenu.Item asChild>
                      <a
                        href="/account/wishlist"
                        className="flex items-center gap-2 px-3 py-2 text-xs text-[#F4F2EE] hover:bg-[#2A2A34] rounded-lg transition-colors cursor-pointer outline-none"
                      >
                        <Heart className="w-4 h-4 text-[#E8A03A]" /> Wishlist
                      </a>
                    </DropdownMenu.Item>

                    <DropdownMenu.Item asChild>
                      <a
                        href="/account/profile"
                        className="flex items-center gap-2 px-3 py-2 text-xs text-[#F4F2EE] hover:bg-[#2A2A34] rounded-lg transition-colors cursor-pointer outline-none"
                      >
                        <Settings className="w-4 h-4 text-[#E8A03A]" /> Settings
                      </a>
                    </DropdownMenu.Item>

                    <DropdownMenu.Separator className="h-[1px] bg-[#2A2A34] my-1" />

                    <DropdownMenu.Item asChild>
                      <a
                        href="/logout"
                        className="flex items-center gap-2 px-3 py-2 text-xs text-[#FF7A7A] hover:bg-[#C94040]/20 rounded-lg transition-colors cursor-pointer outline-none"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </a>
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            ) : (
              <a
                href="/login"
                className="hidden sm:inline-flex text-xs uppercase font-semibold tracking-wider text-[#E8A03A] hover:text-[#F4F2EE] px-3 py-2 rounded-lg transition-colors cursor-pointer"
              >
                Sign In
              </a>
            )}

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={toggleMobileNav}
              className="md:hidden p-2 rounded-xl text-[#8A8794] hover:text-[#F4F2EE] transition-colors cursor-pointer"
              aria-label="Toggle mobile menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <div className="fixed inset-0 z-[200] md:hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMobileNav}
              className="absolute inset-0 bg-[#0E0E12]/80 backdrop-blur-md"
            />

            {/* Drawer Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute top-0 right-0 bottom-0 w-[85%] max-w-sm bg-[#0E0E12] border-l border-[#2A2A34] p-6 flex flex-col justify-between shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between mb-8">
                  <span className="font-display text-2xl text-[#E8A03A]">PROTOKEYLABS</span>
                  <button
                    onClick={closeMobileNav}
                    className="p-2 rounded-lg text-[#8A8794] hover:text-[#F4F2EE] cursor-pointer"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="flex flex-col space-y-4">
                  {navLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      onClick={closeMobileNav}
                      className="font-display text-3xl text-[#F4F2EE] hover:text-[#E8A03A] transition-colors tracking-wide uppercase"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>

              {/* Bottom Drawer Actions */}
              <div className="pt-6 border-t border-[#2A2A34] flex flex-col gap-3">
                {user ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-[#2A2A34]">
                      <span className="text-sm font-semibold text-[#F4F2EE] truncate">{user.name || 'Collector'}</span>
                      <a href="/logout" className="text-xs text-[#FF7A7A] hover:underline">Sign Out</a>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href="/account/orders"
                        onClick={closeMobileNav}
                        className="flex-1 py-2 text-center rounded-xl bg-[#16161C] border border-[#2A2A34] text-xs font-semibold text-[#F4F2EE] hover:border-[#E8A03A] transition-colors"
                      >
                        My Orders
                      </a>
                      <a
                        href="/account/profile"
                        onClick={closeMobileNav}
                        className="flex-1 py-2 text-center rounded-xl bg-[#16161C] border border-[#2A2A34] text-xs font-semibold text-[#F4F2EE] hover:border-[#E8A03A] transition-colors"
                      >
                        Profile
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <a
                      href="/login"
                      className="flex-1 py-3 text-center rounded-xl bg-[#16161C] border border-[#2A2A34] text-sm font-semibold text-[#F4F2EE]"
                    >
                      Sign In
                    </a>
                    <a
                      href="/register"
                      className="flex-1 py-3 text-center rounded-xl bg-[#E8A03A] text-sm font-semibold text-[#0E0E12]"
                    >
                      Register
                    </a>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
