import React, { useCallback, useEffect, useState } from 'react'
import { storefrontApi } from '@/services/api'

interface CaptchaFieldProps {
  captchaId: string
  captchaCode: string
  onCaptchaIdChange: (id: string) => void
  onCaptchaCodeChange: (code: string) => void
  resetKey?: number
  error?: string
  idPrefix?: string
}

export const CaptchaField: React.FC<CaptchaFieldProps> = ({
  captchaId,
  captchaCode,
  onCaptchaIdChange,
  onCaptchaCodeChange,
  resetKey = 0,
  error,
  idPrefix = 'captcha',
}) => {
  const [imageDataUrl, setImageDataUrl] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const loadChallenge = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const res = await storefrontApi.getCaptchaChallenge()
      if (res?.success && res?.captcha_id && res?.image_data_url) {
        onCaptchaIdChange(res.captcha_id)
        onCaptchaCodeChange('')
        setImageDataUrl(res.image_data_url)
      } else {
        setLoadError('Unable to load security code.')
      }
    } catch {
      setLoadError('Unable to reach verification service.')
    } finally {
      setLoading(false)
    }
  }, [onCaptchaCodeChange, onCaptchaIdChange])

  useEffect(() => {
    void loadChallenge()
  }, [resetKey, loadChallenge])

  const inputId = `${idPrefix}-code-input`

  return (
    <div
      data-captcha-id={captchaId}
      className="bg-[#121212] border border-[#262626] rounded-[10px] p-4 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-sm font-medium text-[#F4F2EE]">
          Security verification
        </label>
        <button
          type="button"
          onClick={() => void loadChallenge()}
          disabled={loading}
          className="px-2.5 py-1 rounded-[6px] bg-[#181818] border border-[#262626] text-xs font-mono text-[#E8A03A] hover:border-[#E8A03A] disabled:opacity-50 cursor-pointer"
        >
          {loading ? 'Loading...' : 'Refresh code'}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="bg-[#181818] border border-[#262626] rounded-[6px] px-2 py-1.5 flex items-center justify-center min-w-[204px] min-h-[66px] shrink-0">
          {imageDataUrl ? (
            <img
              src={imageDataUrl}
              alt="Alphanumeric verification code"
              className="h-[54px] w-[190px] object-contain rounded-[4px] select-none"
              draggable={false}
            />
          ) : (
            <span className="text-xs font-mono text-[#A09FA8]">
              {loadError || 'Generating challenge...'}
            </span>
          )}
        </div>

        <div className="flex-1 space-y-1">
          <input
            id={inputId}
            name="captcha_code"
            type="text"
            required
            maxLength={8}
            autoComplete="off"
            spellCheck={false}
            value={captchaCode}
            onChange={(e) =>
              onCaptchaCodeChange(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
            }
            placeholder="TYPE CODE"
            className="w-full h-11 px-3.5 rounded-[6px] bg-[#181818] border border-[#262626] text-[#F4F2EE] font-mono text-base tracking-[0.22em] uppercase placeholder:text-[#A09FA8]/60 placeholder:tracking-normal focus:outline-none focus:border-[#E8A03A]"
          />
          <p className="text-xs text-[#A09FA8]">
            Enter the 5 letters or numbers shown in the image.
          </p>
        </div>
      </div>

      {(error || loadError) && (
        <p className="text-xs text-[#E5605A]">{error || loadError}</p>
      )}
    </div>
  )
}
