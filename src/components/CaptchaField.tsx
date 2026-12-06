import React, { useCallback, useEffect, useRef, useState } from 'react'
import { storefrontApi } from '@/services/api'
import { CheckIcon, RefreshIcon, VolumeIcon } from '@/components/icons'

interface CaptchaFieldProps {
  captchaId: string
  captchaCode: string
  onCaptchaIdChange: (id: string) => void
  onCaptchaCodeChange: (code: string) => void
  onCaptchaTokenChange?: (token: string) => void
  resetKey?: number
  error?: string
  idPrefix?: string
}

export const CaptchaField: React.FC<CaptchaFieldProps> = ({
  captchaId,
  captchaCode,
  onCaptchaIdChange,
  onCaptchaCodeChange,
  onCaptchaTokenChange,
  resetKey = 0,
  error,
  idPrefix = 'captcha',
}) => {
  const [imageDataUrl, setImageDataUrl] = useState('')
  const [loading, setLoading] = useState(true)
  const [verifying, setVerifying] = useState(false)
  const [isVerified, setIsVerified] = useState(false)
  const [isPlayingAudio, setIsPlayingAudio] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [localError, setLocalError] = useState('')
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const loadChallenge = useCallback(async () => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
    setIsPlayingAudio(false)
    setLoading(true)
    setLocalError('')
    setStatusMessage('')
    setIsVerified(false)
    onCaptchaTokenChange?.('')

    try {
      const res = await storefrontApi.getCaptchaChallenge()
      if (res?.success && res?.captcha_id && res?.image_data_url) {
        onCaptchaIdChange(res.captcha_id)
        onCaptchaCodeChange('')
        setImageDataUrl(res.image_data_url)
        setStatusMessage('New security challenge loaded.')
      } else {
        setLocalError('Unable to load security code.')
      }
    } catch {
      setLocalError('Unable to reach verification service.')
    } finally {
      setLoading(false)
    }
  }, [onCaptchaCodeChange, onCaptchaIdChange, onCaptchaTokenChange])

  useEffect(() => {
    void loadChallenge()
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [resetKey, loadChallenge])

  const handlePlayAudio = async () => {
    if (!captchaId || isPlayingAudio) return
    setLocalError('')
    setIsPlayingAudio(true)
    setStatusMessage('Playing audio verification characters...')

    try {
      const url = `${storefrontApi.getCaptchaAudioUrl(captchaId)}?t=${Date.now()}`
      const audio = new Audio(url)
      audioRef.current = audio
      audio.onended = () => {
        setIsPlayingAudio(false)
        setStatusMessage('Audio playback complete.')
      }
      audio.onerror = () => {
        setIsPlayingAudio(false)
        setLocalError('Audio challenge could not be played. Refresh and try again.')
      }
      await audio.play()
    } catch {
      setIsPlayingAudio(false)
      setLocalError('Browser blocked audio playback. Click the speaker button again.')
    }
  }

  const handleVerifyClick = async () => {
    const clean = captchaCode.trim()
    if (!captchaId || !clean) {
      setLocalError('Enter the characters shown above before verifying.')
      return
    }

    setVerifying(true)
    setLocalError('')
    try {
      const res = await storefrontApi.verifyCaptcha(captchaId, clean)
      if (res?.verified && res?.captcha_token) {
        setIsVerified(true)
        onCaptchaTokenChange?.(res.captcha_token)
        setStatusMessage('Security verification passed.')
      } else {
        setLocalError('Security code could not be verified.')
      }
    } catch (err: unknown) {
      const apiMsg = (
        err as { response?: { data?: { message?: string; errors?: { captcha_code?: string[] } } } }
      )?.response?.data?.errors?.captcha_code?.[0]
        || (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setIsVerified(false)
      onCaptchaTokenChange?.('')
      setLocalError(apiMsg || 'Security code did not match. Please try again.')
    } finally {
      setVerifying(false)
    }
  }

  const inputId = `${idPrefix}-code-input`
  const hintId = `${idPrefix}-code-hint`
  const displayError = error || localError

  return (
    <div
      data-captcha-id={captchaId}
      className="bg-[#121212] border border-[#262626] rounded-[10px] p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-[#F4F2EE]">Security verification</span>
        {isVerified && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[4px] bg-[#181818] border border-[#4CAF7D] text-xs font-mono text-[#4CAF7D]">
            <CheckIcon size={13} />
            Verified
          </span>
        )}
      </div>

      {/* Centered CAPTCHA box + side vertical action buttons (Refresh & Audio) matching accessible layout */}
      <div className="flex items-center justify-center gap-3">
        <div className="bg-[#181818] border border-[#262626] rounded-[8px] px-3 py-2 flex items-center justify-center w-[230px] min-h-[76px]">
          {imageDataUrl ? (
            <img
              src={imageDataUrl}
              alt="Alphanumeric verification code"
              className="h-[58px] w-[205px] object-contain rounded-[4px] select-none"
              draggable={false}
            />
          ) : (
            <span className="text-xs font-mono text-[#A09FA8]">
              {loading ? 'Loading code...' : 'Unavailable'}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void loadChallenge()}
            disabled={loading || verifying}
            aria-label="Refresh security image"
            title="New security image"
            className="w-10 h-10 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-[8px] bg-[#181818] border border-[#262626] text-[#A09FA8] hover:text-[#E8A03A] hover:border-[#E8A03A] disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A]"
          >
            <RefreshIcon size={18} />
          </button>

          <button
            type="button"
            onClick={() => void handlePlayAudio()}
            disabled={loading || !captchaId || isPlayingAudio}
            aria-label="Listen to audio verification"
            title="Listen to audio verification"
            className={`w-10 h-10 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-[8px] bg-[#181818] border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A03A] disabled:opacity-50 ${
              isPlayingAudio
                ? 'border-[#E8A03A] text-[#E8A03A]'
                : 'border-[#262626] text-[#A09FA8] hover:text-[#E8A03A] hover:border-[#E8A03A]'
            }`}
          >
            <VolumeIcon size={18} />
          </button>
        </div>
      </div>

      {/* Centered prompt + input + Verify button */}
      <div className="max-w-xs mx-auto space-y-2.5 text-center">
        <label htmlFor={inputId} id={hintId} className="block text-sm text-[#A09FA8]">
          Type the code above
        </label>

        <input
          id={inputId}
          name="captcha_code"
          type="text"
          required={!isVerified}
          maxLength={8}
          autoComplete="off"
          spellCheck={false}
          aria-describedby={hintId}
          value={captchaCode}
          disabled={isVerified}
          onChange={(e) => {
            setIsVerified(false)
            onCaptchaTokenChange?.('')
            setLocalError('')
            onCaptchaCodeChange(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
          }}
          placeholder="ENTER CODE"
          className="w-full h-11 px-3.5 rounded-[6px] bg-[#181818] border border-[#262626] text-center text-[#F4F2EE] font-mono text-base tracking-[0.24em] uppercase placeholder:text-[#A09FA8]/50 placeholder:tracking-normal focus:outline-none focus:border-[#E8A03A] disabled:opacity-60"
        />

        {!isVerified && (
          <div className="pt-0.5">
            <button
              type="button"
              onClick={() => void handleVerifyClick()}
              disabled={verifying || loading || !captchaCode.trim()}
              className="px-6 py-2 rounded-[6px] bg-[#F4F2EE] text-[#0A0A0A] hover:bg-[#E8A03A] font-semibold text-sm disabled:opacity-45 cursor-pointer transition-colors"
            >
              {verifying ? 'Verifying...' : 'Verify'}
            </button>
          </div>
        )}
      </div>

      <div aria-live="polite" className="text-center min-h-[16px]">
        {displayError ? (
          <p className="text-xs text-[#E5605A]">{displayError}</p>
        ) : statusMessage ? (
          <p className="text-xs text-[#A09FA8]">{statusMessage}</p>
        ) : null}
      </div>
    </div>
  )
}
