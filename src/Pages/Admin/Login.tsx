import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Shield, Lock, Mail, ArrowRight, Sparkles, AlertCircle } from 'lucide-react'
import { useAuthStore } from '@/stores/auth'

interface AdminLoginProps {
  onNavigate: (path: string) => void
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onNavigate }) => {
  const { loginAdmin, isLoading } = useAuthStore()
  const [email, setEmail] = useState('admin@protokeylab.com')
  const [password, setPassword] = useState('password123')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      await loginAdmin({ email, password })
      onNavigate('/admin')
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Invalid administrator credentials.')
    }
  }

  const fillQuickAdmin = () => {
    setEmail('admin@protokeylab.com')
    setPassword('password123')
  }

  return (
    <div className="min-h-screen bg-[#0E0E12] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#E8A03A]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#C94040]/10 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-[#16161C] border border-[#2A2A35] rounded-2xl p-8 shadow-2xl relative z-10"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#E8A03A] to-[#C94040] flex items-center justify-center mx-auto mb-4 shadow-xl shadow-[#E8A03A]/20">
            <Shield className="w-7 h-7 text-[#0E0E12]" />
          </div>
          <h1 className="font-serif text-3xl font-bold tracking-wide text-white uppercase">Studio Control</h1>
          <p className="text-xs font-mono text-[#8A8A9A] mt-1">PROTOKEYLABS ARTISAN MANAGEMENT</p>
        </div>

        {error && (
          <div className="mb-6 p-3.5 rounded-xl bg-[#C94040]/15 border border-[#C94040]/30 text-[#C94040] text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
                className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-[#E8A03A] transition-colors"
                placeholder="admin@protokeylab.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#8A8A9A] mb-1.5">
              Master Key / Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8A8A9A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-[#1E1E26] border border-[#2A2A35] rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-[#E8A03A] transition-colors"
                placeholder="••••••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 py-3.5 rounded-xl bg-gradient-to-r from-[#E8A03A] to-[#E8A03A]/90 hover:from-[#d49030] hover:to-[#E8A03A] text-[#0E0E12] font-semibold text-sm transition-all shadow-lg shadow-[#E8A03A]/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <span>{isLoading ? 'Authenticating...' : 'Enter Studio Control'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick fill helper for review/demo */}
        <div className="mt-6 pt-6 border-t border-[#2A2A35]/60 text-center">
          <button
            type="button"
            onClick={fillQuickAdmin}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E8A03A]/10 border border-[#E8A03A]/30 text-[#E8A03A] text-xs font-mono hover:bg-[#E8A03A]/20 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Pre-fill Seeded Admin Account</span>
          </button>
          <div className="text-[11px] font-mono text-[#8A8A9A] mt-2">
            admin@protokeylab.com • password123
          </div>
        </div>
      </motion.div>
    </div>
  )
}
