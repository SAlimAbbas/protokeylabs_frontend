import React, { useState } from 'react'
import { Instagram, ShoppingCart, ArrowRight, ShieldCheck, Truck, Sparkles } from 'lucide-react'
import { Button } from '@/Components/Button'
import { useUIStore } from '@/stores/ui'

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const { addToast } = useUIStore();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setIsSubscribed(true);
    addToast({
      type: 'success',
      title: 'Joined the Collector Club',
      message: 'You will receive early drop alerts and limited edition news.',
    });
    setEmail('');
  };

  return (
    <footer className="bg-[#09090D] border-t border-[#2A2A34] text-[#8A8794] pt-16 pb-12">
      {/* Trust Badges Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 border-b border-[#2A2A34]/60">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="flex items-center gap-4 p-4 rounded-xl bg-[#12121A] border border-[#2A2A34]">
            <div className="w-12 h-12 rounded-xl bg-[#E8A03A]/10 border border-[#E8A03A]/30 flex items-center justify-center text-[#E8A03A] shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[#F4F2EE]">Hand-Painted Craft</h4>
              <p className="text-xs text-[#8A8794]">High precision resin & multi-layer acrylics</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-xl bg-[#12121A] border border-[#2A2A34]">
            <div className="w-12 h-12 rounded-xl bg-[#E8A03A]/10 border border-[#E8A03A]/30 flex items-center justify-center text-[#E8A03A] shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[#F4F2EE]">Tracked Global Shipping</h4>
              <p className="text-xs text-[#8A8794]">Free on orders over $75 worldwide</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-xl bg-[#12121A] border border-[#2A2A34]">
            <div className="w-12 h-12 rounded-xl bg-[#E8A03A]/10 border border-[#E8A03A]/30 flex items-center justify-center text-[#E8A03A] shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[#F4F2EE]">Secure Checkout</h4>
              <p className="text-xs text-[#8A8794]">Razorpay & 256-bit SSL encrypted</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main 3-Column Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Col 1: Brand Info (4 cols) */}
          <div className="md:col-span-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#16161C] border border-[#E8A03A] flex items-center justify-center shadow-[0_0_12px_rgba(232,160,58,0.3)]">
                  <svg className="w-5 h-5 text-[#E8A03A]" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L2 7v10l10 5 10-5V7L12 2zm0 2.8L19.5 8 12 11.2 4.5 8 12 4.8zM4 9.8l7 3.1v7.3l-7-3.5V9.8zm16 6.9l-7 3.5v-7.3l7-3.1v6.9z" />
                  </svg>
                </div>
                <span className="font-display text-2xl tracking-wider text-[#F4F2EE]">
                  PROTOKEYLABS
                </span>
              </div>
              <p className="text-sm text-[#8A8794] leading-relaxed max-w-sm">
                Hand-painted resin anime and gaming figures. Crafted in Kanpur, India. Shipped to collectors worldwide.
              </p>
              <p className="text-xs text-[#E8A03A] font-semibold uppercase tracking-widest">
                Hand-painted. Limited. Yours.
              </p>
            </div>

            {/* Social Links */}
            <div className="flex items-center space-x-3 pt-6">
              <a
                href="https://instagram.com/protokeylabs"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl bg-[#16161C] border border-[#2A2A34] hover:border-[#E8A03A] text-[#8A8794] hover:text-[#E8A03A] flex items-center justify-center transition-all cursor-pointer"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="https://etsy.com/shop/ProtoKeyLabs"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl bg-[#16161C] border border-[#2A2A34] hover:border-[#E8A03A] text-[#8A8794] hover:text-[#E8A03A] flex items-center justify-center transition-all cursor-pointer"
                aria-label="Etsy Shop"
              >
                <ShoppingCart className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Col 2: Navigation Links (4 cols) */}
          <div className="md:col-span-4 grid grid-cols-2 gap-6">
            <div>
              <h5 className="text-xs uppercase tracking-widest font-semibold text-[#F4F2EE] mb-4">
                Shop & Series
              </h5>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a href="/shop" className="hover:text-[#E8A03A] transition-colors">
                    All Figures
                  </a>
                </li>
                <li>
                  <a href="/shop?series=demon-slayer" className="hover:text-[#E8A03A] transition-colors">
                    Demon Slayer
                  </a>
                </li>
                <li>
                  <a href="/shop?series=valorant" className="hover:text-[#E8A03A] transition-colors">
                    Valorant
                  </a>
                </li>
                <li>
                  <a href="/shop?series=zenless-zone-zero" className="hover:text-[#E8A03A] transition-colors">
                    Zenless Zone Zero
                  </a>
                </li>
                <li>
                  <a href="/custom-order" className="hover:text-[#E8A03A] transition-colors text-[#E8A03A]">
                    Custom Commissions ✦
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h5 className="text-xs uppercase tracking-widest font-semibold text-[#F4F2EE] mb-4">
                Support & Info
              </h5>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a href="/about" className="hover:text-[#E8A03A] transition-colors">
                    Our Story & Process
                  </a>
                </li>
                <li>
                  <a href="/contact" className="hover:text-[#E8A03A] transition-colors">
                    Contact & FAQ
                  </a>
                </li>
                <li>
                  <a href="/shipping-policy" className="hover:text-[#E8A03A] transition-colors">
                    Shipping Policy
                  </a>
                </li>
                <li>
                  <a href="/refund-policy" className="hover:text-[#E8A03A] transition-colors">
                    Returns & Refunds
                  </a>
                </li>
                <li>
                  <a href="/privacy-policy" className="hover:text-[#E8A03A] transition-colors">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="/terms" className="hover:text-[#E8A03A] transition-colors">
                    Terms of Service
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Col 3: Collector Newsletter (4 cols) */}
          <div className="md:col-span-4 space-y-4">
            <h5 className="text-xs uppercase tracking-widest font-semibold text-[#F4F2EE]">
              Join Collector Dispatch
            </h5>
            <p className="text-xs text-[#8A8794] leading-relaxed">
              Get notified first when new figures drop. Limited batch alerts, commission openings, and subscriber-only discount codes.
            </p>

            <form onSubmit={handleSubscribe} className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="flex-1 bg-[#12121A] text-[#F4F2EE] placeholder-[#5C5A66] text-sm rounded-xl border border-[#2A2A34] focus:border-[#E8A03A] px-4 py-3 outline-none transition-all"
                />
                <Button type="submit" variant="primary" size="md">
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
              {isSubscribed && (
                <p className="text-xs text-[#4CAF7D] font-medium">
                  ✓ You're on the priority drop list!
                </p>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-[#2A2A34]/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5C5A66]">
        <p>© 2025 ProtoKeyLabs · Era Sky Technologies · All rights reserved.</p>
        <div className="flex items-center space-x-4">
          <a href="/privacy-policy" className="hover:text-[#8A8794] transition-colors">
            Privacy
          </a>
          <span>·</span>
          <a href="/terms" className="hover:text-[#8A8794] transition-colors">
            Terms
          </a>
          <span>·</span>
          <a href="/shipping-policy" className="hover:text-[#8A8794] transition-colors">
            Shipping
          </a>
        </div>
      </div>
    </footer>
  );
};
