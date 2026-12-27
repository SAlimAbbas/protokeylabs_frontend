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
          All figures are hand-crafted and packaged at our studio in Kanpur, Uttar Pradesh, India. Made-to-order and studio figures follow an estimated 4–8 week preparation and delivery window. Custom commissions follow their agreed production timeline.
        </p>
      </section>

      <section id="rates" className="space-y-2">
        <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">2. Shipping Rates & Thresholds</h2>
        <p>
          • <strong>Zone-Based Shipping</strong>: Shipping rates, free-shipping thresholds, express availability, and Cash on Delivery eligibility depend on your destination shipping zone and are calculated dynamically in your bag and at checkout once your shipping country is selected.
          <br />
          • <strong>Standard Air Shipping</strong>: Available for all supported shipping zones, with estimated transit windows shown before you place your order.
          <br />
          • <strong>Express Priority Courier</strong>: Shown automatically at checkout when supported for your destination country.
        </p>
      </section>

      <section id="international" className="space-y-2">
        <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">3. International Delivery Timeframes</h2>
        <p>
          International air shipments typically arrive within 1–3 weeks after dispatch depending on customs processing in your destination country. Estimated delivery windows are displayed in weeks at checkout, and you will receive an email with your carrier tracking number once dispatched.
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
