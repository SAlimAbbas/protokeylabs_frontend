import React, { Suspense, lazy, useEffect, useCallback } from 'react'
import { Routes, Route, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { API_BASE_URL, storefrontApi } from '@/services/api'
import { applyRouteSeo, applySeo, setSeoDefaults } from '@/lib/seo'
import { hasCustomerSessionHint, useAuthStore } from '@/stores/auth'
import { useCurrencyStore } from '@/stores/currency'
import { Skeleton } from '@/components/ui/skeleton'

const Home = lazy(() => import('@/Pages/Home').then((m) => ({ default: m.Home })))
const ShopIndex = lazy(() => import('@/Pages/Shop/Index').then((m) => ({ default: m.ShopIndex })))
const ShopShow = lazy(() => import('@/Pages/Shop/Show').then((m) => ({ default: m.ShopShow })))
const CollectionShow = lazy(() => import('@/Pages/Collection/Show').then((m) => ({ default: m.CollectionShow })))
const CartIndex = lazy(() => import('@/Pages/Cart/Index').then((m) => ({ default: m.CartIndex })))
const CheckoutIndex = lazy(() => import('@/Pages/Checkout/Index').then((m) => ({ default: m.CheckoutIndex })))
const CheckoutSuccess = lazy(() => import('@/Pages/Checkout/Success').then((m) => ({ default: m.CheckoutSuccess })))
const GuestOrder = lazy(() => import('@/Pages/Checkout/GuestOrder').then((m) => ({ default: m.GuestOrder })))
const Login = lazy(() => import('@/Pages/Auth/Login').then((m) => ({ default: m.Login })))
const Register = lazy(() => import('@/Pages/Auth/Register').then((m) => ({ default: m.Register })))
const AuthCallback = lazy(() => import('@/Pages/Auth/Callback').then((m) => ({ default: m.AuthCallback })))
const ForgotPassword = lazy(() => import('@/Pages/Auth/ForgotPassword').then((m) => ({ default: m.ForgotPassword })))
const ResetPassword = lazy(() => import('@/Pages/Auth/ResetPassword').then((m) => ({ default: m.ResetPassword })))
const VerifyEmail = lazy(() => import('@/Pages/Auth/VerifyEmail').then((m) => ({ default: m.VerifyEmail })))
const OrdersIndex = lazy(() => import('@/Pages/Account/Orders/Index').then((m) => ({ default: m.OrdersIndex })))
const OrderShow = lazy(() => import('@/Pages/Account/Orders/Show').then((m) => ({ default: m.OrderShow })))
const WishlistPage = lazy(() => import('@/Pages/Account/Wishlist').then((m) => ({ default: m.WishlistPage })))
const Profile = lazy(() => import('@/Pages/Account/Profile').then((m) => ({ default: m.Profile })))
const AddressesPage = lazy(() => import('@/Pages/Account/Addresses').then((m) => ({ default: m.AddressesPage })))
const ChangePassword = lazy(() => import('@/Pages/Account/ChangePassword').then((m) => ({ default: m.ChangePassword })))
const AccountNotifications = lazy(() => import('@/Pages/Account/Notifications').then((m) => ({ default: m.AccountNotifications })))
const CustomOrderIndex = lazy(() => import('@/Pages/CustomOrder/Index').then((m) => ({ default: m.CustomOrderIndex })))
const CustomOrderSuccess = lazy(() => import('@/Pages/CustomOrder/Success').then((m) => ({ default: m.CustomOrderSuccess })))
const About = lazy(() => import('@/Pages/About').then((m) => ({ default: m.About })))
const Contact = lazy(() => import('@/Pages/Contact').then((m) => ({ default: m.Contact })))
const PrivacyPolicy = lazy(() => import('@/Pages/Legal/Privacy').then((m) => ({ default: m.PrivacyPolicy })))
const RefundPolicy = lazy(() => import('@/Pages/Legal/Refunds').then((m) => ({ default: m.RefundPolicy })))
const ShippingPolicy = lazy(() => import('@/Pages/Legal/Shipping').then((m) => ({ default: m.ShippingPolicy })))
const TermsOfService = lazy(() => import('@/Pages/Legal/Terms').then((m) => ({ default: m.TermsOfService })))
const NotFound = lazy(() => import('@/Pages/Errors/404').then((m) => ({ default: m.NotFound })))

// React Admin Portal (split completely from storefront chunk)
const AdminLayout = lazy(() => import('@/Layouts/AdminLayout').then((m) => ({ default: m.AdminLayout })))
const AdminDashboard = lazy(() => import('@/Pages/Admin/Dashboard').then((m) => ({ default: m.AdminDashboard })))
const AdminLogin = lazy(() => import('@/Pages/Admin/Login').then((m) => ({ default: m.AdminLogin })))
const AdminBanners = lazy(() => import('@/Pages/Admin/Banners').then((m) => ({ default: m.AdminBanners })))
const AdminCollections = lazy(() => import('@/Pages/Admin/Collections').then((m) => ({ default: m.AdminCollections })))
const AdminHomeLayout = lazy(() => import('@/Pages/Admin/HomeLayout').then((m) => ({ default: m.AdminHomeLayout })))
const AdminProducts = lazy(() => import('@/Pages/Admin/Products').then((m) => ({ default: m.AdminProducts })))
const AdminOrders = lazy(() => import('@/Pages/Admin/Orders').then((m) => ({ default: m.AdminOrders })))
const AdminCustomers = lazy(() => import('@/Pages/Admin/Customers').then((m) => ({ default: m.AdminCustomers })))
const AdminCoupons = lazy(() => import('@/Pages/Admin/Coupons').then((m) => ({ default: m.AdminCoupons })))
const AdminReviews = lazy(() => import('@/Pages/Admin/Reviews').then((m) => ({ default: m.AdminReviews })))
const AdminCustomOrders = lazy(() => import('@/Pages/Admin/CustomOrders').then((m) => ({ default: m.AdminCustomOrders })))
const AdminContactMessages = lazy(() => import('@/Pages/Admin/ContactMessages').then((m) => ({ default: m.AdminContactMessages })))
const AdminNotifications = lazy(() => import('@/Pages/Admin/Notifications').then((m) => ({ default: m.AdminNotifications })))
const AdminSeries = lazy(() => import('@/Pages/Admin/Series').then((m) => ({ default: m.AdminSeries })))
const AdminCategories = lazy(() => import('@/Pages/Admin/Categories').then((m) => ({ default: m.AdminCategories })))
const AdminShipping = lazy(() => import('@/Pages/Admin/Shipping').then((m) => ({ default: m.AdminShipping })))
const AdminSettings = lazy(() => import('@/Pages/Admin/Settings').then((m) => ({ default: m.AdminSettings })))

const PageFallback: React.FC = () => (
  <div className="min-h-screen bg-[#0A0A0A] max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-24 space-y-6">
    <Skeleton className="h-10 w-64" />
    <Skeleton className="h-64 w-full rounded-[10px]" />
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
      <Skeleton className="h-48 w-full rounded-[10px]" />
      <Skeleton className="h-48 w-full rounded-[10px]" />
      <Skeleton className="h-48 w-full rounded-[10px]" />
    </div>
  </div>
)

const ShopShowRoute: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>()
  const user = useAuthStore((s) => s.user)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => storefrontApi.getProduct(slug),
    enabled: Boolean(slug),
  })

  useEffect(() => {
    const product = data?.product
    if (product?.name) {
      applySeo({
        title: `${product.name} — ProtoKeyLabs`,
        description: product.short_description || `Hand-painted collectible figure: ${product.name} from ProtoKeyLabs Studio.`,
        canonicalPath: `/shop/${product.slug || slug}`,
        image: product.primary_image_url || product.images?.[0]?.url || undefined,
        imageAlt: product.name,
        type: 'product',
      })
    } else if (!isLoading && (isError || !data?.product)) {
      applySeo({
        title: 'Figure Not Found — ProtoKeyLabs',
        canonicalPath: `/shop/${slug}`,
        noindex: true,
      })
    }
  }, [data, isError, isLoading, slug])

  if (isLoading) {
    return <PageFallback />
  }

  if (isError || !data?.success || !data?.product) {
    return <NotFound />
  }

  return (
    <ShopShow
      user={user}
      product={data.product}
      relatedProducts={data.relatedProducts || []}
      defaultMaterialsAndFinish={data.default_materials_and_finish}
    />
  )
}

