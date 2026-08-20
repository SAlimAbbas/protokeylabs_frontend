import React from 'react'
import { ShieldCheck, Lock } from 'lucide-react'
import { ToastProvider } from '@/Components/Toast'

export const CheckoutLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#0E0E12] text-[#F4F2EE] flex flex-col justify-between">
      <ToastProvider />

      {/* Minimal Header */}
      <header className="h-16 border-b border-[#2A2A34] bg-[#16161C]/80 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between">
        <a href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#0E0E12] border border-[#E8A03A] flex items-center justify-center">
            <svg className="w-4 h-4 text-[#E8A03A]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L2 7v10l10 5 10-5V7L12 2zm0 2.8L19.5 8 12 11.2 4.5 8 12 4.8zM4 9.8l7 3.1v7.3l-7-3.5V9.8zm16 6.9l-7 3.5v-7.3l7-3.1v6.9z" />
            </svg>
          </div>
          <span className="font-display text-xl tracking-wider text-[#F4F2EE]">
            PROTOKEYLABS
          </span>
        </a>

        <div className="flex items-center gap-2 text-xs text-[#8A8794] font-medium bg-[#12121A] px-3 py-1.5 rounded-full border border-[#2A2A34]">
          <Lock className="w-3.5 h-3.5 text-[#E8A03A]" />
          <span>256-Bit SSL Encrypted Checkout</span>
        </div>
      </header>

      {/* Main Flow */}
      <main className="flex-1 py-8 sm:py-12">{children}</main>

      {/* Minimal Footer */}
      <footer className="py-6 border-t border-[#2A2A34] bg-[#09090D] text-xs text-[#5C5A66] px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#4CAF7D]" />
          <span>Guaranteed Safe & Secure Checkout with Razorpay</span>
        </div>
        <p>© 2025 ProtoKeyLabs. All rights reserved.</p>
      </footer>
    </div>
  );
};
