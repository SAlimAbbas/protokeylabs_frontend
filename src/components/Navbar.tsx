import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { useUIStore } from '@/stores/ui'
import { User } from '@/types'

export interface NavbarProps {
  user?: User | null;
  currentPath?: string;
}

export const Navbar: React.FC<NavbarProps> = ({ user, currentPath: propPath }) => {
  const location = useLocation();
  const currentPath = propPath || location.pathname;
  const [isScrolled, setIsScrolled] = useState(false);

  const cartCount = useCartStore((state) => state.itemCount());
  const wishlistCount = useWishlistStore((state) => state.ids.length);
  const { openSearch, mobileNavOpen, toggleMobileNav, closeMobileNav } = useUIStore();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Shop', href: '/shop' },
    { label: 'Custom commission', href: '/custom-order' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ];

  const isHomeActive = currentPath === '/';
  const isShopActive = currentPath.startsWith('/shop') || currentPath.startsWith('/collections');
  const isCustomActive = currentPath.startsWith('/custom-order');
  const isProfileActive = currentPath.startsWith('/account') || currentPath === '/login' || currentPath === '/register';

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 h-16 z-50 border-b ${
          isScrolled ? 'bg-[#0A0A0A] border-[#262626]' : 'bg-[#0A0A0A] border-[#262626]'
        }`}
      >
        <div className="max-w-[1280px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <a href="/" className="font-display text-2xl tracking-wider text-[#F4F2EE] hover:text-[#E8A03A] whitespace-nowrap">
            PROTOKEYLABS
          </a>

          <nav className="hidden md:flex items-center space-x-2">
            {navLinks.map((link) => {
              const isActive = currentPath === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2 text-base font-medium rounded-[6px] transition-colors ${
                    isActive
                      ? 'text-[#E8A03A] border-b-2 border-[#E8A03A] rounded-none'
                      : 'text-[#A09FA8] hover:text-[#F4F2EE]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={openSearch}
              className="px-3 py-1.5 rounded-[6px] bg-[#121212] border border-[#262626] text-sm text-[#A09FA8] hover:text-[#F4F2EE] hover:border-[#E8A03A] cursor-pointer"
            >
              Search
            </button>

            <a
              href="/wishlist"
              className="hidden sm:inline-flex px-3 py-1.5 rounded-[6px] bg-[#121212] border border-[#262626] text-sm text-[#A09FA8] hover:text-[#F4F2EE] hover:border-[#E8A03A]"
            >
              Saved ({wishlistCount})
            </a>

            <a
              href="/cart"
              className="px-3 py-1.5 rounded-[6px] bg-[#121212] border border-[#262626] text-sm text-[#F4F2EE] hover:border-[#E8A03A]"
            >
              Cart ({cartCount})
            </a>

            {user ? (
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button
                    type="button"
                    className="px-3 py-1.5 rounded-[6px] bg-[#121212] border border-[#262626] text-sm font-medium text-[#E8A03A] hover:border-[#E8A03A] cursor-pointer max-w-[140px] truncate"
                  >
                    {user.name || 'Account'}
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={8}
                    className="z-[120] min-w-[200px] bg-[#121212] border border-[#262626] rounded-[10px] p-1.5"
                  >
                    <div className="px-3 py-2 border-b border-[#262626] mb-1">
                      <p className="text-sm font-medium text-[#F4F2EE] truncate">{user.name}</p>
                      <p className="text-xs text-[#A09FA8] truncate">{user.email}</p>
                    </div>

                    <DropdownMenu.Item asChild>
                      <a
                        href="/account/orders"
                        className="block px-3 py-2 text-sm text-[#F4F2EE] hover:bg-[#181818] rounded-[6px] cursor-pointer outline-none"
                      >
                        Order history
                      </a>
                    </DropdownMenu.Item>

                    <DropdownMenu.Item asChild>
                      <a
                        href="/account/wishlist"
                        className="block px-3 py-2 text-sm text-[#F4F2EE] hover:bg-[#181818] rounded-[6px] cursor-pointer outline-none"
                      >
                        Saved items
                      </a>
                    </DropdownMenu.Item>

                    <DropdownMenu.Item asChild>
                      <a
                        href="/account/profile"
                        className="block px-3 py-2 text-sm text-[#F4F2EE] hover:bg-[#181818] rounded-[6px] cursor-pointer outline-none"
                      >
                        Profile settings
                      </a>
                    </DropdownMenu.Item>

                    <DropdownMenu.Separator className="h-[1px] bg-[#262626] my-1" />

                    <DropdownMenu.Item asChild>
                      <a
                        href="/logout"
                        className="block px-3 py-2 text-sm text-[#E5605A] hover:bg-[#181818] rounded-[6px] cursor-pointer outline-none"
                      >
                        Sign out
                      </a>
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            ) : (
              <a
                href="/login"
                className="hidden sm:inline-flex px-3 py-1.5 rounded-[6px] border border-[#E8A03A] text-sm font-medium text-[#E8A03A] hover:bg-[#E8A03A] hover:text-[#0A0A0A]"
              >
                Sign in
              </a>
            )}

            <button
              type="button"
              onClick={toggleMobileNav}
              className="md:hidden px-3 py-1.5 rounded-[6px] bg-[#121212] border border-[#262626] text-sm text-[#F4F2EE] cursor-pointer"
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      {/* Text-only sticky mobile navigation bar (z-40 sits below CartDrawer z-[150] and overlays) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#121212] border-t border-[#262626] grid grid-cols-5 items-center text-center"
      >
        <a
          href="/"
          className={`h-full flex items-center justify-center px-1 text-xs font-medium ${
            isHomeActive ? 'text-[#E8A03A] border-t-2 border-[#E8A03A]' : 'text-[#A09FA8] hover:text-[#F4F2EE]'
          }`}
        >
          Home
        </a>

        <a
          href="/shop"
          className={`h-full flex items-center justify-center px-1 text-xs font-medium ${
            isShopActive ? 'text-[#E8A03A] border-t-2 border-[#E8A03A]' : 'text-[#A09FA8] hover:text-[#F4F2EE]'
          }`}
        >
          Shop
        </a>

        <a
          href="/custom-order"
          className={`h-full flex items-center justify-center px-1 text-xs font-medium ${
            isCustomActive ? 'text-[#E8A03A] border-t-2 border-[#E8A03A]' : 'text-[#A09FA8] hover:text-[#F4F2EE]'
          }`}
        >
          Custom
        </a>

        <button
          type="button"
          onClick={openSearch}
          className="h-full flex items-center justify-center px-1 text-xs font-medium text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
        >
          Search
        </button>

        <a
          href={user ? '/account/orders' : '/login'}
          className={`h-full flex items-center justify-center px-1 text-xs font-medium ${
            isProfileActive ? 'text-[#E8A03A] border-t-2 border-[#E8A03A]' : 'text-[#A09FA8] hover:text-[#F4F2EE]'
          }`}
        >
          {user ? 'Account' : 'Sign in'}
        </a>
      </nav>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-[200] md:hidden">
          <div onClick={closeMobileNav} className="absolute inset-0 bg-black/80" />

          <div className="absolute top-0 right-0 bottom-0 w-[85%] max-w-sm bg-[#121212] border-l border-[#262626] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#262626]">
                <span className="font-display text-2xl text-[#E8A03A]">PROTOKEYLABS</span>
                <button
                  type="button"
                  onClick={closeMobileNav}
                  className="px-2.5 py-1 rounded-[6px] border border-[#262626] text-sm text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
                >
                  Close
                </button>
              </div>

              <div className="flex flex-col space-y-3">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={closeMobileNav}
                    className="text-lg font-medium text-[#F4F2EE] hover:text-[#E8A03A] py-1"
                  >
                    {link.label}
                  </a>
                ))}
                <a
                  href="/wishlist"
                  onClick={closeMobileNav}
                  className="text-lg font-medium text-[#F4F2EE] hover:text-[#E8A03A] py-1"
                >
                  Saved ({wishlistCount})
                </a>
              </div>
            </div>

            <div className="pt-6 border-t border-[#262626] flex flex-col gap-3">
              {user ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-[#262626]">
                    <span className="text-base font-medium text-[#F4F2EE] truncate">{user.name}</span>
                    <a href="/logout" className="text-sm text-[#E5605A] hover:underline">
                      Sign out
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href="/account/orders"
                      onClick={closeMobileNav}
                      className="flex-1 py-2 text-center rounded-[6px] bg-[#181818] border border-[#262626] text-sm text-[#F4F2EE]"
                    >
                      Order history
                    </a>
                    <a
                      href="/account/profile"
                      onClick={closeMobileNav}
                      className="flex-1 py-2 text-center rounded-[6px] bg-[#181818] border border-[#262626] text-sm text-[#F4F2EE]"
                    >
                      Profile
                    </a>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <a
                    href="/login"
                    onClick={closeMobileNav}
                    className="flex-1 py-2.5 text-center rounded-[6px] bg-[#181818] border border-[#262626] text-base text-[#F4F2EE]"
                  >
                    Sign in
                  </a>
                  <a
                    href="/register"
                    onClick={closeMobileNav}
                    className="flex-1 py-2.5 text-center rounded-[6px] bg-[#E8A03A] text-base font-semibold text-[#0A0A0A]"
                  >
                    Register
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
