import React from 'react'
import { LegalLayout } from '@/Layouts/LegalLayout'

export const RefundPolicy: React.FC = () => {
  return (
    <LegalLayout
      title="REFUND & RETURN POLICY"
      sections={[
        { id: 'transit-damage', title: '1. Transit Damage Guarantee' },
        { id: 'custom-orders', title: '2. Custom Commission Policy' },
        { id: 'cancellations', title: '3. Order Cancellations' },
        { id: 'refund-process', title: '4. Refund Processing Window' },
      ]}
    >
      <section id="transit-damage" className="space-y-2">
        <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">1. Transit Damage Guarantee</h2>
        <p>
          Every collectible figure is packed in high-density custom foam. In the rare event a figure is damaged in transit, contact us at <a href="mailto:orders@protokeylab.com" className="text-[#E8A03A]">orders@protokeylab.com</a> within 48 hours of delivery with photos of the damaged box and piece. We will ship an immediate replacement or issue a 100% full refund.
        </p>
      </section>

      <section id="custom-orders" className="space-y-2">
        <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">2. Custom Commission Policy</h2>
        <p>
          Custom 3D commission figures are uniquely sculpted to your specific requirements. Deposits cover digital sculpt time and cannot be refunded once 3D sculpting has commenced following your approval.
        </p>
      </section>

      <section id="cancellations" className="space-y-2">
        <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">3. Order Cancellations</h2>
        <p>
          Standard catalog orders can be cancelled directly through your account dashboard prior to package dispatch. Once marked shipped with a tracking number, orders cannot be cancelled.
        </p>
      </section>

      <section id="refund-process" className="space-y-2">
        <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">4. Refund Processing Window</h2>
        <p>
          Approved refunds are submitted immediately through Razorpay and typically reflect in your original bank account or card within 5–7 business days.
        </p>
      </section>
    </LegalLayout>
  );
};
