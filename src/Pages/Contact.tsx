import React, { useState } from 'react'
import * as Accordion from '@radix-ui/react-accordion'
import { AppLayout } from '@/Layouts/AppLayout'
import { Button } from '@/Components/Button'
import { Input, Textarea, Select } from '@/Components/Input'
import { useUIStore } from '@/stores/ui'
import { storefrontApi } from '@/services/api'
import { Mail, Instagram, ShoppingCart, Clock, ChevronDown, CheckCircle2, Send } from 'lucide-react'

export const Contact: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Order Issue');
  const [message, setMessage] = useState('');
  const [honey, setHoney] = useState('');
  const [isSent, setIsSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { addToast } = useUIStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honey) return;
    if (!name.trim() || !email.trim() || message.trim().length < 10) {
      addToast({
        type: 'error',
        title: 'Incomplete Message',
        message: 'Please provide your name, email, and at least 10 characters in your message.',
      });
      return;
    }

    setIsLoading(true);
    try {
      const res = await storefrontApi.submitContact({
        name: name.trim(),
        email: email.trim(),
        subject,
        message: message.trim(),
        _honey: honey,
      });
      setIsSent(true);
      addToast({
        type: 'success',
        title: 'Message Sent',
        message: res.message || 'We will review your inquiry and reply within 24 hours.',
      });
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      addToast({
        type: 'error',
        title: 'Submission Failed',
        message: apiMsg || 'Unable to send message right now. Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const faqs = [
    {
      q: 'Do you ship figures internationally?',
      a: 'Yes! We ship to over 50 countries including the United States, Canada, United Kingdom, European Union, Australia, and Japan with end-to-end air tracking.',
    },
    {
      q: 'How long do custom commission figures take?',
      a: 'Custom commissions typically take 4–6 weeks from quote approval. This includes 3D sculpting, print curing, multi-layer acrylic hand painting, and quality inspection.',
    },
    {
      q: 'What material are the statues made of?',
      a: 'Our figures are printed using high-tenacity 8K UV resins that preserve micro facial contours, finished with professional-grade acrylic lacquers and UV protective topcoats.',
    },
    {
      q: 'What is your return & refund policy?',
      a: 'If your figure arrives damaged during transit despite our heavy protective foam packaging, notify us with unboxing photos within 48 hours for an immediate replacement or full refund.',
    },
  ];

  return (
    <AppLayout currentPath="/contact">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 space-y-16">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="label-upper text-[#E8A03A]">COMMUNICATION</span>
          <h1 className="font-display text-5xl sm:text-6xl text-[#F4F2EE] uppercase tracking-wide">
            GET IN TOUCH
          </h1>
          <p className="text-xs sm:text-sm text-[#8A8794]">
            Have a question about an existing order, shipping timeframe, or custom figure commission?
          </p>
        </div>

        {/* 2-Column Form & Contact Info */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Form (7 cols) */}
          <div className="lg:col-span-7 bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sm:p-10 space-y-6">
            <h3 className="label-upper text-[#E8A03A]">SEND A MESSAGE</h3>

            {isSent ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#4CAF7D]/15 border border-[#4CAF7D]/30 flex items-center justify-center mx-auto text-[#4CAF7D]">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h4 className="font-display text-3xl text-[#F4F2EE] uppercase">MESSAGE SENT!</h4>
                <p className="text-xs text-[#8A8794] max-w-sm mx-auto">
                  Thank you for reaching out. An artisan will review your note and reply within 24 hours.
                </p>
                <Button variant="ghost" size="sm" onClick={() => setIsSent(false)}>
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Honeypot hidden input */}
                <input
                  type="text"
                  name="_honey"
                  value={honey}
                  onChange={(e) => setHoney(e.target.value)}
                  style={{ display: 'none' }}
                  tabIndex={-1}
                  autoComplete="off"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Your Name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Collector"
                  />

                  <Input
                    label="Email Address"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jane@example.com"
                  />
                </div>

                <Select
                  label="Subject Category"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                >
                  <option value="Order Issue">Order Status / Issue</option>
                  <option value="Custom Order Inquiry">Custom Figure Commission</option>
                  <option value="Shipping & Delivery">Shipping & Delivery Question</option>
                  <option value="General Question">General Collector Inquiry</option>
                </Select>

                <Textarea
                  label="Your Message (minimum 20 characters)"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can our studio assist you today?"
                />

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full text-sm py-3.5 mt-2"
                  isLoading={isLoading}
                >
                  <Send className="w-4 h-4" /> Send Message
                </Button>
              </form>
            )}
          </div>

          {/* Right Column: Direct Info Cards & FAQ (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Direct Cards */}
            <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 space-y-4">
              <h3 className="label-upper text-[#E8A03A]">STUDIO CHANNELS</h3>

              <div className="space-y-3 text-xs">
                <a
                  href="mailto:orders@protokeylab.com"
                  className="flex items-center gap-3 p-3 rounded-xl bg-[#12121A] border border-[#2A2A34] hover:border-[#E8A03A] text-[#F4F2EE] transition-colors"
                >
                  <Mail className="w-5 h-5 text-[#E8A03A] shrink-0" />
                  <div>
                    <span className="font-semibold block">Email Dispatch</span>
                    <span className="text-[#8A8794]">orders@protokeylab.com</span>
                  </div>
                </a>

                <a
                  href="https://instagram.com/protokeylabs"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 p-3 rounded-xl bg-[#12121A] border border-[#2A2A34] hover:border-[#E8A03A] text-[#F4F2EE] transition-colors"
                >
                  <Instagram className="w-5 h-5 text-[#E8A03A] shrink-0" />
                  <div>
                    <span className="font-semibold block">Instagram Direct</span>
                    <span className="text-[#8A8794]">@protokeylabs (Work in Progress photos)</span>
                  </div>
                </a>

                <a
                  href="https://etsy.com/shop/ProtoKeyLabs"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 p-3 rounded-xl bg-[#12121A] border border-[#2A2A34] hover:border-[#E8A03A] text-[#F4F2EE] transition-colors"
                >
                  <ShoppingCart className="w-5 h-5 text-[#E8A03A] shrink-0" />
                  <div>
                    <span className="font-semibold block">Etsy Verified Store</span>
                    <span className="text-[#8A8794]">etsy.com/shop/ProtoKeyLabs</span>
                  </div>
                </a>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-[#12121A] border border-[#2A2A34] text-[#8A8794]">
                  <Clock className="w-5 h-5 text-[#E8A03A] shrink-0" />
                  <div>
                    <span className="font-semibold text-[#F4F2EE] block">Response Window</span>
                    <span>Within 24 hours · Mon–Sat</span>
                  </div>
                </div>
              </div>
            </div>

            {/* FAQ Accordion */}
            <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 space-y-4">
              <h3 className="label-upper text-[#E8A03A]">FREQUENT QUESTIONS</h3>

              <Accordion.Root type="single" collapsible className="space-y-2">
                {faqs.map((faq, i) => (
                  <Accordion.Item
                    key={i}
                    value={`faq-${i}`}
                    className="border border-[#2A2A34] rounded-xl overflow-hidden"
                  >
                    <Accordion.Header>
                      <Accordion.Trigger className="w-full flex items-center justify-between p-3.5 text-left bg-[#12121A] text-xs font-semibold text-[#F4F2EE] hover:text-[#E8A03A] transition-colors cursor-pointer group">
                        <span>{faq.q}</span>
                        <ChevronDown className="w-3.5 h-3.5 text-[#8A8794] transition-transform group-data-[state=open]:rotate-180 shrink-0 ml-2" />
                      </Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Content className="p-3.5 bg-[#0E0E12] text-xs text-[#8A8794] leading-relaxed">
                      {faq.a}
                    </Accordion.Content>
                  </Accordion.Item>
                ))}
              </Accordion.Root>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
