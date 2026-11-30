import React, { useState, useEffect } from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { Button } from '@/Components/Button'
import { Input } from '@/Components/Input'
import { Lock, ArrowRight, CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react'
import { customerApi } from '@/services/api'

export const ResetPassword: React.FC = () => {
  const [token, setToken] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const urlToken = params.get('token') || ''
    const urlEmail = params.get('email') || ''
    setToken(urlToken)
    setEmail(urlEmail)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token || !email) {
      setError('Invalid reset link. Missing security token or email parameter.')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }

    if (password !== passwordConfirmation) {
      setError('Passwords do not match.')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const res = await customerApi.resetPassword({
        token,
        email,
        password,
        password_confirmation: passwordConfirmation,
      })

      if (res.success) {
        setIsSuccess(true)
        setTimeout(() => {
          window.location.href = '/login'
        }, 2000)
      } else {
        setError(res.message || 'Could not reset password. The link may have expired.')
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to reset password. Please request a new recovery link.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AppLayout currentPath="/reset-password">
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-[#0A0A0A]">
        <div className="w-full max-w-md bg-[#16161C] border border-[#2A2A34] rounded-3xl p-8 sm:p-10 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wider">
              NEW PASSWORD
            </h1>
            <p className="text-xs text-[#8A8794]">Choose a strong new password for your collector account.</p>
          </div>

          {error && (
            <div className="p-3.5 bg-[#C94040]/15 border border-[#C94040]/30 rounded-xl text-xs text-[#FF7A7A] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {isSuccess ? (
            <div className="text-center space-y-4 py-6">
              <div className="w-14 h-14 rounded-full bg-[#4CAF7D]/15 border border-[#4CAF7D]/30 flex items-center justify-center mx-auto text-[#4CAF7D]">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#F4F2EE] uppercase tracking-wider">Password Updated!</h3>
                <p className="text-xs text-[#8A8794]">Your password has been changed. Redirecting to login...</p>
              </div>
              <div className="pt-2">
                <Button variant="primary" size="md" onClick={() => (window.location.href = '/login')}>
                  Sign In Now <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="New Password (min 8 chars)"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                leftIcon={<Lock className="w-4 h-4" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
              />

              <Input
                label="Confirm New Password"
                type={showPassword ? 'text' : 'password'}
                required
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                placeholder="••••••••"
                leftIcon={<Lock className="w-4 h-4" />}
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full text-sm py-3.5 mt-2 shadow-[0_0_20px_rgba(232,160,58,0.3)]"
                isLoading={isLoading}
              >
                Update Password <ArrowRight className="w-4 h-4" />
              </Button>
            </form>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
