import React from 'react'
import { LegalLayout } from '@/Layouts/LegalLayout'

export const TermsOfService: React.FC = () => {
  return (
    <LegalLayout
      title="TERMS OF SERVICE"
      sections={[
        { id: 'general', title: '1. General Agreement' },
        { id: 'products', title: '2. Hand-Painted Variations' },
        { id: 'orders', title: '3. Order Acceptance & Pricing' },
        { id: 'ip', title: '4. Fan Art & Tribute Attribution' },
      ]}
    >
      <section id="general" className="space-y-2">
        <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">1. General Agreement</h2>
        <p>
          By browsing or purchasing from ProtoKeyLabs, you agree to these Terms of Service. All content, website design, trademarks, and photos are protected by applicable copyright and intellectual property laws.
        </p>
      </section>

      <section id="products" className="space-y-2">
        <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">2. Hand-Painted Variations</h2>
        <p>
          Because every figure is sculpted and individually hand-painted with multi-layer acrylics, subtle paint stroke variations and gradient blends may exist between figures, giving each piece a truly unique artisan character.
        </p>
      </section>

      <section id="orders" className="space-y-2">
        <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">3. Order Acceptance & Pricing</h2>
        <p>
          Prices are displayed in USD (or local equivalent) and are subject to change without prior notice. ProtoKeyLabs reserves the right to decline or cancel any order in the event of pricing errors or insufficient inventory.
        </p>
      </section>

      <section id="ip" className="space-y-2">
        <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">4. Fan Art & Tribute Attribution</h2>
        <p>
          Our custom collector statues are artisan fan tributes celebrating iconic anime and gaming characters. All original character rights and trademarks remain with their respective copyright holders.
        </p>
      </section>
    </LegalLayout>
  );
};
