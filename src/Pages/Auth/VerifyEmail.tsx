import React, { useState } from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { Button } from '@/components/Button'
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
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setErrorMsg(apiMsg || 'Please sign in to resend your email verification link.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <AppLayout user={activeUser}>
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-[#121212] border border-[#262626] rounded-[10px] p-8 text-center space-y-6">
          {verifiedParam === '1' ? (
            <>
              <div className="space-y-2">
                <h1 className="font-display text-4xl text-[#4CAF7D] uppercase tracking-wide">
                  Email verified
                </h1>
                <p className="text-base text-[#A09FA8] leading-relaxed">
                  {changedParam === '1'
                    ? 'Your new email address has been verified.'
                    : 'Your email address is verified.'}
                </p>
              </div>
              <a
                href="/account/orders"
                className="block w-full py-2.5 rounded-[6px] bg-[#E8A03A] text-[#0A0A0A] font-semibold text-base text-center hover:bg-[#C4821E]"
              >
                Go to account
              </a>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <h1 className="font-display text-4xl text-[#F4F2EE] uppercase tracking-wide">
                  {verifiedParam === '0' ? 'Verification failed' : 'Verify your email'}
                </h1>
                <p className="text-base text-[#A09FA8] leading-relaxed">
                  {verifiedParam === '0'
                    ? errorParam === 'email_taken'
                      ? 'That email address is already registered to another account.'
                      : 'This verification link is invalid or expired.'
                    : `We sent a verification link to ${displayEmail}.`}
                </p>
              </div>

              {isResent && (
                <div className="p-3 rounded-[6px] bg-[#181818] border border-[#4CAF7D] text-sm text-[#4CAF7D]">
                  Verification email sent.
                </div>
              )}

              {errorMsg && (
                <div className="p-3 rounded-[6px] bg-[#181818] border border-[#E5605A] text-sm text-[#E5605A]">
                  {errorMsg}
                </div>
              )}

              <div className="pt-2 space-y-3">
                <Button type="button" variant="primary" size="md" className="w-full" isLoading={isSending} onClick={handleResend}>
                  Resend verification link
                </Button>

                {activeUser ? (
                  <a href="/account/orders" className="block text-sm text-[#A09FA8] hover:text-[#E8A03A]">
                    Return to account
                  </a>
                ) : (
                  <a href="/login" className="block text-sm text-[#A09FA8] hover:text-[#E8A03A]">
                    Sign in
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
