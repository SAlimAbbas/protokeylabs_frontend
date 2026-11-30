import React, { useEffect, useState } from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { useAuthStore } from '@/stores/auth'
import { CheckCircle2, AlertTriangle, ShieldAlert, Sparkles, ArrowRight, Settings } from 'lucide-react'

interface CallbackProps {
  onNavigate?: (path: string) => void
}

export const AuthCallback: React.FC<CallbackProps> = ({ onNavigate }) => {
  const { handleAuthCallbackToken, loginGoogleDemo } = useAuthStore()
  const [status, setStatus] = useState<'loading' | 'success' | 'not_configured' | 'error'>('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [redirectPath, setRedirectPath] = useState('/account/orders')
  const [isDemoLoading, setIsDemoLoading] = useState(false)

  const navigate = (path: string) => {
    if (onNavigate) {
      onNavigate(path)
    } else {
      window.location.href = path
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const token = params.get('token')
    const error = params.get('error')
    const notConfigured = params.get('not_configured')
    const targetRedirect = params.get('redirect') || '/account/orders'

    setRedirectPath(targetRedirect)

    if (error) {
      setStatus('error')
      setErrorMessage(decodeURIComponent(error))
      return
    }

    if (notConfigured) {
      setStatus('not_configured')
      return
    }

    if (token) {
      handleAuthCallbackToken(token)
        .then(() => {
          setStatus('success')
          setTimeout(() => {
            navigate(targetRedirect)
          }, 1200)
        })
        .catch((err) => {
          setStatus('error')
          setErrorMessage(err?.response?.data?.message || 'Authentication token validation failed.')
        })
      return
    }

    // If no params, default error
    setStatus('error')
    setErrorMessage('No authentication parameters received.')
  }, [])

  const handleTestDemo = async () => {
    setIsDemoLoading(true)
    try {
      await loginGoogleDemo()
      setStatus('success')
      setTimeout(() => {
        navigate(redirectPath)
      }, 1000)
    } catch (e: any) {
      setStatus('error')
      setErrorMessage(e?.response?.data?.message || 'Failed to authenticate demo Google account.')
    } finally {
      setIsDemoLoading(false)
    }
  }

  return (
    <AppLayout currentPath="/auth/callback">
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-[#0A0A0A]">
        <div className="w-full max-w-lg bg-[#16161C] border border-[#2A2A34] rounded-3xl p-8 sm:p-10 shadow-2xl space-y-6 text-center">
          {/* Loading State */}
          {status === 'loading' && (
            <div className="space-y-6 py-6">
              <div className="relative w-20 h-20 mx-auto">
                {/* Glowing spinner */}
                <div className="absolute inset-0 rounded-full border-4 border-[#2A2A34] border-t-[#E8A03A] animate-spin" />
                <div className="absolute inset-2 rounded-full border-2 border-[#2A2A34] border-b-[#4CAF7D] animate-spin [animation-duration:1.5s]" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-[#E8A03A] animate-pulse" />
                </div>
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-2xl text-[#F4F2EE] uppercase tracking-wider">
                  VERIFYING GOOGLE PROFILE
                </h2>
                <p className="text-xs font-mono text-[#8A8794]">
                  Synchronizing collector credentials, cart & saved wishlist...
                </p>
              </div>
            </div>
          )}

          {/* Success State */}
          {status === 'success' && (
            <div className="space-y-6 py-6 animate-fade-in">
              <div className="w-20 h-20 mx-auto rounded-full bg-[#4CAF7D]/15 border border-[#4CAF7D]/40 flex items-center justify-center shadow-[0_0_30px_rgba(76,175,125,0.3)]">
                <CheckCircle2 className="w-10 h-10 text-[#4CAF7D]" />
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-2xl text-[#F4F2EE] uppercase tracking-wider">
                  AUTHENTICATION SUCCESSFUL
                </h2>
                <p className="text-xs text-[#8A8794]">
                  Welcome back! Directing you to your collector dashboard...
                </p>
              </div>
              <div className="w-full bg-[#12121A] h-1.5 rounded-full overflow-hidden">
                <div className="bg-[#E8A03A] h-full w-full animate-[progress_1.2s_ease-in-out]" />
              </div>
            </div>
          )}

          {/* Not Configured State (Helpful dev/admin modal) */}
          {status === 'not_configured' && (
            <div className="space-y-6 text-left">
              <div className="flex items-center gap-3 p-4 bg-[#E8A03A]/10 border border-[#E8A03A]/30 rounded-2xl">
                <AlertTriangle className="w-6 h-6 text-[#E8A03A] shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-[#E8A03A] uppercase tracking-wider">
                    Google OAuth Setup Required
                  </h3>
                  <p className="text-[11px] text-[#C4C0D0] mt-0.5">
                    Your Google Client ID and Secret have not been configured in Admin Settings yet.
                  </p>
                </div>
              </div>

              <div className="bg-[#101016] border border-[#22222E] rounded-2xl p-5 space-y-3 text-xs text-[#8A8794]">
                <p className="text-[#F4F2EE] font-medium">To enable live Google Sign-In with real accounts:</p>
                <ol className="list-decimal list-inside space-y-1 text-[11px] text-[#A09CAE]">
                  <li>Go to Google Cloud Console → APIs & Services → Credentials</li>
                  <li>Create an OAuth 2.0 Client ID for Web Application</li>
                  <li>Set Authorized Redirect URI to: <code className="text-[#E8A03A] bg-[#1B1B24] px-1.5 py-0.5 rounded">http://localhost:8000/api/auth/google/callback</code></li>
                  <li>Paste the Client ID and Secret into Admin Settings → Google OAuth</li>
                </ol>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={handleTestDemo}
                  disabled={isDemoLoading}
                  className="w-full py-3.5 px-4 bg-[#E8A03A] hover:bg-[#F5B352] text-[#0A0A0A] font-semibold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(232,160,58,0.3)] cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isDemoLoading ? 'Signing in demo collector...' : 'Instant Test: Sign In as Google Collector'}</span>
                </button>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('/admin/settings')}
                    className="py-2.5 px-3 bg-[#1A1A24] hover:bg-[#252532] text-[#F4F2EE] text-xs font-mono rounded-xl border border-[#2A2A34] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5 text-[#E8A03A]" />
                    <span>Admin Settings</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="py-2.5 px-3 bg-[#1A1A24] hover:bg-[#252532] text-[#8A8794] hover:text-[#F4F2EE] text-xs font-mono rounded-xl border border-[#2A2A34] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                    <span>Back to Login</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Error State */}
          {status === 'error' && (
            <div className="space-y-6 py-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#C94040]/15 border border-[#C94040]/40 flex items-center justify-center">
                <ShieldAlert className="w-8 h-8 text-[#FF7A7A]" />
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-2xl text-[#F4F2EE] uppercase tracking-wider">
                  AUTHENTICATION FAILED
                </h2>
                <p className="text-xs text-[#FF7A7A] bg-[#C94040]/10 border border-[#C94040]/30 rounded-xl p-3">
                  {errorMessage || 'Google login could not be completed.'}
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="w-full py-3 px-4 bg-[#E8A03A] hover:bg-[#F5B352] text-[#0A0A0A] font-semibold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>Return to Sign In</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
