import React, { useEffect, useRef } from 'react'

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string
          theme?: 'light' | 'dark' | 'auto'
          callback?: (token: string) => void
          'expired-callback'?: () => void
          'error-callback'?: () => void
        }
      ) => string
      remove: (widgetId: string) => void
      reset?: (widgetId: string) => void
    }
  }
}

const TURNSTILE_SCRIPT_ID = 'cf-turnstile-api-script'
const TURNSTILE_SITE_KEY = ((import.meta as { env?: Record<string, string | undefined> }).env?.VITE_TURNSTILE_SITE_KEY || '').trim()

export const isTurnstileConfigured = (): boolean => TURNSTILE_SITE_KEY.length > 0

interface TurnstileWidgetProps {
  onToken: (token: string) => void
  resetKey?: number
  className?: string
}

export const TurnstileWidget: React.FC<TurnstileWidgetProps> = ({
  onToken,
  resetKey = 0,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const widgetIdRef = useRef<string | null>(null)
  const onTokenRef = useRef(onToken)
  onTokenRef.current = onToken

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || typeof document === 'undefined') {
      return
    }

    let cancelled = false

    const mountWidget = () => {
      if (cancelled || !containerRef.current || !window.turnstile) return
      if (widgetIdRef.current) {
        try {
          window.turnstile.remove(widgetIdRef.current)
        } catch {
          // ignore cleanup failure on stale node
        }
        widgetIdRef.current = null
      }
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: 'dark',
        callback: (token: string) => onTokenRef.current(token),
        'expired-callback': () => onTokenRef.current(''),
        'error-callback': () => onTokenRef.current(''),
      })
    }

    if (window.turnstile) {
      mountWidget()
    } else {
      let script = document.getElementById(TURNSTILE_SCRIPT_ID) as HTMLScriptElement | null
      if (!script) {
        script = document.createElement('script')
        script.id = TURNSTILE_SCRIPT_ID
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
        script.async = true
        script.defer = true
        document.head.appendChild(script)
      }
      script.addEventListener('load', mountWidget)
      return () => {
        cancelled = true
        script?.removeEventListener('load', mountWidget)
        if (widgetIdRef.current && window.turnstile) {
          try {
            window.turnstile.remove(widgetIdRef.current)
          } catch {
            // ignore unmount cleanup error
          }
          widgetIdRef.current = null
        }
      }
    }

    return () => {
      cancelled = true
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current)
        } catch {
          // ignore unmount cleanup error
        }
        widgetIdRef.current = null
      }
    }
  }, [resetKey])

  if (!TURNSTILE_SITE_KEY) {
    return null
  }

  return <div ref={containerRef} className={className} />
}
