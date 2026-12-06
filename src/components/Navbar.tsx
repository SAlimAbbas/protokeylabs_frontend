import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useCartStore } from "@/stores/cart";
import { useWishlistStore } from "@/stores/wishlist";
import { useUIStore } from "@/stores/ui";
import { useCurrencyStore } from "@/stores/currency";
import { customerApi } from "@/services/api";
import { AppNotification, User } from "@/types";
import {
  BellIcon,
  CartIcon,
  CloseIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from "@/components/icons";

export interface NavbarProps {
  user?: User | null;
  currentPath?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  currentPath: propPath,
}) => {
  const location = useLocation();
  const currentPath = propPath || location.pathname;
  const [isScrolled, setIsScrolled] = useState(false);
  const [badgePopKey, setBadgePopKey] = useState(0);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const cartCount = useCartStore((state) => state.itemCount());
  const wishlistCount = useWishlistStore((state) => state.ids.length);
  const { openSearch, mobileNavOpen, toggleMobileNav, closeMobileNav } =
    useUIStore();
  const currency = useCurrencyStore((state) => state.currency);
  const supportedCurrencies = useCurrencyStore(
    (state) => state.supportedCurrencies,
  );
  const setCurrency = useCurrencyStore((state) => state.setCurrency);
  const prevCartCount = useRef(cartCount);

  useEffect(() => {
    if (!user?.id) {
      setNotifications([]);
      setUnreadNotifications(0);
      return;
    }

    let cancelled = false;
    const loadNotifications = async () => {
      try {
        const res = await customerApi.getNotifications(1);
        if (!cancelled) {
          setNotifications((res.notifications || []).slice(0, 5));
          setUnreadNotifications(res.unread_count ?? 0);
        }
      } catch {
        // silent when session invalid
      }
    };

    void loadNotifications();
    const timer = window.setInterval(() => {
      void loadNotifications();
    }, 60000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [user?.id]);

  const handleMarkCustomerNotifRead = async (item: AppNotification) => {
    if (item.read_at) return;
    try {
      const res = await customerApi.markNotificationRead(item.id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, read_at: new Date().toISOString() } : n)),
      );
      setUnreadNotifications(res.unread_count ?? Math.max(0, unreadNotifications - 1));
    } catch {
      // ignore
    }
  };

  const handleMarkAllCustomerNotifsRead = async () => {
    try {
      await customerApi.markAllNotificationsRead();
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() })),
      );
      setUnreadNotifications(0);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (cartCount !== prevCartCount.current) {
      prevCartCount.current = cartCount;
      setBadgePopKey((k) => k + 1);
    }
  }, [cartCount]);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    { label: "Custom commission", href: "/custom-order" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  const legalLinks = [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Shipping Policy", href: "/shipping-policy" },
    { label: "Refund Policy", href: "/refund-policy" },
    { label: "Terms of Service", href: "/terms" },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 h-16 z-50 border-b ${
          isScrolled
            ? "bg-[#0A0A0A] border-[#262626]"
            : "bg-[#0A0A0A] border-[#262626]"
        }`}
      >
        <div className="max-w-[1280px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <a
              href="/"
              className="font-display text-2xl tracking-wider text-[#F4F2EE] hover:text-[#E8A03A] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A] rounded-[6px]"
            >
              PROTOKEYLABS
            </a>

            <button
              type="button"
              onClick={openSearch}
              title="Search"
              aria-label="Search figures"
              className="md:hidden w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[8px] text-[#A09FA8] hover:text-[#F4F2EE] hover:bg-[#181818] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
            >
              <SearchIcon size={20} />
            </button>
          </div>

          <nav className="hidden md:flex items-center space-x-2">
            {navLinks.map((link) => {
              const isActive = currentPath === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`px-3 py-2 text-base font-medium rounded-[6px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A] ${
                    isActive
                      ? "text-[#E8A03A] border-b-2 border-[#E8A03A] rounded-none"
                      : "text-[#A09FA8] hover:text-[#F4F2EE]"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <div className="hidden md:flex items-center gap-1.5">
              <select
                aria-label="Header display currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="h-9 bg-[#121212] text-[#F4F2EE] font-mono text-xs rounded-[6px] hover:border-[#E8A03A] px-2 outline-none cursor-pointer hover:bg-[#181818] transition-colors"
              >
                {supportedCurrencies.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={openSearch}
                title="Search"
                aria-label="Search figures"
                className="group relative w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[8px] text-[#A09FA8] hover:text-[#F4F2EE] hover:bg-[#181818] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
              >
                <SearchIcon size={20} />
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute top-full mt-1.5 px-2 py-0.5 rounded-[4px] bg-[#181818] border border-[#262626] text-[11px] font-medium text-[#F4F2EE] whitespace-nowrap">
                  Search
                </span>
              </button>

              <a
                href="/wishlist"
                title={`Saved (${wishlistCount})`}
                aria-label={`Wishlist (${wishlistCount})`}
                className="group relative w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[8px] text-[#A09FA8] hover:text-[#F4F2EE] hover:bg-[#181818] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
              >
                <HeartIcon
                  size={20}
                  filled={wishlistCount > 0}
                  className={wishlistCount > 0 ? "text-[#E8A03A]" : ""}
                />
                {wishlistCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#E8A03A] text-[#0A0A0A] font-mono text-[10px] font-bold flex items-center justify-center leading-none">
                    {wishlistCount}
                  </span>
                )}
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute top-full mt-1.5 px-2 py-0.5 rounded-[4px] bg-[#181818] border border-[#262626] text-[11px] font-medium text-[#F4F2EE] whitespace-nowrap">
                  Wishlist ({wishlistCount})
                </span>
              </a>

              <a
                href="/cart"
                title={`Cart (${cartCount})`}
                aria-label={`Cart (${cartCount})`}
                className="group relative w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[8px] text-[#F4F2EE] hover:text-[#E8A03A] hover:bg-[#181818] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
              >
                <CartIcon size={20} filled={cartCount > 0} />
                <span
                  key={`desk-cart-${badgePopKey}`}
                  className={`absolute top-1.5 right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#E8A03A] text-[#0A0A0A] font-mono text-[10px] font-bold flex items-center justify-center leading-none ${
                    badgePopKey > 0 ? "nav-icon-pop" : ""
                  }`}
                >
                  {cartCount}
                </span>
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute top-full mt-1.5 px-2 py-0.5 rounded-[4px] bg-[#181818] border border-[#262626] text-[11px] font-medium text-[#F4F2EE] whitespace-nowrap">
                  Cart ({cartCount})
                </span>
              </a>

              {user && (
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger asChild>
                    <button
                      type="button"
                      title={`Notifications (${unreadNotifications})`}
                      aria-label={`Notifications (${unreadNotifications} unread)`}
                      className="group relative w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[8px] text-[#F4F2EE] hover:text-[#E8A03A] hover:bg-[#181818] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
                    >
                      <BellIcon size={20} filled={unreadNotifications > 0} />
                      {unreadNotifications > 0 && (
                        <span className="absolute top-1.5 right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#E8A03A] text-[#0A0A0A] font-mono text-[10px] font-bold flex items-center justify-center leading-none">
                          {unreadNotifications > 99 ? "99+" : unreadNotifications}
                        </span>
                      )}
                      <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute top-full mt-1.5 px-2 py-0.5 rounded-[4px] bg-[#181818] border border-[#262626] text-[11px] font-medium text-[#F4F2EE] whitespace-nowrap">
                        Notifications ({unreadNotifications})
                      </span>
                    </button>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Portal>
                    <DropdownMenu.Content
                      align="end"
                      sideOffset={8}
                      className="z-[120] w-80 max-w-[92vw] bg-[#121212] border border-[#262626] rounded-[10px] p-2 shadow-xl shadow-black/50"
                    >
                      <div className="flex items-center justify-between px-2 py-2 border-b border-[#262626]">
                        <span className="text-xs font-mono uppercase tracking-wider text-[#F4F2EE]">
                          Notifications ({unreadNotifications})
                        </span>
                        {unreadNotifications > 0 && (
                          <button
                            type="button"
                            onClick={() => void handleMarkAllCustomerNotifsRead()}
                            className="text-xs text-[#E8A03A] hover:underline cursor-pointer"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      <div className="max-h-72 overflow-y-auto divide-y divide-[#262626]/60 my-1">
                        {notifications.length === 0 ? (
                          <div className="px-3 py-6 text-center text-xs text-[#A09FA8]">
                            No updates yet.
                          </div>
                        ) : (
                          notifications.map((item) => (
                            <DropdownMenu.Item key={item.id} asChild>
                              <a
                                href={item.link || "/account/notifications"}
                                onClick={() => void handleMarkCustomerNotifRead(item)}
                                className={`block px-3 py-2.5 rounded-[6px] cursor-pointer outline-none hover:bg-[#181818] ${
                                  !item.read_at ? "bg-[#181818]/60" : ""
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  {!item.read_at && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#E8A03A] shrink-0" />
                                  )}
                                  <span className="text-xs font-semibold text-[#F4F2EE] truncate">
                                    {item.title}
                                  </span>
                                </div>
                                <p className="text-xs text-[#A09FA8] line-clamp-2 mt-0.5">
                                  {item.message}
                                </p>
                              </a>
                            </DropdownMenu.Item>
                          ))
                        )}
                      </div>

                      <div className="pt-1 border-t border-[#262626]">
                        <DropdownMenu.Item asChild>
                          <a
                            href="/account/notifications"
                            className="block w-full text-center px-3 py-2 rounded-[6px] text-xs font-medium text-[#E8A03A] hover:bg-[#181818] cursor-pointer outline-none"
                          >
                            View all notifications
                          </a>
                        </DropdownMenu.Item>
                      </div>
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                </DropdownMenu.Root>
              )}

              {user ? (
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger asChild>
                    <button
                      type="button"
                      title={user.name || "Account"}
                      aria-label={`Account: ${user.name || "Account"}`}
                      className="group relative w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[8px] text-[#E8A03A] hover:bg-[#181818] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
                    >
                      <UserIcon size={20} filled />
                      <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute top-full mt-1.5 px-2 py-0.5 rounded-[4px] bg-[#181818] border border-[#262626] text-[11px] font-medium text-[#F4F2EE] whitespace-nowrap">
                        {user.name || "Account"}
                      </span>
                    </button>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Portal>
                    <DropdownMenu.Content
                      align="end"
                      sideOffset={8}
                      className="z-[120] min-w-[200px] bg-[#121212] border border-[#262626] rounded-[10px] p-1.5"
                    >
                      <div className="px-3 py-2 border-b border-[#262626] mb-1">
                        <p className="text-sm font-medium text-[#F4F2EE] truncate">
                          {user.name}
                        </p>
                        <p className="text-xs text-[#A09FA8] truncate">
                          {user.email}
                        </p>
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
                          href="/account/notifications"
                          className="block px-3 py-2 text-sm text-[#F4F2EE] hover:bg-[#181818] rounded-[6px] cursor-pointer outline-none"
                        >
                          Notifications{unreadNotifications > 0 ? ` (${unreadNotifications})` : ""}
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
                  title="Sign in"
                  aria-label="Sign in"
                  className="group relative w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[8px] text-[#E8A03A] hover:bg-[#181818] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
                >
                  <UserIcon size={20} />
                  <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute top-full mt-1.5 px-2 py-0.5 rounded-[4px] bg-[#181818] border border-[#262626] text-[11px] font-medium text-[#F4F2EE] whitespace-nowrap">
                    Sign in
                  </span>
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={toggleMobileNav}
              aria-label="Open navigation menu"
              className="md:hidden w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[8px] text-[#F4F2EE] hover:bg-[#181818] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
            >
              <MenuIcon size={22} />
            </button>
          </div>
        </div>
      </header>

      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-[200] md:hidden"
          role="dialog"
          aria-label="Navigation menu"
        >
          <div
            onClick={closeMobileNav}
            className="absolute inset-0 bg-black/80"
          />

          <div className="absolute top-0 right-0 bottom-0 w-[85%] max-w-sm bg-[#121212] border-l border-[#262626] p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#262626]">
                <span className="font-display text-2xl text-[#E8A03A]">
                  PROTOKEYLABS
                </span>
                <button
                  type="button"
                  onClick={closeMobileNav}
                  aria-label="Close navigation menu"
                  className="w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[8px] border border-[#262626] text-[#A09FA8] hover:text-[#F4F2EE] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
                >
                  <CloseIcon size={20} />
                </button>
              </div>

              <div className="flex flex-col space-y-2">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={closeMobileNav}
                    className="text-lg font-medium text-[#F4F2EE] hover:text-[#E8A03A] py-1.5"
                  >
                    {link.label}
                  </a>
                ))}
                <a
                  href="/wishlist"
                  onClick={closeMobileNav}
                  className="text-lg font-medium text-[#F4F2EE] hover:text-[#E8A03A] py-1.5"
                >
                  Saved ({wishlistCount})
                </a>
              </div>

              <div className="mt-6 pt-4 border-t border-[#262626] flex flex-col space-y-1.5">
                {legalLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={closeMobileNav}
                    className="text-sm text-[#A09FA8] hover:text-[#F4F2EE] py-1"
                  >
                    {link.label}
                  </a>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-[#262626] flex items-center justify-between gap-3">
                <label
                  htmlFor="mobile-nav-currency"
                  className="text-sm text-[#A09FA8]"
                >
                  Currency
                </label>
                <select
                  id="mobile-nav-currency"
                  aria-label="Mobile display currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="bg-[#181818] text-[#F4F2EE] font-mono text-xs rounded-[6px] border border-[#262626] focus:border-[#E8A03A] px-2.5 py-2 outline-none cursor-pointer"
                >
                  {supportedCurrencies.map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-6 border-t border-[#262626] flex flex-col gap-3">
              {user && (
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger asChild>
                    <button
                      type="button"
                      title={`Notifications (${unreadNotifications})`}
                      aria-label={`Notifications (${unreadNotifications} unread)`}
                      className="group relative w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[8px] text-[#F4F2EE] hover:text-[#E8A03A] hover:bg-[#181818] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
                    >
                      <BellIcon size={20} filled={unreadNotifications > 0} />
                      {unreadNotifications > 0 && (
                        <span className="absolute top-1.5 right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#E8A03A] text-[#0A0A0A] font-mono text-[10px] font-bold flex items-center justify-center leading-none">
                          {unreadNotifications > 99 ? "99+" : unreadNotifications}
                        </span>
                      )}
                      <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute top-full mt-1.5 px-2 py-0.5 rounded-[4px] bg-[#181818] border border-[#262626] text-[11px] font-medium text-[#F4F2EE] whitespace-nowrap">
                        Notifications ({unreadNotifications})
                      </span>
                    </button>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Portal>
                    <DropdownMenu.Content
                      align="end"
                      sideOffset={8}
                      className="z-[120] w-80 max-w-[92vw] bg-[#121212] border border-[#262626] rounded-[10px] p-2 shadow-xl shadow-black/50"
                    >
                      <div className="flex items-center justify-between px-2 py-2 border-b border-[#262626]">
                        <span className="text-xs font-mono uppercase tracking-wider text-[#F4F2EE]">
                          Notifications ({unreadNotifications})
                        </span>
                        {unreadNotifications > 0 && (
                          <button
                            type="button"
                            onClick={() => void handleMarkAllCustomerNotifsRead()}
                            className="text-xs text-[#E8A03A] hover:underline cursor-pointer"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      <div className="max-h-72 overflow-y-auto divide-y divide-[#262626]/60 my-1">
                        {notifications.length === 0 ? (
                          <div className="px-3 py-6 text-center text-xs text-[#A09FA8]">
                            No updates yet.
                          </div>
                        ) : (
                          notifications.map((item) => (
                            <DropdownMenu.Item key={item.id} asChild>
                              <a
                                href={item.link || "/account/notifications"}
                                onClick={() => void handleMarkCustomerNotifRead(item)}
                                className={`block px-3 py-2.5 rounded-[6px] cursor-pointer outline-none hover:bg-[#181818] ${
                                  !item.read_at ? "bg-[#181818]/60" : ""
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  {!item.read_at && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#E8A03A] shrink-0" />
                                  )}
                                  <span className="text-xs font-semibold text-[#F4F2EE] truncate">
                                    {item.title}
                                  </span>
                                </div>
                                <p className="text-xs text-[#A09FA8] line-clamp-2 mt-0.5">
                                  {item.message}
                                </p>
                              </a>
                            </DropdownMenu.Item>
                          ))
                        )}
                      </div>

                      <div className="pt-1 border-t border-[#262626]">
                        <DropdownMenu.Item asChild>
                          <a
                            href="/account/notifications"
                            className="block w-full text-center px-3 py-2 rounded-[6px] text-xs font-medium text-[#E8A03A] hover:bg-[#181818] cursor-pointer outline-none"
                          >
                            View all notifications
                          </a>
                        </DropdownMenu.Item>
                      </div>
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                </DropdownMenu.Root>
              )}

              {user ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-[#262626]">
                    <span className="text-base font-medium text-[#F4F2EE] truncate">
                      {user.name}
                    </span>
                    <a
                      href="/logout"
                      className="text-sm text-[#E5605A] hover:underline"
                    >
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
                      href="/account/notifications"
                      onClick={closeMobileNav}
                      className="flex-1 py-2 text-center rounded-[6px] bg-[#181818] border border-[#262626] text-sm text-[#F4F2EE]"
                    >
                      Alerts{unreadNotifications > 0 ? ` (${unreadNotifications})` : ""}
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
