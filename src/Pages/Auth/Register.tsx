import React, { useState } from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { Button } from '@/Components/Button'
import { Input } from '@/Components/Input'
import { GoogleLoginButton } from '@/Components/GoogleLoginButton'
import { User, Mail, Lock, Phone, ArrowRight } from 'lucide-react'
import { useAuthStore } from '@/stores/auth'

export const Register: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const { registerCustomer } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      setError('Please agree to the Terms of Service & Privacy Policy.');
      return;
    }
    if (password !== passwordConfirmation) {
      setError('Passwords do not match.');
      return;
    }

    if (phone.trim() && !/^[\d\s+\-()]{7,20}$/.test(phone.trim())) {
      setError('Please enter a valid phone number with digits only (e.g. +91 98765 43210). Letters are not allowed.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await registerCustomer({
        name,
        email,
        phone: phone.trim() || undefined,
        password,
        password_confirmation: passwordConfirmation,
      });
      const urlParams = new URLSearchParams(window.location.search);
      const redirectUrl = urlParams.get('redirect') || '/account/orders';
      window.location.href = redirectUrl;
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          'Registration failed. Please verify your details.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const getPasswordStrength = () => {
    if (!password) return 0;
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
  };

  const strength = getPasswordStrength();

  return (
    <AppLayout currentPath="/register">
      <div className="min-h-[85vh] flex items-center justify-center px-4 py-16 bg-[#0A0A0A]">
        <div className="w-full max-w-md bg-[#16161C] border border-[#2A2A34] rounded-3xl p-8 sm:p-10 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <h1 className="font-display text-4xl text-[#F4F2EE] uppercase tracking-wider">
              BECOME A COLLECTOR
            </h1>
            <p className="text-xs text-[#8A8794]">
              Create an account to track shipments and save custom wishlists.
            </p>
          </div>

          {error && (
            <div className="p-3.5 bg-[#C94040]/15 border border-[#C94040]/30 rounded-xl text-xs text-[#FF7A7A]">
              {error}
            </div>
          )}

          {/* Continue with Google */}
          <GoogleLoginButton label="Sign up with Google" onError={(err) => setError(err)} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma"
              leftIcon={<User className="w-4 h-4" />}
            />

            <Input
              label="Email Address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="collector@example.com"
              leftIcon={<Mail className="w-4 h-4" />}
            />

            <Input
              label="Phone (Optional, for SMS updates)"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/[^0-9+\-\s()]/g, ''))}
              placeholder="+91 98765 43210"
              leftIcon={<Phone className="w-4 h-4" />}
            />

            <div className="space-y-1.5">
              <Input
                label="Password (min 8 chars)"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                leftIcon={<Lock className="w-4 h-4" />}
              />

              {/* Password Strength Meter */}
              {password && (
                <div className="space-y-1 pt-1">
                  <div className="grid grid-cols-4 gap-1.5 h-1">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`h-full rounded-full transition-all ${
                          strength >= level
                            ? strength <= 2
                              ? 'bg-[#C94040]'
                              : strength === 3
                              ? 'bg-[#E8A03A]'
                              : 'bg-[#4CAF7D]'
                            : 'bg-[#2A2A34]'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] text-[#8A8794] block">
                    {strength <= 2 ? 'Weak password' : strength === 3 ? 'Good password' : 'Strong password'}
                  </span>
                </div>
              )}
            </div>

            <Input
              label="Confirm Password"
              type="password"
              required
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              placeholder="••••••••"
              leftIcon={<Lock className="w-4 h-4" />}
            />

            {/* Terms checkbox */}
            <label className="flex items-start gap-2.5 text-xs text-[#8A8794] cursor-pointer pt-2">
              <input
                type="checkbox"
                required
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded border-[#2A2A34] bg-[#12121A] text-[#E8A03A] accent-[#E8A03A] shrink-0"
              />
              <span>
                I agree to the{' '}
                <a href="/terms" className="text-[#E8A03A] hover:underline">
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="/privacy-policy" className="text-[#E8A03A] hover:underline">
                  Privacy Policy
                </a>
                .
              </span>
            </label>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full text-sm py-3.5 mt-2 shadow-[0_0_20px_rgba(232,160,58,0.3)]"
              isLoading={isLoading}
            >
              Create Account <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <div className="text-center pt-2 border-t border-[#2A2A34]/50">
            <p className="text-xs text-[#8A8794]">
              Already have an account?{' '}
              <a
                href={
                  window.location.search
                    ? `/login${window.location.search}`
                    : '/login'
                }
                className="text-[#E8A03A] font-semibold hover:underline"
              >
                Sign In
              </a>
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
