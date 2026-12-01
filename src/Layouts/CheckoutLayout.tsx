import React from 'react'
import { ToastProvider } from '@/components/Toast'

export const CheckoutLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F4F2EE] flex flex-col justify-between">
      <ToastProvider />

      <header className="h-16 border-b border-[#262626] bg-[#121212] px-4 sm:px-8 flex items-center justify-between">
        <a href="/" className="font-display text-2xl tracking-wider text-[#F4F2EE]">
          PROTOKEYLABS
        </a>

        <span className="text-sm text-[#A09FA8] bg-[#181818] px-3 py-1 rounded-[6px] border border-[#262626]">
          Encrypted checkout
        </span>
      </header>

      <main className="flex-1 py-8 sm:py-12">{children}</main>

      <footer className="py-6 border-t border-[#262626] bg-[#0A0A0A] text-sm text-[#A09FA8] px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
        <span>Secured Razorpay and Cash on Delivery checkout</span>
        <span>ProtoKeyLabs Studio</span>
      </footer>
    </div>
  );
};
