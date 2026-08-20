import React, { useState } from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { Button } from '@/Components/Button'
import { Input } from '@/Components/Input'
import { Eye, EyeOff, Lock, Mail, ArrowRight } from 'lucide-react'

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    setTimeout(() => {
      setIsLoading(false);
      // Simulate successful login
      window.location.href = '/account/orders';
    }, 800);
  };

  return (
    <AppLayout currentPath="/login">
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-[#16161C] border border-[#2A2A34] rounded-3xl p-8 sm:p-10 shadow-2xl space-y-6">
          {/* Logo & Header */}
          <div className="text-center space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#0E0E12] border border-[#E8A03A] flex items-center justify-center mx-auto shadow-[0_0_15px_rgba(232,160,58,0.3)]">
              <svg className="w-6 h-6 text-[#E8A03A]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L2 7v10l10 5 10-5V7L12 2zm0 2.8L19.5 8 12 11.2 4.5 8 12 4.8zM4 9.8l7 3.1v7.3l-7-3.5V9.8zm16 6.9l-7 3.5v-7.3l7-3.1v6.9z" />
              </svg>
            </div>
            <h1 className="font-display text-4xl text-[#F4F2EE] uppercase tracking-wider">
              WELCOME BACK
            </h1>
            <p className="text-xs text-[#8A8794]">
              Sign in to manage orders, saved wishlists, and commissions.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-[#C94040]/15 border border-[#C94040]/30 rounded-xl text-xs text-[#FF7A7A]">
              {error}
            </div>
          )}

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

            <div className="space-y-1">
              <Input
                label="Password"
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
              <div className="flex justify-end">
                <a
                  href="/forgot-password"
                  className="text-[11px] text-[#8A8794] hover:text-[#E8A03A] transition-colors"
                >
                  Forgot Password?
                </a>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full text-sm py-3.5 mt-2"
              isLoading={isLoading}
            >
              Sign In <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          {/* Social Divider */}
          <div className="relative flex items-center justify-center">
            <div className="border-t border-[#2A2A34] w-full" />
            <span className="bg-[#16161C] px-3 text-[11px] uppercase tracking-wider font-semibold text-[#8A8794] absolute">
              or
            </span>
          </div>

          {/* Google Button */}
          <button
            type="button"
            onClick={() => (window.location.href = '/auth/google')}
            className="w-full flex items-center justify-center gap-3 py-3 rounded-xl bg-[#12121A] border border-[#2A2A34] hover:border-[#E8A03A] text-xs font-semibold text-[#F4F2EE] transition-all cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            Continue with Google
          </button>

          {/* Bottom Register Link */}
          <div className="text-center pt-2">
            <p className="text-xs text-[#8A8794]">
              New to ProtoKeyLabs?{' '}
              <a href="/register" className="text-[#E8A03A] font-semibold hover:underline">
                Create an account
              </a>
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
