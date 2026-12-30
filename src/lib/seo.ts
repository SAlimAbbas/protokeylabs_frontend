const SITE_URL = 'https://protokeylabs.com'
const DEFAULT_TITLE = 'ProtoKeyLabs — Hand-Painted Anime Collectible Figures'
const DEFAULT_DESCRIPTION =
  'Shop 8K UV resin and hand-painted anime & gaming collectible figures crafted by ProtoKeyLabs Studio. Worldwide shipping, custom commissions, and collector-grade packaging.'
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`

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

export function applySeo(config: SeoConfig): void {
  if (typeof document === 'undefined') return

  const title = config.title?.trim() || DEFAULT_TITLE
  const description = (config.description?.trim() || DEFAULT_DESCRIPTION).slice(0, 160)
  const rawPath = config.canonicalPath ?? window.location.pathname
  const normalizedPath = rawPath.startsWith('/') ? rawPath : `/${rawPath}`
  const canonicalUrl = `${SITE_URL}${normalizedPath}`
  const image = config.image && /^https:\/\//i.test(config.image) ? config.image : DEFAULT_OG_IMAGE
  const imageAlt = config.imageAlt?.trim() || title
  const type = config.type || 'website'

  document.title = title
  setCanonical(canonicalUrl)
  setMetaByName('description', description)
  setMetaByName('robots', config.noindex ? 'noindex, nofollow' : 'index, follow')

  setMetaByProperty('og:type', type)
  setMetaByProperty('og:site_name', 'ProtoKeyLabs')
  setMetaByProperty('og:title', title)
  setMetaByProperty('og:description', description)
  setMetaByProperty('og:url', canonicalUrl)
  setMetaByProperty('og:image', image)
  setMetaByProperty('og:image:alt', imageAlt)

  setMetaByName('twitter:card', 'summary_large_image')
  setMetaByName('twitter:title', title)
  setMetaByName('twitter:description', description)
  setMetaByName('twitter:image', image)
  setMetaByName('twitter:image:alt', imageAlt)
}

const ROUTE_SEO_MAP: Record<string, SeoConfig> = {
  '/': {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    canonicalPath: '/',
  },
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
    applySeo({
      title: DEFAULT_TITLE,
      canonicalPath: pathname,
    })
  }
}
