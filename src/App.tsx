import React, { useState, useEffect, useCallback } from 'react'
import { Home } from '@/Pages/Home'
import { ShopIndex } from '@/Pages/Shop/Index'
import { ShopShow } from '@/Pages/Shop/Show'
import { CartIndex } from '@/Pages/Cart/Index'
import { CheckoutIndex } from '@/Pages/Checkout/Index'
import { CheckoutSuccess } from '@/Pages/Checkout/Success'
import { GuestOrder } from '@/Pages/Checkout/GuestOrder'
import { Login } from '@/Pages/Auth/Login'
import { Register } from '@/Pages/Auth/Register'
import { AuthCallback } from '@/Pages/Auth/Callback'
import { ForgotPassword } from '@/Pages/Auth/ForgotPassword'
import { ResetPassword } from '@/Pages/Auth/ResetPassword'
import { VerifyEmail } from '@/Pages/Auth/VerifyEmail'
import { OrdersIndex } from '@/Pages/Account/Orders/Index'
import { OrderShow } from '@/Pages/Account/Orders/Show'
import { WishlistPage } from '@/Pages/Account/Wishlist'
import { Profile } from '@/Pages/Account/Profile'
import { AddressesPage } from '@/Pages/Account/Addresses'
import { ChangePassword } from '@/Pages/Account/ChangePassword'
import { CustomOrderIndex } from '@/Pages/CustomOrder/Index'
import { CustomOrderSuccess } from '@/Pages/CustomOrder/Success'
import { About } from '@/Pages/About'
import { Contact } from '@/Pages/Contact'
import { PrivacyPolicy } from '@/Pages/Legal/Privacy'
import { RefundPolicy } from '@/Pages/Legal/Refunds'
import { ShippingPolicy } from '@/Pages/Legal/Shipping'
import { TermsOfService } from '@/Pages/Legal/Terms'
import { NotFound } from '@/Pages/Errors/404'

// React Admin Portal
import { AdminLayout } from '@/Layouts/AdminLayout'
import { AdminDashboard } from '@/Pages/Admin/Dashboard'
import { AdminLogin } from '@/Pages/Admin/Login'
import { AdminProducts } from '@/Pages/Admin/Products'
import { AdminOrders } from '@/Pages/Admin/Orders'
import { AdminCustomers } from '@/Pages/Admin/Customers'
import { AdminCoupons } from '@/Pages/Admin/Coupons'
import { AdminReviews } from '@/Pages/Admin/Reviews'
import { AdminCustomOrders } from '@/Pages/Admin/CustomOrders'
import { AdminSeries } from '@/Pages/Admin/Series'
import { AdminCategories } from '@/Pages/Admin/Categories'
import { AdminSettings } from '@/Pages/Admin/Settings'

import { API_BASE_URL, storefrontApi } from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import { Product, Series } from '@/types'

