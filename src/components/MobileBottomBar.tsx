import React, { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { CartIcon, HeartIcon, HomeIcon, ShopIcon, UserIcon } from '@/components/icons'
import { useCartStore } from '@/stores/cart'
import { useUIStore } from '@/stores/ui'
import { User } from '@/types'

interface MobileBottomBarProps {
  user?: User | null;
  currentPath?: string;
}

export const MobileBottomBar: React.FC<MobileBottomBarProps> = ({ user, currentPath: propPath }) => {
  const location = useLocation()
  const path = propPath || location.pathname

  const cartCount = useCartStore((state) => state.itemCount())
  const { searchOpen, cartDrawerOpen, mobileNavOpen } = useUIStore()

  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  )
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false
  )
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false)
  const [inputFocused, setInputFocused] = useState(false)
  const [hasDialogOpen, setHasDialogOpen] = useState(false)
  const [badgePopKey, setBadgePopKey] = useState(0)

  const lastScrollY = useRef(0)
  const prevCartCount = useRef(cartCount)

  // Track mobile breakpoint (< 768px) so bar is not rendered on desktop viewports
  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(max-width: 767px)')
    const onChange = () => setIsMobileViewport(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Track reduced motion preference dynamically
  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => {
      setPrefersReducedMotion(mq.matches)
      if (mq.matches) setHiddenOnScroll(false)
    }
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Pop cart count badge cleanly when count changes
  useEffect(() => {
    if (cartCount !== prevCartCount.current) {
      prevCartCount.current = cartCount
      if (!prefersReducedMotion) {
        setBadgePopKey((k) => k + 1)
      }
    }
  }, [cartCount, prefersReducedMotion])

  // Hide on downward scroll, restore on upward scroll or page bottom
  useEffect(() => {
    if (typeof window === 'undefined' || !isMobileViewport) return

    const onScroll = () => {
      if (prefersReducedMotion) {
        setHiddenOnScroll(false)
        return
      }
      const currentY = window.scrollY
      const atBottom = window.innerHeight + currentY >= document.documentElement.scrollHeight - 24
      if (atBottom || currentY <= 24) {
        setHiddenOnScroll(false)
      } else if (currentY > lastScrollY.current + 8) {
        setHiddenOnScroll(true)
      } else if (currentY < lastScrollY.current - 6) {
        setHiddenOnScroll(false)
      }
      lastScrollY.current = currentY
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [isMobileViewport, prefersReducedMotion])

  // Hide when software keyboard opens (an editable field is focused)
  useEffect(() => {
    if (typeof document === 'undefined' || !isMobileViewport) return

    const isEditable = (el: EventTarget | null): boolean => {
      if (!(el instanceof HTMLElement)) return false
      const tag = el.tagName
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
    }

    const onFocusIn = (e: FocusEvent) => {
      if (isEditable(e.target)) setInputFocused(true)
    }
    const onFocusOut = () => {
      setTimeout(() => {
        setInputFocused(isEditable(document.activeElement))
      }, 60)
    }

    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)
    return () => {
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
    }
  }, [isMobileViewport])

  // Hide when any dialog/modal overlay is mounted
  useEffect(() => {
    if (typeof document === 'undefined' || !isMobileViewport) return
    const checkDialogs = () => {
      const open = Boolean(document.querySelector('[role="dialog"], [data-modal-open="true"], div.fixed.inset-0'))
      setHasDialogOpen(open)
    }
    checkDialogs()
    const observer = new MutationObserver(checkDialogs)
    observer.observe(document.body, { childList: true, subtree: true, attributes: true })
    return () => observer.disconnect()
  }, [isMobileViewport])

  const isHiddenRoute =
    path.startsWith('/checkout') ||
    path.startsWith('/admin')

  const isSuppressed =
    !isMobileViewport ||
    isHiddenRoute ||
    cartDrawerOpen ||
    searchOpen ||
    mobileNavOpen ||
    inputFocused ||
    hasDialogOpen

  if (isSuppressed) {
    return null
  }

  const isHomeActive = path === '/'
  const isShopActive = path.startsWith('/shop') || path.startsWith('/collections')
  const isSavedActive = path === '/wishlist' || path.startsWith('/account/wishlist')
  const isCartActive = path.startsWith('/cart')
  const isAccountActive =
    (path.startsWith('/account') && !path.startsWith('/account/wishlist')) ||
    path === '/login' ||
    path === '/register'

  const items = [
    {
      key: 'home',
      href: '/',
      label: 'Home',
      active: isHomeActive,
      renderIcon: (active: boolean) => <HomeIcon size={21} filled={active} />,
    },
    {
      key: 'shop',
      href: '/shop',
      label: 'Shop',
      active: isShopActive,
      renderIcon: (active: boolean) => <ShopIcon size={21} filled={active} />,
    },
    {
      key: 'wishlist',
      href: '/wishlist',
      label: 'Wishlist',
      active: isSavedActive,
      renderIcon: (active: boolean) => <HeartIcon size={21} filled={active} />,
    },
    {
      key: 'cart',
      href: '/cart',
      label: `Cart (${cartCount})`,
      active: isCartActive,
      badge: cartCount,
      renderIcon: (active: boolean) => <CartIcon size={21} filled={active} />,
    },
    {
      key: 'account',
      href: user ? '/account/orders' : '/login',
      label: user ? 'Account' : 'Sign in',
      active: isAccountActive,
      renderIcon: (active: boolean) => <UserIcon size={21} filled={active} />,
    },
  ]

  return (
    <div
      style={{ bottom: 'max(12px, env(safe-area-inset-bottom))' }}
      className={`md:hidden fixed left-0 right-0 z-40 flex justify-center pointer-events-none ${
        prefersReducedMotion
          ? ''
          : 'transition-[transform,opacity] duration-200 ease-out'
      } ${hiddenOnScroll ? 'translate-y-24 opacity-0' : 'translate-y-0 opacity-100'}`}
    >
      <nav
        aria-label="Primary"
        className={`w-[92%] max-w-[420px] h-14 rounded-full bg-[#181818] border border-[#262626] shadow-lg shadow-black/50 grid grid-cols-5 items-center px-2 ${
          hiddenOnScroll ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
      >
        {items.map((item) => (
          <a
            key={item.key}
            href={item.href}
            aria-label={item.label}
            aria-current={item.active ? 'page' : undefined}
            className={`relative min-w-[44px] min-h-[44px] h-11 mx-auto flex flex-col items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A] ${
              prefersReducedMotion
                ? ''
                : 'transition-transform duration-150 active:scale-[0.92]'
            } ${item.active ? 'text-[#F4F2EE]' : 'text-[#A09FA8] hover:text-[#F4F2EE]'}`}
          >
            <span
              key={item.active ? `${item.key}-active` : item.key}
              className={item.active && !prefersReducedMotion ? 'nav-icon-pop inline-flex' : 'inline-flex'}
            >
              {item.renderIcon(item.active)}
            </span>

            {typeof item.badge === 'number' && item.badge > 0 && (
              <span
                key={`badge-${badgePopKey}`}
                className={`absolute top-1.5 right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#E8A03A] text-[#0A0A0A] font-mono text-[10px] font-bold flex items-center justify-center leading-none ${
                  !prefersReducedMotion && badgePopKey > 0 ? 'nav-icon-pop' : ''
                }`}
              >
                {item.badge}
              </span>
            )}

            {item.active && (
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-[#E8A03A] mt-0.5"
              />
            )}
          </a>
        ))}
      </nav>
    </div>
  )
}
