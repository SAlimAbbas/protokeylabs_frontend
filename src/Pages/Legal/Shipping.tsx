import React from 'react'
import { LegalLayout } from '@/Layouts/LegalLayout'

export const ShippingPolicy: React.FC = () => {
  return (
    <LegalLayout
      title="SHIPPING POLICY"
      sections={[
        { id: 'origin', title: '1. Dispatch Origin & Preparation' },
        { id: 'rates', title: '2. Shipping Rates & Thresholds' },
        { id: 'international', title: '3. International Delivery Timeframes' },
        { id: 'customs', title: '4. Customs & Import Duties' },
      ]}
    >
      <section id="origin" className="space-y-2">
        <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">1. Dispatch Origin & Preparation</h2>
        <p>
          All figures are hand-crafted and packaged at our studio in Kanpur, Uttar Pradesh, India. In-stock figures are dispatched within 2–3 business days. Custom orders follow their individual 4–6 week production timeline.
        </p>
      </section>

      <section id="rates" className="space-y-2">
        <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">2. Shipping Rates & Thresholds</h2>
        <p>
          • <strong>Free Worldwide Shipping</strong>: Automatically applies to any order with a subtotal of $75 or greater.
          <br />
          • <strong>Standard Air Shipping</strong>: Flat rate $9.99 for orders under $75.
          <br />
          • <strong>Express Priority Courier</strong>: Flat rate $24.99 with expedited 3–7 day transit.
        </p>
      </section>

      <section id="international" className="space-y-2">
        <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">3. International Delivery Timeframes</h2>
        <p>
          Standard international air shipments typically arrive within 7–21 business days depending on customs processing in your destination country. You will receive an email with your carrier tracking number once dispatched.
        </p>
      </section>

      <section id="customs" className="space-y-2">
        <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">4. Customs & Import Duties</h2>
        <p>
          International orders are declared accurately with figure product descriptions. Any destination import duties or local VAT charged by your country's customs authority are the responsibility of the recipient.
        </p>
      </section>
    </LegalLayout>
  );
};
