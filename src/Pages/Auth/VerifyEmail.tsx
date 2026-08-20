import React, { useState } from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { Button } from '@/Components/Button'
import { Mail, CheckCircle2 } from 'lucide-react'

export const VerifyEmail: React.FC<{ email?: string }> = ({
  email = 'collector@example.com',
}) => {
  const [isResent, setIsResent] = useState(false);

  const handleResend = () => {
    setIsResent(true);
    setTimeout(() => setIsResent(false), 4000);
  };

  return (
    <AppLayout>
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-[#16161C] border border-[#2A2A34] rounded-3xl p-8 sm:p-10 shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-[#E8A03A]/15 border border-[#E8A03A]/30 flex items-center justify-center mx-auto text-[#E8A03A]">
            <Mail className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-4xl text-[#F4F2EE] uppercase tracking-wider">
              CHECK YOUR INBOX
            </h1>
            <p className="text-xs text-[#8A8794] leading-relaxed">
              We sent a verification link to <span className="text-[#E8A03A] font-semibold">{email}</span>. Click the link to verify your collector account.
            </p>
          </div>

          {isResent && (
            <div className="p-3 rounded-xl bg-[#4CAF7D]/15 border border-[#4CAF7D]/30 text-xs text-[#4CAF7D] flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Verification email resent!
            </div>
          )}

          <div className="pt-2 space-y-3">
            <Button
              type="button"
              variant="primary"
              size="md"
              className="w-full"
              onClick={handleResend}
            >
              Resend Verification Link
            </Button>

            <a
              href="/logout"
              className="block text-xs text-[#8A8794] hover:text-[#FF7A7A] transition-colors"
            >
              Sign Out
            </a>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
