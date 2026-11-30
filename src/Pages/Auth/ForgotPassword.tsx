import React, { useState } from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { Button } from '@/Components/Button'
import { Input } from '@/Components/Input'
import { Mail, CheckCircle2, ArrowLeft, AlertCircle, ExternalLink } from 'lucide-react'
import { customerApi } from '@/services/api'

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('')
  const [isSent, setIsSent] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setIsLoading(true)
    setError('')

    try {
      const res = await customerApi.forgotPassword({ email })
      if (res.success) {
        setIsSent(true)
        if (res.reset_url) {
          setDevResetUrl(res.reset_url)
        }
      } else {
        setError(res.message || 'Could not process password recovery request.')
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to send recovery instructions. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AppLayout currentPath="/forgot-password">
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-[#0A0A0A]">
        <div className="w-full max-w-md bg-[#16161C] border border-[#2A2A34] rounded-3xl p-8 sm:p-10 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wider">
              RESET PASSWORD
            </h1>
            <p className="text-xs text-[#8A8794]">
              Enter your registered email and we'll send password recovery instructions.
            </p>
          </div>

          {error && (
            <div className="p-3.5 bg-[#C94040]/15 border border-[#C94040]/30 rounded-xl text-xs text-[#FF7A7A] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {isSent ? (
            <div className="text-center space-y-4 py-4">
              <div className="w-14 h-14 rounded-full bg-[#4CAF7D]/15 border border-[#4CAF7D]/30 flex items-center justify-center mx-auto text-[#4CAF7D]">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <p className="text-xs text-[#F4F2EE] leading-relaxed">
                Check your inbox! We sent a password reset link to{' '}
                <span className="font-semibold text-[#E8A03A]">{email}</span>.
              </p>

              {devResetUrl && (
                <div className="p-3 rounded-xl bg-[#E8A03A]/10 border border-[#E8A03A]/30 text-left text-xs space-y-1.5 font-mono">
                  <span className="text-[#E8A03A] font-bold block text-[11px]">⚡ DEV PREVIEW RESET LINK:</span>
                  <a
                    href={devResetUrl}
                    className="text-[#F4F2EE] hover:text-[#E8A03A] break-all underline flex items-center gap-1 text-[11px]"
                  >
                    <span>Click here to set new password</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>
              )}

              <div className="pt-2">
                <Button
                  variant="ghost"
                  size="md"
                  onClick={() => (window.location.href = '/login')}
                >
                  <ArrowLeft className="w-4 h-4" /> Back to Sign In
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="collector@example.com"
                leftIcon={<Mail className="w-4 h-4" />}
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full text-sm py-3.5 mt-2"
                isLoading={isLoading}
              >
                Send Recovery Link
              </Button>

              <div className="text-center pt-2">
                <a
                  href="/login"
                  className="text-xs text-[#8A8794] hover:text-[#E8A03A] transition-colors inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </AppLayout>
  );
};
