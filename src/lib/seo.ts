export interface PublicSeoSettings {
  site_url?: string
  title?: string
  description?: string
  keywords?: string
  og_title?: string
  og_description?: string
  og_image?: string
  og_image_alt?: string
  twitter_card?: 'summary_large_image' | 'summary' | string
  twitter_handle?: string
  favicon_url?: string
  google_site_verification?: string
  robots_index?: boolean
}

let runtimeDefaults = {
  siteUrl: 'https://protokeylabs.com',
  title: 'ProtoKeyLabs — Hand-Painted Anime Collectible Figures',
  description:
    'Shop 8K UV resin and hand-painted anime & gaming collectible figures crafted by ProtoKeyLabs Studio. Worldwide shipping, custom commissions, and collector-grade packaging.',
  keywords: '',
  ogTitle: '',
  ogDescription: '',
  ogImage: 'https://protokeylabs.com/og-image.png',
  ogImageAlt: 'ProtoKeyLabs — Hand-Painted Anime Collectible Figures Studio',
  twitterCard: 'summary_large_image',
  twitterHandle: '',
  faviconUrl: '/favicon.svg',
  googleSiteVerification: '',
  robotsIndex: true,
}

export interface SeoConfig {
  title?: string
  description?: string
  canonicalPath?: string
  image?: string
  imageAlt?: string
  type?: 'website' | 'product'
  noindex?: boolean
}

