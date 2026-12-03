import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import * as Tooltip from '@radix-ui/react-tooltip'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { useUIStore } from '@/stores/ui'
import { User } from '@/types'

export interface NavbarProps {
  user?: User | null;
  currentPath?: string;
}

const IconSearch = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
)

const IconHeart = ({ filled = false }: { filled?: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21s-7-4.35-9.33-8.36C.79 9.42 2.41 5.5 6.3 4.74c2.17-.42 4.35.42 5.7 2.09 1.35-1.67 3.53-2.51 5.7-2.09 3.89.76 5.51 4.68 3.63 7.9C19 16.65 12 21 12 21Z" />
  </svg>
)

const IconBag = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 8h12l1 12H5L6 8Z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
)

const IconUser = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-3.87 3.58-6 8-6s8 2.13 8 6" />
  </svg>
)

const IconHome = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V20h5v-5h4v5h5V9.5" />
  </svg>
)

const IconShop = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
)

const IconCommission = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m12 3 2.2 5.3L19.5 10l-5.3 2.2L12 17.5l-2.2-5.3L4.5 10l5.3-1.7L12 3Z" />
    <path d="M19 16v4" />
    <path d="M17 18h4" />
  </svg>
)

const IconMenu = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 7h16" />
    <path d="M4 12h16" />
    <path d="M4 17h16" />
  </svg>
)

const NavIconTooltip: React.FC<{ label: string; children: React.ReactElement }> = ({ label, children }) => (
  <Tooltip.Root>
    <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
    <Tooltip.Portal>
      <Tooltip.Content
        side="bottom"
        sideOffset={8}
        className="z-[130] px-2.5 py-1 rounded-[6px] bg-[#181818] border border-[#262626] text-xs font-medium text-[#F4F2EE] select-none"
      >
        {label}
      </Tooltip.Content>
    </Tooltip.Portal>
  </Tooltip.Root>
)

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
    <Tooltip.Provider delayDuration={120}>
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

          <div className="flex items-center gap-1.5 sm:gap-2">
            <NavIconTooltip label="Search figures">
              <button
                type="button"
                onClick={openSearch}
                title="Search figures"
                aria-label="Search figures"
                className="relative w-10 h-10 inline-flex items-center justify-center rounded-[8px] text-[#A09FA8] hover:text-[#F4F2EE] hover:bg-[#181818] transition-colors cursor-pointer"
              >
                <IconSearch />
              </button>
            </NavIconTooltip>

            <NavIconTooltip label={`Saved (${wishlistCount})`}>
              <a
                href="/wishlist"
                title={`Saved (${wishlistCount})`}
                aria-label={`Saved (${wishlistCount})`}
                className="relative hidden sm:inline-flex w-10 h-10 items-center justify-center rounded-[8px] text-[#A09FA8] hover:text-[#F4F2EE] hover:bg-[#181818] transition-colors"
              >
                <IconHeart filled={wishlistCount > 0} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E8A03A] text-[#0A0A0A] font-mono text-[10px] font-bold flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </a>
            </NavIconTooltip>

            <NavIconTooltip label={`Cart (${cartCount})`}>
              <a
                href="/cart"
                title={`Cart (${cartCount})`}
                aria-label={`Cart (${cartCount})`}
                className="relative w-10 h-10 inline-flex items-center justify-center rounded-[8px] text-[#F4F2EE] hover:text-[#E8A03A] hover:bg-[#181818] transition-colors"
              >
                <IconBag />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E8A03A] text-[#0A0A0A] font-mono text-[10px] font-bold flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </a>
            </NavIconTooltip>

            {user ? (
              <DropdownMenu.Root>
                <NavIconTooltip label={user.name || 'Account'}>
                  <DropdownMenu.Trigger asChild>
                    <button
                      type="button"
                      title={user.name || 'Account'}
                      aria-label={user.name || 'Account'}
                      className="w-10 h-10 inline-flex items-center justify-center rounded-[8px] text-[#E8A03A] hover:bg-[#181818] transition-colors cursor-pointer"
                    >
                      <IconUser />
                    </button>
                  </DropdownMenu.Trigger>
                </NavIconTooltip>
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
              <NavIconTooltip label="Sign in">
                <a
                  href="/login"
                  title="Sign in"
                  aria-label="Sign in"
                  className="hidden sm:inline-flex w-10 h-10 items-center justify-center rounded-[8px] text-[#E8A03A] hover:bg-[#181818] transition-colors"
                >
                  <IconUser />
                </a>
              </NavIconTooltip>
            )}

            <button
              type="button"
              onClick={toggleMobileNav}
              title="Menu"
              aria-label="Open navigation menu"
              className="md:hidden w-10 h-10 inline-flex items-center justify-center rounded-[8px] text-[#F4F2EE] hover:bg-[#181818] cursor-pointer"
            >
              <IconMenu />
            </button>
          </div>
        </div>
      </header>

      {/* Sticky mobile bottom navigation dock matching dark mobile reference */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-3 left-3 right-3 z-40 bg-[#121212] border border-[#262626] rounded-2xl px-2 py-1.5 grid grid-cols-5 items-center"
      >
        <a
          href="/"
          title="Home"
          aria-label="Home"
          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[11px] font-medium transition-colors ${
            isHomeActive ? 'text-[#E8A03A]' : 'text-[#A09FA8] hover:text-[#F4F2EE]'
          }`}
        >
          <IconHome />
          <span>Home</span>
        </a>

        <a
          href="/shop"
          title="Shop"
          aria-label="Shop"
          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[11px] font-medium transition-colors ${
            isShopActive ? 'text-[#E8A03A]' : 'text-[#A09FA8] hover:text-[#F4F2EE]'
          }`}
        >
          <IconShop />
          <span>Shop</span>
        </a>

        <div className="flex items-center justify-center">
          <a
            href="/custom-order"
            title="Custom commission"
            aria-label="Custom commission"
            className={`w-11 h-11 rounded-full flex items-center justify-center -mt-4 border-4 border-[#0A0A0A] transition-colors ${
              isCustomActive
                ? 'bg-[#F4F2EE] text-[#0A0A0A]'
                : 'bg-[#E8A03A] text-[#0A0A0A] hover:bg-[#C4821E]'
            }`}
          >
            <IconCommission />
          </a>
        </div>

        <button
          type="button"
          onClick={openSearch}
          title="Search"
          aria-label="Search"
          className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[11px] font-medium text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer"
        >
          <IconSearch />
          <span>Search</span>
        </button>

        <a
          href={user ? '/account/orders' : '/login'}
          title={user ? 'Account' : 'Sign in'}
          aria-label={user ? 'Account' : 'Sign in'}
          className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-xl text-[11px] font-semibold transition-colors ${
            isProfileActive
              ? 'bg-[#E8A03A] text-[#0A0A0A]'
              : 'flex-col text-[#A09FA8] hover:text-[#F4F2EE]'
          }`}
        >
          <IconUser />
          <span>{user ? 'Profile' : 'Sign in'}</span>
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
    </Tooltip.Provider>
  );
};
