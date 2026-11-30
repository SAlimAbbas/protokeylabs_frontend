import React, { useEffect, useState } from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { useAuthStore } from '@/stores/auth'
import { CheckCircle2, ShieldAlert, Sparkles, ArrowRight } from 'lucide-react'

interface CallbackProps {
  onNavigate?: (path: string) => void
}

const ERROR_MESSAGES: Record<string, string> = {
  invalid_state: 'Your sign-in session expired or could not be verified. Please try again.',
  oauth_denied: 'Google sign-in was cancelled.',
  oauth_unconfigured: 'Google Sign-In is not configured on this server.',
  unverified_email: 'Your Google account email is not verified.',
  password_signin_required: 'An account with this email already exists. Sign in with your password first.',
  account_disabled: 'Your account has been deactivated. Please contact studio support.',
  oauth_failed: 'Google authentication could not be completed. Please try again.',
}

export const AuthCallback: React.FC<CallbackProps> = ({ onNavigate }) => {
  const { handleAuthCallbackCode } = useAuthStore()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [errorMessage, setErrorMessage] = useState('')

  const navigate = (path: string) => {
    const safePath = path.startsWith('/') && !path.startsWith('//') ? path : '/account/orders'
    if (onNavigate) {
      onNavigate(safePath)
    } else {
      window.location.href = safePath
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const code = params.get('code')
    const error = params.get('error')
    const rawRedirect = params.get('redirect') || '/account/orders'
    const targetRedirect = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
      ? rawRedirect
      : '/account/orders'

    if (error) {
      setStatus('error')
      setErrorMessage(ERROR_MESSAGES[error] || ERROR_MESSAGES.oauth_failed)
      return
    }

    if (code) {
      handleAuthCallbackCode(code)
        .then(() => {
          setStatus('success')
          setTimeout(() => {
            navigate(targetRedirect)
          }, 800)
        })
        .catch(() => {
          setStatus('error')
          setErrorMessage('Authentication verification failed. Please sign in again.')
        })
      return
    }

    setStatus('error')
    setErrorMessage('No authentication parameters received.')
  }, [])

  return (
    <AppLayout currentPath="/auth/callback">
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-[#0A0A0A]">
        <div className="w-full max-w-lg bg-[#16161C] border border-[#2A2A34] rounded-3xl p-8 sm:p-10 shadow-2xl space-y-6 text-center">
          {status === 'loading' && (
            <div className="space-y-6 py-6">
              <div className="relative w-20 h-20 mx-auto">
                <div className="absolute inset-0 rounded-full border-4 border-[#2A2A34] border-t-[#E8A03A] animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-[#E8A03A]" />
                </div>
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-2xl text-[#F4F2EE] uppercase tracking-wider">
                  VERIFYING GOOGLE PROFILE
                </h2>
                <p className="text-xs font-mono text-[#8A8794]">
                  Synchronizing account credentials...
                </p>
              </div>
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-6 py-6">
              <div className="w-20 h-20 mx-auto rounded-full bg-[#4CAF7D]/15 border border-[#4CAF7D]/40 flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10 text-[#4CAF7D]" />
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-2xl text-[#F4F2EE] uppercase tracking-wider">
                  AUTHENTICATION SUCCESSFUL
                </h2>
                <p className="text-xs text-[#8A8794]">
                  Redirecting to your account...
                </p>
              </div>
            </div>
          )}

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
                  {errorMessage}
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
