import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { HomeShortVideoConfig } from '@/types'
import { CloseIcon, ExpandIcon, PauseIcon, PlayIcon, VolumeOffIcon, VolumeOnIcon } from '@/components/icons'

const SESSION_DISMISS_KEY = 'pkl_short_video_dismissed'

interface ShortVideoPopupProps {
  config?: HomeShortVideoConfig | null
}

function isSafeHref(href?: string | null): boolean {
  if (!href) return false
  const trimmed = href.trim()
  return (trimmed.startsWith('/') && !trimmed.startsWith('//')) || trimmed.startsWith('https://')
}

export const ShortVideoPopup: React.FC<ShortVideoPopupProps> = ({ config }) => {
  const [visible, setVisible] = useState(false)
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && window.sessionStorage.getItem(SESSION_DISMISS_KEY) === '1'
    } catch {
      return false
    }
  })
  const [expanded, setExpanded] = useState(false)
  const [muted, setMuted] = useState(true)
  const [paused, setPaused] = useState(false)

  const miniVideoRef = useRef<HTMLVideoElement | null>(null)
  const modalVideoRef = useRef<HTMLVideoElement | null>(null)

  const enabled = Boolean(config?.enabled && config?.url)
  const delayMs = Math.min(15000, Math.max(3000, Number(config?.delay_ms || 5500)))

  useEffect(() => {
    if (!enabled || dismissed) {
      setVisible(false)
      return
    }
    const timer = window.setTimeout(() => {
      setVisible(true)
    }, delayMs)
    return () => window.clearTimeout(timer)
  }, [enabled, dismissed, delayMs])

  useEffect(() => {
    if (!visible || dismissed || !miniVideoRef.current) return
    miniVideoRef.current.muted = expanded ? true : muted
    if (expanded) {
      miniVideoRef.current.pause()
    } else {
      miniVideoRef.current.play().catch(() => {
        // Ignore browser autoplay interruption if any
      })
    }
  }, [visible, dismissed, expanded, muted])

  useEffect(() => {
    if (!expanded) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExpanded(false)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [expanded])

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation()
    setExpanded(false)
    setVisible(false)
    setDismissed(true)
    try {
      window.sessionStorage.setItem(SESSION_DISMISS_KEY, '1')
    } catch {
      // ignore storage errors in restricted contexts
    }
  }

  const toggleMiniMute = (e: React.MouseEvent) => {
    e.stopPropagation()
    const nextMuted = !muted
    setMuted(nextMuted)
    if (miniVideoRef.current) {
      miniVideoRef.current.muted = nextMuted
      if (!nextMuted && miniVideoRef.current.paused) {
        miniVideoRef.current.play().catch(() => {})
      }
    }
  }

  const toggleModalPlay = () => {
    const vid = modalVideoRef.current
    if (!vid) return
    if (vid.paused) {
      vid.play().catch(() => {})
      setPaused(false)
    } else {
      vid.pause()
      setPaused(true)
    }
  }

  const toggleModalMute = () => {
    const nextMuted = !muted
    setMuted(nextMuted)
    if (modalVideoRef.current) {
      modalVideoRef.current.muted = nextMuted
    }
  }

  if (!enabled || dismissed || !visible || !config?.url) {
    return null
  }

  const ctaValid = Boolean(config.cta_label && isSafeHref(config.cta_href))
  const ctaExternal = Boolean(config.cta_href?.trim().startsWith('https://'))

  return (
    <>
      {!expanded && (
        <aside
          aria-label="Workshop short video"
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-[85] select-none animate-in fade-in slide-in-from-bottom-4 duration-300"
        >
          <div className="relative">
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Close video preview"
              className="absolute -top-2.5 -right-2.5 z-20 w-7 h-7 rounded-full bg-[#181818] border border-[#262626] text-[#F4F2EE] hover:bg-[#E8A03A] hover:text-[#0A0A0A] hover:border-[#E8A03A] flex items-center justify-center shadow-lg transition-colors cursor-pointer"
            >
              <CloseIcon size={14} />
            </button>

            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                setPaused(false)
                setExpanded(true)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setPaused(false)
                  setExpanded(true)
                }
              }}
              aria-label={`Watch studio reel: ${config.title || 'Inside ProtoKeyLabs'}`}
              className="group relative w-[134px] sm:w-[164px] aspect-[9/16] rounded-[12px] overflow-hidden border border-[#262626] hover:border-[#E8A03A]/70 bg-[#121212] shadow-2xl cursor-pointer transition-all"
            >
              <video
                ref={miniVideoRef}
                src={config.url}
                poster={config.poster || undefined}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/85 via-transparent to-[#0A0A0A]/25 pointer-events-none" />

              <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={toggleMiniMute}
                  aria-label={muted ? 'Unmute video' : 'Mute video'}
                  className="w-7 h-7 rounded-full bg-[#0A0A0A]/75 hover:bg-[#0A0A0A] border border-[#262626] text-[#F4F2EE] flex items-center justify-center transition-colors cursor-pointer"
                >
                  {muted ? <VolumeOffIcon size={13} /> : <VolumeOnIcon size={13} />}
                </button>
                <span className="w-7 h-7 rounded-full bg-[#0A0A0A]/65 text-[#F4F2EE] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ExpandIcon size={13} />
                </span>
              </div>

              <div className="absolute inset-x-0 bottom-0 p-2.5 text-center pointer-events-none">
                {config.title && (
                  <p className="text-[11px] sm:text-xs font-semibold text-[#F4F2EE] leading-snug line-clamp-2 drop-shadow">
                    {config.title}
                  </p>
                )}
              </div>
            </div>
          </div>
        </aside>
      )}

      {expanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={config.title || 'Workshop reel'}
          className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setExpanded(false)}
        >
          <div
            className="relative w-full max-w-[380px] aspect-[9/16] max-h-[85vh] rounded-[14px] overflow-hidden border border-[#262626] bg-[#0A0A0A] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <video
              ref={modalVideoRef}
              src={config.url}
              poster={config.poster || undefined}
              autoPlay
              muted={muted}
              loop
              playsInline
              onClick={toggleModalPlay}
              className="w-full h-full object-cover cursor-pointer"
            />

            <div className="absolute inset-x-0 top-0 p-3 flex items-center justify-between bg-gradient-to-b from-[#0A0A0A]/80 to-transparent pointer-events-none">
              <div className="flex items-center gap-2 pointer-events-auto">
                <button
                  type="button"
                  onClick={toggleModalPlay}
                  aria-label={paused ? 'Play video' : 'Pause video'}
                  className="w-9 h-9 rounded-full bg-[#121212]/85 hover:bg-[#181818] border border-[#262626] text-[#F4F2EE] flex items-center justify-center cursor-pointer"
                >
                  {paused ? <PlayIcon size={15} /> : <PauseIcon size={15} />}
                </button>
                <button
                  type="button"
                  onClick={toggleModalMute}
                  aria-label={muted ? 'Unmute video' : 'Mute video'}
                  className="w-9 h-9 rounded-full bg-[#121212]/85 hover:bg-[#181818] border border-[#262626] text-[#F4F2EE] flex items-center justify-center cursor-pointer"
                >
                  {muted ? <VolumeOffIcon size={15} /> : <VolumeOnIcon size={15} />}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Close expanded video"
                className="pointer-events-auto w-9 h-9 rounded-full bg-[#121212]/85 hover:bg-[#E8A03A] hover:text-[#0A0A0A] border border-[#262626] text-[#F4F2EE] flex items-center justify-center transition-colors cursor-pointer"
              >
                <CloseIcon size={16} />
              </button>
            </div>

            {(config.title || ctaValid) && (
              <div className="absolute inset-x-0 bottom-0 p-4 pt-10 bg-gradient-to-t from-[#0A0A0A]/95 via-[#0A0A0A]/65 to-transparent space-y-2.5">
                {config.title && (
                  <p className="text-sm font-semibold text-[#F4F2EE] leading-snug">
                    {config.title}
                  </p>
                )}
                {ctaValid && config.cta_href && (
                  ctaExternal ? (
                    <a
                      href={config.cta_href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] text-sm font-semibold transition-colors"
                    >
                      {config.cta_label}
                    </a>
                  ) : (
                    <Link
                      to={config.cta_href}
                      onClick={() => setExpanded(false)}
                      className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-[6px] bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] text-sm font-semibold transition-colors"
                    >
                      {config.cta_label}
                    </Link>
                  )
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