function setMetaByName(name: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('name', name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function removeMetaByName(name: string): void {
  document.querySelectorAll(`meta[name="${name}"]`).forEach((el) => el.remove())
}

function setMetaByProperty(property: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('property', property)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setCanonical(url: string): void {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', url)
}

function detectIconMime(url: string): string {
  const clean = url.split('?')[0].toLowerCase()
  if (clean.endsWith('.svg')) return 'image/svg+xml'
  if (clean.endsWith('.ico')) return 'image/x-icon'
  if (clean.endsWith('.webp')) return 'image/webp'
  if (clean.endsWith('.jpg') || clean.endsWith('.jpeg')) return 'image/jpeg'
  return 'image/png'
}

function setFavicon(url: string): void {
  if (!url) return
  let el = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'icon')
    document.head.appendChild(el)
  }
  el.setAttribute('type', detectIconMime(url))
  el.setAttribute('href', url)
}

export function setSeoDefaults(seo?: PublicSeoSettings | null): void {
  if (!seo || typeof document === 'undefined') return

  const siteUrl = seo.site_url?.replace(/\/$/, '') || runtimeDefaults.siteUrl
  const resolveUrl = (val?: string, fallback?: string): string => {
    const trimmed = (val || '').trim()
    if (!trimmed) return fallback || ''
    if (/^https:\/\//i.test(trimmed)) return trimmed
    return `${siteUrl}/${trimmed.replace(/^\/+/, '')}`
  }

  runtimeDefaults = {
    siteUrl,
    title: seo.title?.trim() || runtimeDefaults.title,
    description: seo.description?.trim() || runtimeDefaults.description,
    keywords: seo.keywords?.trim() || '',
    ogTitle: seo.og_title?.trim() || '',
    ogDescription: seo.og_description?.trim() || '',
    ogImage: resolveUrl(seo.og_image, runtimeDefaults.ogImage),
    ogImageAlt: seo.og_image_alt?.trim() || runtimeDefaults.ogImageAlt,
    twitterCard: seo.twitter_card === 'summary' ? 'summary' : 'summary_large_image',
    twitterHandle: seo.twitter_handle?.trim() || '',
    faviconUrl: (seo.favicon_url || '').trim() || runtimeDefaults.faviconUrl,
    googleSiteVerification: seo.google_site_verification?.trim() || '',
    robotsIndex: seo.robots_index !== false,
  }

  setFavicon(runtimeDefaults.faviconUrl)

  if (runtimeDefaults.googleSiteVerification) {
    setMetaByName('google-site-verification', runtimeDefaults.googleSiteVerification)
  }
}

export function applySeo(config: SeoConfig): void {
  if (typeof document === 'undefined') return

  const isHome = (config.canonicalPath ?? window.location.pathname) === '/'
  const title = config.title?.trim() || runtimeDefaults.title
  const ogTitle = isHome && runtimeDefaults.ogTitle ? runtimeDefaults.ogTitle : title
  const description = (config.description?.trim() || runtimeDefaults.description).slice(0, 160)
  const ogDescription = isHome && runtimeDefaults.ogDescription ? runtimeDefaults.ogDescription.slice(0, 160) : description
  const rawPath = config.canonicalPath ?? window.location.pathname
  const normalizedPath = rawPath.startsWith('/') ? rawPath : `/${rawPath}`
  const canonicalUrl = `${runtimeDefaults.siteUrl}${normalizedPath}`
  const image = config.image && /^https:\/\//i.test(config.image) ? config.image : runtimeDefaults.ogImage
  const imageAlt = config.imageAlt?.trim() || (isHome ? runtimeDefaults.ogImageAlt : title)
  const type = config.type || 'website'
  const shouldIndex = !config.noindex && runtimeDefaults.robotsIndex

  document.title = title
  setCanonical(canonicalUrl)
  setMetaByName('description', description)
  setMetaByName('robots', shouldIndex ? 'index, follow' : 'noindex, nofollow')

  if (runtimeDefaults.keywords) {
    setMetaByName('keywords', runtimeDefaults.keywords)
  } else {
    removeMetaByName('keywords')
  }

  setMetaByProperty('og:type', type)
  setMetaByProperty('og:site_name', 'ProtoKeyLabs')
  setMetaByProperty('og:title', ogTitle)
  setMetaByProperty('og:description', ogDescription)
  setMetaByProperty('og:url', canonicalUrl)
  setMetaByProperty('og:image', image)
  setMetaByProperty('og:image:alt', imageAlt)

  setMetaByName('twitter:card', runtimeDefaults.twitterCard)
  setMetaByName('twitter:title', ogTitle)
  setMetaByName('twitter:description', ogDescription)
  setMetaByName('twitter:image', image)
  setMetaByName('twitter:image:alt', imageAlt)

  if (runtimeDefaults.twitterHandle) {
    setMetaByName('twitter:site', runtimeDefaults.twitterHandle)
  } else {
    removeMetaByName('twitter:site')
  }
}

const ROUTE_SEO_MAP: Record<string, SeoConfig> = {
  '/shop': {
    title: 'Shop Anime & Gaming Collectible Figures — ProtoKeyLabs',
    description:
      'Browse hand-painted 8K UV resin anime, gaming, and pop-culture collectible statues. Filter by series, category, scale, and availability.',
    canonicalPath: '/shop',
  },
  '/custom-order': {
    title: 'Custom 3D Figure Commissions — ProtoKeyLabs',
    description:
      'Commission a custom 3D printed and hand-painted statue in 1/8, 1/6, 1/4, or life-size scale. Send references for a studio quote.',
    canonicalPath: '/custom-order',
  },
  '/about': {
    title: 'About ProtoKeyLabs Studio',
    description:
      'Learn how ProtoKeyLabs designs, prints in 8K UV resin, and hand-paints collectible anime and gaming figures from our studio.',
    canonicalPath: '/about',
  },
  '/contact': {
    title: 'Contact ProtoKeyLabs Studio',
    description:
      'Get in touch with ProtoKeyLabs for orders, shipping help, or custom figure commission inquiries.',
    canonicalPath: '/contact',
  },
  '/shipping-policy': {
    title: 'Shipping Policy — ProtoKeyLabs',
    description: 'Production timelines, protective packaging, and worldwide shipping information from ProtoKeyLabs.',
    canonicalPath: '/shipping-policy',
  },
  '/refund-policy': {
    title: 'Refund & Transit Guarantee Policy — ProtoKeyLabs',
    description: 'Transit damage guarantee, cancellations, and refund details for ProtoKeyLabs orders.',
    canonicalPath: '/refund-policy',
  },
  '/privacy-policy': {
    title: 'Privacy Policy — ProtoKeyLabs',
    description: 'How ProtoKeyLabs collects, uses, and protects your order and account information.',
    canonicalPath: '/privacy-policy',
  },
  '/terms': {
    title: 'Terms of Service — ProtoKeyLabs',
    description: 'Terms and conditions for browsing and ordering from ProtoKeyLabs.',
    canonicalPath: '/terms',
  },
}

const NOINDEX_PREFIXES = [
  '/admin',
  '/account',
  '/cart',
  '/checkout',
  '/orders/',
  '/wishlist',
  '/login',
  '/register',
  '/auth/',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/logout',
]

export function applyRouteSeo(pathname: string): void {
  if (pathname === '/') {
    applySeo({ canonicalPath: '/' })
    return
  }

  const exact = ROUTE_SEO_MAP[pathname]
  if (exact) {
    applySeo(exact)
    return
  }

  const shouldNoindex = NOINDEX_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  if (shouldNoindex) {
    applySeo({
      title: pathname.startsWith('/admin') ? 'Admin Console — ProtoKeyLabs' : 'ProtoKeyLabs',
      canonicalPath: pathname,
      noindex: true,
    })
    return
  }

  if (pathname.startsWith('/collections/')) {
    const slug = pathname.slice('/collections/'.length).replace(/\/$/, '')
    const readable = slug ? slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'Collection'
    applySeo({
      title: `${readable} — ProtoKeyLabs`,
      description: `Explore the ${readable} collectible figure collection from ProtoKeyLabs Studio.`,
      canonicalPath: pathname,
    })
    return
  }

  if (!pathname.startsWith('/shop/')) {
    applySeo({ canonicalPath: pathname })
  }
}
