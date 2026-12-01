import React, { useState } from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { Button } from '@/Components/Button'
import { Mail, CheckCircle2, AlertCircle } from 'lucide-react'
import { customerApi } from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import { User } from '@/types'

export const VerifyEmail: React.FC<{ email?: string; user?: User | null }> = ({
  email,
  user: propUser,
}) => {
  const { user: storeUser, fetchCustomer } = useAuthStore();
  const activeUser = propUser ?? storeUser;
  const displayEmail = email || activeUser?.email || 'your account email';

  const params = new URLSearchParams(window.location.search);
  const verifiedParam = params.get('verified');
  const changedParam = params.get('changed');
  const errorParam = params.get('error');

  const [isSending, setIsSending] = useState(false);
  const [isResent, setIsResent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  React.useEffect(() => {
    if (verifiedParam === '1') {
      fetchCustomer().catch(() => {});
    }
  }, [verifiedParam, fetchCustomer]);

  const handleResend = async () => {
    setErrorMsg('');
    setIsSending(true);
    try {
      await customerApi.resendVerificationEmail();
      setIsResent(true);
      setTimeout(() => setIsResent(false), 5000);
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message ||
          'Please sign in to resend your email verification link.'
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <AppLayout user={activeUser}>
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-[#16161C] border border-[#2A2A34] rounded-3xl p-8 sm:p-10 shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-[#E8A03A]/15 border border-[#E8A03A]/30 flex items-center justify-center mx-auto text-[#E8A03A]">
            {verifiedParam === '1' ? (
              <CheckCircle2 className="w-8 h-8 text-[#4CAF7D]" />
            ) : verifiedParam === '0' ? (
              <AlertCircle className="w-8 h-8 text-[#FF7A7A]" />
            ) : (
              <Mail className="w-8 h-8" />
            )}
          </div>

          {verifiedParam === '1' ? (
            <>
              <div className="space-y-2">
                <h1 className="font-display text-4xl text-[#F4F2EE] uppercase tracking-wider">
                  EMAIL VERIFIED
                </h1>
                <p className="text-xs text-[#8A8794] leading-relaxed">
                  {changedParam === '1'
                    ? 'Your new email address has been verified and updated.'
                    : 'Your collector email address is now verified. You can review figures and manage orders.'}
                </p>
              </div>
              <div className="pt-2 space-y-3">
                <a
                  href="/account/orders"
                  className="block w-full py-3 rounded-xl bg-[#E8A03A] text-[#0E0E12] font-semibold text-sm text-center hover:bg-[#d49030] transition-colors"
                >
                  Go to My Account
                </a>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <h1 className="font-display text-4xl text-[#F4F2EE] uppercase tracking-wider">
                  {verifiedParam === '0' ? 'VERIFICATION FAILED' : 'CHECK YOUR INBOX'}
                </h1>
                <p className="text-xs text-[#8A8794] leading-relaxed">
                  {verifiedParam === '0' ? (
                    errorParam === 'email_taken'
                      ? 'That email address is already registered to another account.'
                      : 'This verification link is invalid or expired. Request a fresh link below.'
                  ) : (
                    <>
                      We sent a verification link to{' '}
                      <span className="text-[#E8A03A] font-semibold">{displayEmail}</span>. Click the link to verify your collector account.
                    </>
                  )}
                </p>
              </div>

              {isResent && (
                <div className="p-3 rounded-xl bg-[#4CAF7D]/15 border border-[#4CAF7D]/30 text-xs text-[#4CAF7D] flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Verification email resent!
                </div>
              )}

              {errorMsg && (
                <div className="p-3 rounded-xl bg-[#C94040]/15 border border-[#C94040]/30 text-xs text-[#FF7A7A]">
                  {errorMsg}
                </div>
              )}

              <div className="pt-2 space-y-3">
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  className="w-full"
                  isLoading={isSending}
                  onClick={handleResend}
                >
                  {isSending ? 'Sending...' : 'Resend Verification Link'}
                </Button>

                {activeUser ? (
                  <a
                    href="/account/orders"
                    className="block text-xs text-[#8A8794] hover:text-[#E8A03A] transition-colors"
                  >
                    Return to Account
                  </a>
                ) : (
                  <a
                    href="/login"
                    className="block text-xs text-[#8A8794] hover:text-[#E8A03A] transition-colors"
                  >
                    Sign In
                  </a>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </AppLayout>
  );
};
