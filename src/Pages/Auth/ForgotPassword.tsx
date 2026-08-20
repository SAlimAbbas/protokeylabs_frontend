import React, { useState } from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { Button } from '@/Components/Button'
import { Input } from '@/Components/Input'
import { Mail, CheckCircle2, ArrowLeft } from 'lucide-react'

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSent, setIsSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setIsSent(true);
    }, 800);
  };

  return (
    <AppLayout>
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-[#16161C] border border-[#2A2A34] rounded-3xl p-8 sm:p-10 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <h1 className="font-display text-3xl text-[#F4F2EE] uppercase tracking-wider">
              RESET PASSWORD
            </h1>
            <p className="text-xs text-[#8A8794]">
              Enter your registered email and we'll send password recovery instructions.
            </p>
          </div>

          {isSent ? (
            <div className="text-center space-y-4 py-4">
              <div className="w-14 h-14 rounded-full bg-[#4CAF7D]/15 border border-[#4CAF7D]/30 flex items-center justify-center mx-auto text-[#4CAF7D]">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <p className="text-xs text-[#F4F2EE] leading-relaxed">
                Check your inbox! We sent a password reset link to{' '}
                <span className="font-semibold text-[#E8A03A]">{email}</span>.
              </p>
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
