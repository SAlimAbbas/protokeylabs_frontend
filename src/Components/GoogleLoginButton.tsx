import React, { useState } from 'react'
import { customerApi } from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { Sparkles, Loader2 } from 'lucide-react'

interface GoogleLoginButtonProps {
  label?: string
  redirect?: string
  onError?: (error: string) => void
  showDemoOption?: boolean
  className?: string
}

export const GoogleLoginButton: React.FC<GoogleLoginButtonProps> = ({
  label = 'Continue with Google',
  redirect,
  onError,
  showDemoOption = true,
  className = '',
}) => {
  const [isLoading, setIsLoading] = useState(false)
  const [isDemoLoading, setIsDemoLoading] = useState(false)
  const { loginGoogleDemo } = useAuthStore()

  const getTargetRedirect = () => {
    if (redirect) return redirect
    const urlParams = new URLSearchParams(window.location.search)
    return urlParams.get('redirect') || '/account/orders'
  }

  const handleGoogleClick = async () => {
    setIsLoading(true)
    try {
      const targetRedirect = getTargetRedirect()
      const sessionCart = JSON.stringify(useCartStore.getState().items)
      const sessionWishlist = JSON.stringify(useWishlistStore.getState().ids)

      // Fetch the auth URL from backend
      const res = await customerApi.getGoogleAuthUrl({
        redirect: targetRedirect,
        session_cart: sessionCart,
        session_wishlist: sessionWishlist,
      })

      if (res.configured && res.url) {
        window.location.href = res.url
      } else {
        // If Google client credentials are not configured yet, redirect through backend
        // which forwards cleanly to /auth/callback?not_configured=1
        const redirectEndpoint = `http://localhost:8000/api/auth/google/redirect?redirect=${encodeURIComponent(
          targetRedirect
        )}&session_cart=${encodeURIComponent(sessionCart)}&session_wishlist=${encodeURIComponent(sessionWishlist)}`
        window.location.href = redirectEndpoint
      }
    } catch (err: any) {
      console.warn('Backend getGoogleAuthUrl fallback:', err)
      const targetRedirect = getTargetRedirect()
      window.location.href = `http://localhost:8000/api/auth/google/redirect?redirect=${encodeURIComponent(targetRedirect)}`
    } finally {
      setTimeout(() => setIsLoading(false), 2000)
    }
  }

  const handleDemoGoogleLogin = async () => {
    setIsDemoLoading(true)
    try {
      await loginGoogleDemo()
      const targetRedirect = getTargetRedirect()
      window.location.href = targetRedirect
    } catch (err: any) {
      if (onError) {
        onError(err?.response?.data?.message || 'Demo Google login failed.')
      }
    } finally {
      setIsDemoLoading(false)
    }
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Official Google Brand Button */}
      <button
        type="button"
        id="google-login-btn"
        onClick={handleGoogleClick}
        disabled={isLoading || isDemoLoading}
        className="w-full py-3.5 px-4 bg-[#14141B] hover:bg-[#1C1C26] active:bg-[#121218] border border-[#2D2D3B] hover:border-[#E8A03A]/60 text-[#F4F2EE] font-medium text-xs rounded-xl flex items-center justify-center gap-3 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-[0_0_20px_rgba(232,160,58,0.15)] disabled:opacity-50 disabled:cursor-not-allowed group"
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 text-[#E8A03A] animate-spin" />
        ) : (
          <svg className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
            />
          </svg>
        )}
        <span className="tracking-wide">
          {isLoading ? 'Connecting to Google...' : label}
        </span>
      </button>

      {/* Instant Demo Google Login for testing without waiting for Google Cloud Console approval */}
      {showDemoOption && (
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-mono text-[#6A6776]">
            Testing without Google keys?
          </span>
          <button
            type="button"
            id="google-demo-login-btn"
            onClick={handleDemoGoogleLogin}
            disabled={isLoading || isDemoLoading}
            className="text-[10px] font-mono text-[#E8A03A] hover:text-[#F5B352] flex items-center gap-1 transition-colors hover:underline cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-3 h-3" />
            <span>{isDemoLoading ? 'Signing in...' : '1-Click Demo Google'}</span>
          </button>
        </div>
      )}

      {/* Elegant Separator */}
      <div className="relative flex items-center justify-center pt-2">
        <div className="border-t border-[#2A2A34] w-full" />
        <span className="bg-[#16161C] px-3 text-[10px] font-mono text-[#737080] uppercase tracking-widest absolute">
          OR CONTINUE WITH EMAIL
        </span>
      </div>
    </div>
  )
}