export const App: React.FC = () => {
  const [currentPath, setCurrentPath] = useState(window.location.pathname)
  const { user, admin, fetchCustomer, fetchAdmin } = useAuthStore()

  // Dynamic Storefront Data
  const [homeData, setHomeData] = useState<{
    heroProduct?: Product
    featuredProducts?: Product[]
    seriesList?: Series[]
  }>({})
  const [productsData, setProductsData] = useState<Product[]>([])
  const [currentProduct, setCurrentProduct] = useState<Product | null>(null)
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])
  const [isLoadingPage, setIsLoadingPage] = useState(false)

  const navigate = useCallback((path: string) => {
    window.history.pushState({}, '', path)
    setCurrentPath(path)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  // Listen for browser navigation & link clicks
  useEffect(() => {
    fetchCustomer()
    fetchAdmin()

    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname)
    }

    window.addEventListener('popstate', handleLocationChange)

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
        navigate(target.pathname)
      }
    }

    document.addEventListener('click', handleClick)
    return () => {
      window.removeEventListener('popstate', handleLocationChange)
      document.removeEventListener('click', handleClick)
    }
  }, [fetchCustomer, fetchAdmin, navigate])

  // Load Home Data dynamically
  useEffect(() => {
    if (currentPath === '/' || currentPath === '') {
      storefrontApi
        .getHome()
        .then((res) => {
          if (res.success) {
            setHomeData({
              heroProduct: res.heroProduct,
              featuredProducts: res.featuredProducts,
              seriesList: res.seriesList,
            })
          }
        })
        .catch((err) => console.error('Failed to load home data:', err))
    } else if (currentPath === '/shop' || currentPath === '/wishlist' || currentPath === '/account/wishlist') {
      storefrontApi
        .getProducts()
        .then((res) => {
          if (res.success) {
            setProductsData(res.products?.data || res.products || [])
          }
        })
        .catch((err) => console.error('Failed to load shop products:', err))
    } else if (currentPath.startsWith('/shop/')) {
      const slug = currentPath.replace('/shop/', '')
      setIsLoadingPage(true)
      storefrontApi
        .getProduct(slug)
        .then((res) => {
          if (res.success) {
            setCurrentProduct(res.product)
            setRelatedProducts(res.relatedProducts || [])
          }
        })
        .catch((err) => console.error('Failed to load product detail:', err))
        .finally(() => setIsLoadingPage(false))
    }
  }, [currentPath])

  // ==========================================
  // React Admin Panel Routes (/admin/*)
  // ==========================================
  if (currentPath === '/admin/login') {
    return <AdminLogin onNavigate={navigate} />
  }

  if (currentPath.startsWith('/admin')) {
    if (!admin) {
      return <AdminLogin onNavigate={navigate} />
    }

    let adminComponent = <AdminDashboard onNavigate={navigate} />
    if (currentPath === '/admin/products') adminComponent = <AdminProducts />
    else if (currentPath === '/admin/orders') adminComponent = <AdminOrders />
    else if (currentPath === '/admin/customers') adminComponent = <AdminCustomers />
    else if (currentPath === '/admin/coupons') adminComponent = <AdminCoupons />
    else if (currentPath === '/admin/reviews') adminComponent = <AdminReviews />
    else if (currentPath === '/admin/custom-orders') adminComponent = <AdminCustomOrders />
    else if (currentPath === '/admin/series') adminComponent = <AdminSeries />
    else if (currentPath === '/admin/categories') adminComponent = <AdminCategories />
    else if (currentPath === '/admin/settings') adminComponent = <AdminSettings />

    return (
      <AdminLayout currentPath={currentPath} onNavigate={navigate}>
        {adminComponent}
      </AdminLayout>
    )
  }

  // ==========================================
  // Public Storefront & Customer Routes
  // ==========================================
  if (currentPath === '/' || currentPath === '') {
    return (
      <Home
        user={user}
        featuredProducts={homeData.featuredProducts}
        heroProduct={homeData.heroProduct}
        series={homeData.seriesList}
      />
    )
  }

  if (currentPath === '/shop') {
    return <ShopIndex user={user} products={productsData} series={homeData.seriesList} />
  }

  if (currentPath.startsWith('/shop/')) {
    if (isLoadingPage || !currentProduct) {
      return (
        <div className="min-h-screen bg-[#0E0E12] flex items-center justify-center text-[#E8A03A] font-mono text-sm">
          Loading figure sculpt from studio database...
        </div>
      )
    }
    return <ShopShow user={user} product={currentProduct} relatedProducts={relatedProducts} />
  }

  if (currentPath === '/cart') {
    return <CartIndex user={user} />
  }

  if (currentPath === '/checkout') {
    return <CheckoutIndex user={user} />
  }

  if (currentPath.startsWith('/checkout/success')) {
    return <CheckoutSuccess />
  }

  if (currentPath.startsWith('/orders/guest/')) {
    return <GuestOrder />
  }

  if (currentPath === '/login') {
    return <Login />
  }

  if (currentPath === '/register') {
    return <Register />
  }

  if (currentPath === '/auth/callback' || currentPath.startsWith('/auth/callback')) {
    return <AuthCallback onNavigate={navigate} />
  }

  if (currentPath === '/login/google' || currentPath === '/auth/google') {
    window.location.href = `${API_BASE_URL}/auth/google/redirect` + window.location.search
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center text-[#E8A03A] font-mono text-sm">
        Redirecting to Google Sign-In...
      </div>
    )
  }

  if (currentPath === '/forgot-password') {
    return <ForgotPassword />
  }

  if (currentPath.startsWith('/reset-password')) {
    return <ResetPassword />
  }

  if (currentPath === '/verify-email') {
    return <VerifyEmail user={user} />
  }

  if (currentPath === '/logout') {
    useAuthStore.getState().logoutCustomer().then(() => {
      window.location.href = '/'
    })
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center text-[#E8A03A] font-mono text-sm">
        Signing out from studio account...
      </div>
    )
  }

  // Customer Account Area
  if (currentPath === '/account/orders') {
    return <OrdersIndex user={user} />
  }

  if (currentPath.startsWith('/account/orders/')) {
    return <OrderShow user={user} />
  }

  if (currentPath === '/wishlist' || currentPath === '/account/wishlist') {
    return <WishlistPage user={user} products={productsData.length > 0 ? productsData : (homeData.featuredProducts || [])} />
  }

  if (currentPath === '/account/profile') {
    return <Profile user={user} />
  }

  if (currentPath === '/account/addresses') {
    return <AddressesPage user={user} />
  }

  if (currentPath === '/account/change-password') {
    return <ChangePassword user={user} />
  }

  if (currentPath === '/custom-order') {
    return <CustomOrderIndex user={user} />
  }

  if (currentPath.startsWith('/custom-order/success')) {
    return <CustomOrderSuccess />
  }

  if (currentPath === '/about') {
    return <About />
  }

  if (currentPath === '/contact') {
    return <Contact />
  }

  if (currentPath === '/privacy-policy') {
    return <PrivacyPolicy />
  }

  if (currentPath === '/refund-policy') {
    return <RefundPolicy />
  }

  if (currentPath === '/shipping-policy') {
    return <ShippingPolicy />
  }

  if (currentPath === '/terms') {
    return <TermsOfService />
  }

  return <NotFound />
}
