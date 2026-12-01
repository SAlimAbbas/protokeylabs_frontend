import React, { useEffect, useCallback } from 'react'
import { Routes, Route, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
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

const ShopShowRoute: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>()
  const user = useAuthStore((s) => s.user)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => storefrontApi.getProduct(slug),
    enabled: Boolean(slug),
  })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center text-[#A09FA8] text-sm">
        Loading product details...
      </div>
    )
  }

  if (isError || !data?.success || !data?.product) {
    return <NotFound />
  }

  return (
    <ShopShow
      user={user}
      product={data.product}
      relatedProducts={data.relatedProducts || []}
    />
  )
}

const AdminRoute: React.FC = () => {
  const location = useLocation()
  const routerNavigate = useNavigate()
  const admin = useAuthStore((s) => s.admin)
  const adminAuthStatus = useAuthStore((s) => s.adminAuthStatus)

  const navigate = useCallback((path: string) => {
    routerNavigate(path)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [routerNavigate])

  if (adminAuthStatus === 'idle' || adminAuthStatus === 'loading') {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center text-[#A09FA8] text-sm">
        Verifying admin session...
      </div>
    )
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />
  }

  const currentPath = location.pathname

  return (
    <AdminLayout currentPath={currentPath} onNavigate={navigate}>
      <Routes>
        <Route index element={<AdminDashboard onNavigate={navigate} />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="coupons" element={<AdminCoupons />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="custom-orders" element={<AdminCustomOrders />} />
        <Route path="series" element={<AdminSeries />} />
        <Route path="categories" element={<AdminCategories />} />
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

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center text-[#E8A03A] text-sm">
      Redirecting to Google Sign-In...
    </div>
  )
}

const LogoutRoute: React.FC = () => {
  const routerNavigate = useNavigate()

  useEffect(() => {
    useAuthStore.getState().logoutCustomer().finally(() => {
      routerNavigate('/', { replace: true })
    })
  }, [routerNavigate])

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center text-[#A09FA8] text-sm">
      Signing out...
    </div>
  )
}

export const App: React.FC = () => {
  const routerNavigate = useNavigate()
  const location = useLocation()
  const { user, fetchCustomer, fetchAdmin } = useAuthStore()

  const navigate = useCallback((path: string) => {
    routerNavigate(path)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [routerNavigate])

  useEffect(() => {
    fetchCustomer()
    fetchAdmin()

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
  }, [fetchCustomer, fetchAdmin, navigate])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <Routes>
      <Route path="/" element={<Home user={user} />} />
      <Route path="/shop" element={<ShopIndex user={user} />} />
      <Route path="/shop/:slug" element={<ShopShowRoute />} />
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

      <Route path="/account/orders" element={<OrdersIndex user={user} />} />
      <Route path="/account/orders/:orderNumber" element={<OrderShow user={user} />} />
      <Route path="/wishlist" element={<WishlistPage user={user} />} />
      <Route path="/account/wishlist" element={<WishlistPage user={user} />} />
      <Route path="/account/profile" element={<Profile user={user} />} />
      <Route path="/account/addresses" element={<AddressesPage user={user} />} />
      <Route path="/account/change-password" element={<ChangePassword user={user} />} />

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
  )
}