const AdminRoute: React.FC = () => {
  const location = useLocation()
  const routerNavigate = useNavigate()
  const admin = useAuthStore((s) => s.admin)
  const adminAuthStatus = useAuthStore((s) => s.adminAuthStatus)
  const fetchAdmin = useAuthStore((s) => s.fetchAdmin)

  useEffect(() => {
    if (adminAuthStatus === 'idle') {
      fetchAdmin()
    }
  }, [adminAuthStatus, fetchAdmin])

  const navigate = useCallback((path: string) => {
    routerNavigate(path)
    window.scrollTo({ top: 0 })
  }, [routerNavigate])

  if (adminAuthStatus === 'idle' || adminAuthStatus === 'loading') {
    return <PageFallback />
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />
  }

  return (
    <AdminLayout currentPath={location.pathname} onNavigate={navigate}>
      <Routes>
        <Route index element={<AdminDashboard onNavigate={navigate} />} />
        <Route path="banners" element={<AdminBanners />} />
        <Route path="collections" element={<AdminCollections />} />
        <Route path="home-layout" element={<AdminHomeLayout />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="coupons" element={<AdminCoupons />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="custom-orders" element={<AdminCustomOrders />} />
        <Route path="contact-messages" element={<AdminContactMessages />} />
        <Route path="notifications" element={<AdminNotifications />} />
        <Route path="series" element={<AdminSeries />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="shipping" element={<AdminShipping />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="*" element={<AdminDashboard onNavigate={navigate} />} />
      </Routes>
    </AdminLayout>
  )
}

const GoogleRedirectRoute: React.FC = () => {
  const location = useLocation()

  useEffect(() => {
    window.location.href = `${API_BASE_URL}/auth/google/redirect${location.search}`
  }, [location.search])

  return <PageFallback />
}

const CustomerRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const location = useLocation()
  const user = useAuthStore((s) => s.user)
  const customerAuthStatus = useAuthStore((s) => s.customerAuthStatus)
  const fetchCustomer = useAuthStore((s) => s.fetchCustomer)

  useEffect(() => {
    if (!user && hasCustomerSessionHint() && customerAuthStatus === 'idle') {
      void fetchCustomer()
    }
  }, [user, customerAuthStatus, fetchCustomer])

  if (user) {
    return children
  }

  if (hasCustomerSessionHint() && (customerAuthStatus === 'idle' || customerAuthStatus === 'loading')) {
    return <PageFallback />
  }

  const target = `${location.pathname}${location.search}`
  return <Navigate to={`/login?redirect=${encodeURIComponent(target)}`} replace />
}

const LogoutRoute: React.FC = () => {
  const routerNavigate = useNavigate()

  useEffect(() => {
    useAuthStore.getState().logoutCustomer().finally(() => {
      routerNavigate('/', { replace: true })
    })
  }, [routerNavigate])

  return <PageFallback />
}

export const App: React.FC = () => {
  const routerNavigate = useNavigate()
  const location = useLocation()
  const { user, customerAuthStatus, fetchCustomer } = useAuthStore()
  const initCurrency = useCurrencyStore((s) => s.initCurrency)

  useEffect(() => {
    void initCurrency()
  }, [initCurrency])

  const { data: homeSeoData } = useQuery({
    queryKey: ['home'],
    queryFn: () => storefrontApi.getHome(),
    staleTime: 60_000,
  })

  useEffect(() => {
    if (homeSeoData?.settings?.seo) {
      setSeoDefaults(homeSeoData.settings.seo)
      applyRouteSeo(location.pathname)
    }
  }, [homeSeoData?.settings?.seo, location.pathname])

  const navigate = useCallback((path: string) => {
    routerNavigate(path)
    window.scrollTo({ top: 0 })
  }, [routerNavigate])

  useEffect(() => {
    if (!location.pathname.startsWith('/admin')) {
      if (hasCustomerSessionHint()) {
        if (customerAuthStatus === 'idle') {
          fetchCustomer()
        }
      } else if (customerAuthStatus === 'idle') {
        useAuthStore.setState({ customerAuthStatus: 'unauthenticated' })
      }
    }
  }, [location.pathname, customerAuthStatus, fetchCustomer])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a')
      if (
        target &&
        target.href &&
        target.origin === window.location.origin &&
        !target.getAttribute('target') &&
        !target.getAttribute('download') &&
        !target.href.includes('#')
      ) {
        e.preventDefault()
        navigate(`${target.pathname}${target.search}${target.hash}`)
      }
    }

    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [navigate])

  useEffect(() => {
    window.scrollTo(0, 0)
    applyRouteSeo(location.pathname)
  }, [location.pathname])

  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/" element={<Home user={user} />} />
        <Route path="/shop" element={<ShopIndex user={user} />} />
        <Route path="/shop/:slug" element={<ShopShowRoute />} />
        <Route path="/collections/:slug" element={<CollectionShow user={user} />} />
        <Route path="/cart" element={<CartIndex user={user} />} />
        <Route path="/checkout" element={<CheckoutIndex user={user} />} />
        <Route path="/checkout/success" element={<CheckoutSuccess />} />
        <Route path="/orders/guest/:orderNumber" element={<GuestOrder />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/auth/callback" element={<AuthCallback onNavigate={navigate} />} />
        <Route path="/login/google" element={<GoogleRedirectRoute />} />
        <Route path="/auth/google" element={<GoogleRedirectRoute />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail user={user} />} />
        <Route path="/logout" element={<LogoutRoute />} />

        <Route path="/account/orders" element={<CustomerRoute><OrdersIndex user={user} /></CustomerRoute>} />
        <Route path="/account/orders/:orderNumber" element={<CustomerRoute><OrderShow user={user} /></CustomerRoute>} />
        <Route path="/wishlist" element={<WishlistPage user={user} />} />
        <Route path="/account/wishlist" element={<WishlistPage user={user} />} />
        <Route path="/account/profile" element={<CustomerRoute><Profile user={user} /></CustomerRoute>} />
        <Route path="/account/addresses" element={<CustomerRoute><AddressesPage user={user} /></CustomerRoute>} />
        <Route path="/account/change-password" element={<CustomerRoute><ChangePassword user={user} /></CustomerRoute>} />
        <Route path="/account/notifications" element={<CustomerRoute><AccountNotifications user={user} /></CustomerRoute>} />

        <Route path="/custom-order" element={<CustomOrderIndex user={user} />} />
        <Route path="/custom-order/success" element={<CustomOrderSuccess />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />
        <Route path="/shipping-policy" element={<ShippingPolicy />} />
        <Route path="/terms" element={<TermsOfService />} />

        <Route path="/admin/login" element={<AdminLogin onNavigate={navigate} />} />
        <Route path="/admin/*" element={<AdminRoute />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
