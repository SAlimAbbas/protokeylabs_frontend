import React, { useState } from "react";
import { Button } from "@/components/Button";
import { useUIStore } from "@/stores/ui";
import { useCurrencyStore } from "@/stores/currency";

export const Footer: React.FC = () => {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const { addToast } = useUIStore();
  const { currency, supportedCurrencies, setCurrency } = useCurrencyStore();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;
    setIsSubscribed(true);
    addToast({
      type: "success",
      title: "Subscribed",
      message: "You are added to release updates.",
    });
    setEmail("");
  };

  return (
    <footer className="bg-[#0A0A0A] border-t border-[#262626] text-[#A09FA8] pt-14 pb-10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-10 border-b border-[#262626]">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-5 rounded-[10px] bg-[#121212] border border-[#262626]">
            <h4 className="text-base font-semibold text-[#F4F2EE]">
              Hand-painted resin
            </h4>
            <p className="text-sm text-[#A09FA8] mt-1">
              8K UV resin printing and multi-layer acrylic finishes.
            </p>
          </div>

          <div className="p-5 rounded-[10px] bg-[#121212] border border-[#262626]">
            <h4 className="text-base font-semibold text-[#F4F2EE]">
              Tracked shipping
            </h4>
            <p className="text-sm text-[#A09FA8] mt-1">
              Protective foam packaging shipped from Kanpur, India.
            </p>
          </div>

          <div className="p-5 rounded-[10px] bg-[#121212] border border-[#262626]">
            <h4 className="text-base font-semibold text-[#F4F2EE]">
              Verified checkout
            </h4>
            <p className="text-sm text-[#A09FA8] mt-1">
              Encrypted Razorpay payments and cash on delivery options.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4 space-y-4">
            <a
              href="/"
              className="font-display text-2xl tracking-wider text-[#F4F2EE] inline-block"
            >
              PROTOKEYLABS
            </a>
            <p className="text-base text-[#A09FA8] leading-relaxed max-w-sm">
              Hand-painted 16K resin anime and gaming figures.
            </p>
            <div className="flex items-center gap-4 text-sm">
              <a
                href="https://instagram.com/protokeylabs"
                target="_blank"
                rel="noreferrer"
                className="text-[#A09FA8] hover:text-[#E8A03A]"
              >
                Instagram
              </a>
              <a
                href="https://www.youtube.com/@ProtokeyLabs"
                target="_blank"
                rel="noreferrer"
                className="text-[#A09FA8] hover:text-[#E8A03A]"
              >
                Youtube
              </a>
            </div>
          </div>

          <div className="md:col-span-4 grid grid-cols-2 gap-6">
            <div>
              <h5 className="text-sm font-semibold text-[#F4F2EE] mb-4">
                Catalog
              </h5>
              <ul className="space-y-2.5 text-base">
                <li>
                  <a href="/shop" className="hover:text-[#E8A03A]">
                    All figures
                  </a>
                </li>
                <li>
                  <a
                    href="/shop?series=demon-slayer"
                    className="hover:text-[#E8A03A]"
                  >
                    Demon Slayer
                  </a>
                </li>
                <li>
                  <a
                    href="/shop?series=valorant"
                    className="hover:text-[#E8A03A]"
                  >
                    Valorant
                  </a>
                </li>
                <li>
                  <a
                    href="/shop?series=zenless-zone-zero"
                    className="hover:text-[#E8A03A]"
                  >
                    Zenless Zone Zero
                  </a>
                </li>
                <li>
                  <a
                    href="/custom-order"
                    className="text-[#E8A03A] hover:underline"
                  >
                    Custom commission
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h5 className="text-sm font-semibold text-[#F4F2EE] mb-4">
                Information
              </h5>
              <ul className="space-y-2.5 text-base">
                <li>
                  <a href="/about" className="hover:text-[#E8A03A]">
                    About us
                  </a>
                </li>
                <li>
                  <a href="/contact" className="hover:text-[#E8A03A]">
                    Contact
                  </a>
                </li>
                <li>
                  <a href="/shipping-policy" className="hover:text-[#E8A03A]">
                    Shipping policy
                  </a>
                </li>
                <li>
                  <a href="/refund-policy" className="hover:text-[#E8A03A]">
                    Refund policy
                  </a>
                </li>
                <li>
                  <a href="/privacy-policy" className="hover:text-[#E8A03A]">
                    Privacy policy
                  </a>
                </li>
                <li>
                  <a href="/terms" className="hover:text-[#E8A03A]">
                    Terms of service
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h5 className="text-sm font-semibold text-[#F4F2EE]">
              Release updates
            </h5>
            <p className="text-base text-[#A09FA8]">
              Receive restock alerts and commission slot announcements.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="flex-1 bg-[#121212] text-[#F4F2EE] placeholder-[#A09FA8] text-base rounded-[6px] border border-[#262626] focus:border-[#E8A03A] px-3.5 py-2 outline-none"
              />
              <Button type="submit" variant="primary" size="md">
                Join
              </Button>
            </form>
            {isSubscribed && (
              <p className="text-sm text-[#4CAF7D]">
                Subscribed to studio updates.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 border-t border-[#262626] flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#A09FA8]">
        <p>ProtoKeyLabs Studio. All rights reserved.</p>
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs text-[#A09FA8]">
            <span>Currency</span>
            <select
              aria-label="Display currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="bg-[#121212] text-[#F4F2EE] font-mono text-xs rounded-[6px] border border-[#262626] focus:border-[#E8A03A] px-2.5 py-1.5 outline-none cursor-pointer"
            >
              {supportedCurrencies.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </label>
          <a href="/privacy-policy" className="hover:text-[#F4F2EE]">
            Privacy
          </a>
          <a href="/terms" className="hover:text-[#F4F2EE]">
            Terms
          </a>
          <a href="/shipping-policy" className="hover:text-[#F4F2EE]">
            Shipping
          </a>
        </div>
      </div>
    </footer>
  );
};
