import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppLayout } from '@/Layouts/AppLayout'
import { Button } from '@/components/Button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuthStore } from '@/stores/auth'

interface CallbackProps {
  onNavigate?: (path: string) => void
}

const ERROR_MESSAGES: Record<string, string> = {
  invalid_state: 'Your sign-in session expired or could not be verified. Please try again.',
  oauth_denied: 'Google sign-in was cancelled.',
  oauth_unconfigured: 'Google Sign-In is not configured on this server.',
  unverified_email: 'Your Google account email is not verified.',
  password_signin_required: 'An account with this email already exists. Sign in with your password first.',
  account_disabled: 'Your account has been deactivated. Please contact support.',
  oauth_failed: 'Google authentication could not be completed. Please try again.',
}

export const AuthCallback: React.FC<CallbackProps> = ({ onNavigate }) => {
  const routerNavigate = useNavigate()
  const { handleAuthCallbackCode } = useAuthStore()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [errorMessage, setErrorMessage] = useState('')

  const navigate = (path: string) => {
    const safePath = path.startsWith('/') && !path.startsWith('//') ? path : '/account/orders'
    if (onNavigate) {
      onNavigate(safePath)
    } else {
      routerNavigate(safePath)
    }
  }

  useEffect(() => {
    let cancelled = false
    let redirectTimer: number | undefined
    const params = new URLSearchParams(window.location.search)
    const code = params.get('code')
    const error = params.get('error')
    const rawRedirect = params.get('redirect') || '/account/orders'
    const targetRedirect =
      rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/account/orders'

    if (error) {
      setStatus('error')
      setErrorMessage(ERROR_MESSAGES[error] || ERROR_MESSAGES.oauth_failed)
      return
    }

    if (code) {
      handleAuthCallbackCode(code)
        .then(() => {
          if (cancelled) return
          setStatus('success')
          redirectTimer = window.setTimeout(() => {
            if (!cancelled) {
              navigate(targetRedirect)
            }
          }, 300)
        })
        .catch(() => {
          if (cancelled) return
          setStatus('error')
          setErrorMessage('Authentication verification failed. Please sign in again.')
        })
      return () => {
        cancelled = true
        if (redirectTimer !== undefined) {
          window.clearTimeout(redirectTimer)
        }
      }
    }

    setStatus('error')
    setErrorMessage('No authentication parameters received.')
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <AppLayout currentPath="/auth/callback">
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-[#0A0A0A]">
        <div className="w-full max-w-lg bg-[#121212] border border-[#262626] rounded-[10px] p-8 space-y-6 text-center">
          {status === 'loading' && (
            <div className="space-y-4 py-4">
              <Skeleton className="h-10 w-52 mx-auto" />
              <Skeleton className="h-5 w-64 mx-auto" />
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-3 py-4">
              <h2 className="font-display text-3xl text-[#4CAF7D] uppercase">
                Signed in
              </h2>
              <p className="text-base text-[#A09FA8]">Redirecting to your account...</p>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-5 py-4">
              <h2 className="font-display text-3xl text-[#E5605A] uppercase">
                Sign-in failed
              </h2>
              <p className="text-sm text-[#E5605A] bg-[#181818] border border-[#E5605A] rounded-[6px] p-3">
                {errorMessage}
              </p>
              <Button type="button" variant="primary" size="md" className="w-full" onClick={() => navigate('/login')}>
                Return to sign in
              </Button>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
