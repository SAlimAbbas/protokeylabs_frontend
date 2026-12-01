import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Shield, Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react'
import { useAuthStore } from '@/stores/auth'

interface AdminLoginProps {
  onNavigate: (path: string) => void
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onNavigate }) => {
  const { loginAdmin, verifyAdminMfa, isLoading } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mfaToken, setMfaToken] = useState<string | null>(null)
  const [mfaCode, setMfaCode] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      if (mfaToken) {
        await verifyAdminMfa({ mfa_token: mfaToken, code: mfaCode })
        onNavigate('/admin')
        return
      }
      const result = await loginAdmin({ email, password })
      if (result?.mfa_required && result.mfa_token) {
        setMfaToken(result.mfa_token)
        return
      }
      onNavigate('/admin')
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Invalid administrator credentials.')
    }
  }

  return (
    <div className="min-h-screen bg-[#0E0E12] flex items-center justify-center p-4 relative overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-[#16161C] border border-[#2A2A35] rounded-2xl p-8 shadow-2xl relative z-10"
      >
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-[#E8A03A] flex items-center justify-center mx-auto mb-4">
            <Shield className="w-7 h-7 text-[#0E0E12]" />
          </div>
          <h1 className="font-serif text-3xl font-bold tracking-wide text-white uppercase">Admin Sign In</h1>
          <p className="text-xs font-mono text-[#8A8A9A] mt-1">PROTOKEYLABS ADMINISTRATION</p>
        </div>

        {error && (
          <div className="mb-6 p-3.5 rounded-xl bg-[#C94040]/15 border border-[#C94040]/30 text-[#C94040] text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!mfaToken ? (
            <>
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#8A8A9A] mb-1.5">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8A8A9A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-[#E8A03A] transition-colors"
                    placeholder="admin@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#8A8A9A] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8A8A9A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-[#E8A03A] transition-colors"
                    placeholder="Enter administrator password"
                  />
                </div>
              </div>
            </>
          ) : (
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#8A8A9A] mb-1.5">
                Authenticator or Recovery Code
              </label>
              <input
                type="text"
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                required
                autoComplete="one-time-code"
                autoFocus
                className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl px-4 py-3 text-sm font-mono tracking-widest text-white focus:outline-none focus:border-[#E8A03A] transition-colors"
                placeholder="123456"
              />
              <button
                type="button"
                onClick={() => {
                  setMfaToken(null)
                  setMfaCode('')
                  setError('')
                }}
                className="mt-2 text-xs font-mono text-[#8A8A9A] hover:text-white cursor-pointer"
              >
                ← Use another administrator account
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 py-3.5 rounded-xl bg-[#E8A03A] hover:bg-[#d49030] text-[#0E0E12] font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <span>
              {isLoading
                ? 'Authenticating...'
                : mfaToken
                  ? 'Verify Code & Sign In'
                  : 'Sign In'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </motion.div>
    </div>
  )
}
