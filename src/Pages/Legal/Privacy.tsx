import React from 'react'
import { LegalLayout } from '@/Layouts/LegalLayout'

export const PrivacyPolicy: React.FC = () => {
  return (
    <LegalLayout
      title="PRIVACY POLICY"
      sections={[
        { id: 'collection', title: '1. Information We Collect' },
        { id: 'usage', title: '2. How We Use Data' },
        { id: 'payments', title: '3. Payment Information Security' },
        { id: 'cookies', title: '4. Local Storage & Cookies' },
        { id: 'rights', title: '5. Your Rights & Data Requests' },
      ]}
    >
      <section id="collection" className="space-y-2">
        <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">1. Information We Collect</h2>
        <p>
          ProtoKeyLabs collects details you provide when placing an order, creating a collector account, submitting custom commission references, or subscribing to our drops newsletter. This includes your name, email address, phone number, and shipping destination.
        </p>
      </section>

      <section id="usage" className="space-y-2">
        <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">2. How We Use Data</h2>
        <p>
          We use your data solely to fulfill orders, generate shipping labels with international carriers, send order milestone tracking notifications, and respond to custom figure inquiries. We do not sell or trade your data with third parties.
        </p>
      </section>

      <section id="payments" className="space-y-2">
        <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">3. Payment Information Security</h2>
        <p>
          All credit card, UPI, and international payment transactions are processed through Razorpay's PCI-DSS compliant infrastructure. ProtoKeyLabs never stores or processes raw credit card numbers on our servers.
        </p>
      </section>

      <section id="cookies" className="space-y-2">
        <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">4. Local Storage & Cookies</h2>
        <p>
          We use browser local storage exclusively for essential user experience features — namely preserving your active shopping cart shelf and saved figure wishlists across sessions.
        </p>
      </section>

      <section id="rights" className="space-y-2">
        <h2 className="font-display text-2xl text-[#F4F2EE] uppercase">5. Your Rights & Data Requests</h2>
        <p>
          You may request an export of your personal order history or request account deletion at any time by emailing us at <a href="mailto:orders@protokeylab.com" className="text-[#E8A03A]">orders@protokeylab.com</a>.
        </p>
      </section>
    </LegalLayout>
  );
};
