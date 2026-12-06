import React, { useState } from 'react'
import * as Accordion from '@radix-ui/react-accordion'
import { AppLayout } from '@/Layouts/AppLayout'
import { Button } from '@/components/Button'
import { Input, Textarea, Select } from '@/components/Input'
import { CaptchaField } from '@/components/CaptchaField'
import { TurnstileWidget, isTurnstileConfigured } from '@/components/TurnstileWidget'
import { useUIStore } from '@/stores/ui'
import { storefrontApi } from '@/services/api'

export const Contact: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Order Issue');
  const [message, setMessage] = useState('');
  const [honey, setHoney] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [captchaId, setCaptchaId] = useState('');
  const [captchaCode, setCaptchaCode] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [isSent, setIsSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { addToast } = useUIStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honey) return;
    if (!name.trim() || !email.trim() || message.trim().length < 10) {
      addToast({
        type: 'error',
        title: 'Incomplete message',
        message: 'Please provide your name, email, and at least 10 characters in your message.',
      });
      return;
    }

    if (isTurnstileConfigured() && !turnstileToken) {
      addToast({
        type: 'error',
        title: 'Security verification required',
        message: 'Please complete the security verification challenge before submitting.',
      });
      return;
    }

    if (!captchaCode.trim() && !captchaToken) {
      addToast({
        type: 'error',
        title: 'Security verification required',
        message: 'Please enter the alphanumeric verification code.',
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
        captcha_id: captchaId,
        captcha_code: captchaCode.trim(),
        ...(captchaToken ? { captcha_token: captchaToken } : {}),
        ...(turnstileToken ? { turnstile_token: turnstileToken } : {}),
      });
      setIsSent(true);
      setCaptchaResetKey((k) => k + 1);
      addToast({
        type: 'success',
        title: 'Message sent',
        message: res.message || 'We will review your inquiry and reply within 24 hours.',
      });
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setTurnstileToken('');
      setTurnstileResetKey((k) => k + 1);
      setCaptchaResetKey((k) => k + 1);
      addToast({
        type: 'error',
        title: 'Submission failed',
        message: apiMsg || 'Unable to send message right now. Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const faqs = [
    {
      q: 'Do you ship figures internationally?',
      a: 'Yes, we ship internationally with tracked air courier service.',
    },
    {
      q: 'How long do custom commissions take?',
      a: 'Custom commissions take 4 to 6 weeks from quote approval through sculpting, print curing, and painting.',
    },
    {
      q: 'What material are the statues made of?',
      a: 'Figures are printed in high-detail 8K UV resin and finished with layered acrylic paints and protective topcoats.',
    },
    {
      q: 'What is your return and refund policy?',
      a: 'If a figure arrives damaged in transit, contact us with unboxing photos within 48 hours for replacement or refund.',
    },
  ];

  return (
    <AppLayout currentPath="/contact">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
        <div className="max-w-2xl space-y-3">
          <h1 className="font-display text-4xl sm:text-5xl text-[#F4F2EE] uppercase tracking-wide">
            Contact studio
          </h1>
          <p className="text-base text-[#A09FA8]">
            Questions about orders, shipping timelines, or custom commissions.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-[#121212] border border-[#262626] rounded-[10px] p-6 sm:p-8 space-y-6">
            <h2 className="text-lg font-semibold text-[#F4F2EE]">Send a message</h2>

            {isSent ? (
              <div className="py-10 text-center space-y-4">
                <h3 className="font-display text-3xl text-[#4CAF7D] uppercase">Message sent</h3>
                <p className="text-base text-[#A09FA8] max-w-sm mx-auto">
                  We have received your message and will reply within 24 hours.
                </p>
                <Button variant="ghost" size="sm" onClick={() => setIsSent(false)}>
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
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
                    label="Full name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Sharma"
                  />

                  <Input
                    label="Email address"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>

                <Select
                  label="Subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                >
                  <option value="Order Issue">Order status or issue</option>
                  <option value="Custom Order Inquiry">Custom commission</option>
                  <option value="Shipping & Delivery">Shipping and delivery</option>
                  <option value="General Question">General question</option>
                </Select>

                <Textarea
                  label="Message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your question or order number..."
                />

                <CaptchaField
                  captchaId={captchaId}
                  captchaCode={captchaCode}
                  onCaptchaIdChange={setCaptchaId}
                  onCaptchaCodeChange={setCaptchaCode}
                  onCaptchaTokenChange={setCaptchaToken}
                  resetKey={captchaResetKey}
                  idPrefix="contact"
                />

                <TurnstileWidget onToken={setTurnstileToken} resetKey={turnstileResetKey} />

                <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={isLoading}>
                  Send message
                </Button>
              </form>
            )}
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-6 space-y-4">
              <h3 className="text-lg font-semibold text-[#F4F2EE]">Direct channels</h3>

              <div className="space-y-3 text-sm">
                <a
                  href="mailto:orders@protokeylab.com"
                  className="block p-3 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE]"
                >
                  <span className="font-medium block">Email</span>
                  <span className="text-[#A09FA8]">orders@protokeylab.com</span>
                </a>

                <a
                  href="https://instagram.com/protokeylabs"
                  target="_blank"
                  rel="noreferrer"
                  className="block p-3 rounded-[6px] bg-[#181818] border border-[#262626] hover:border-[#E8A03A] text-[#F4F2EE]"
                >
                  <span className="font-medium block">Instagram</span>
                  <span className="text-[#A09FA8]">@protokeylabs</span>
                </a>

                <div className="p-3 rounded-[6px] bg-[#181818] border border-[#262626] text-[#A09FA8]">
                  <span className="font-medium text-[#F4F2EE] block">Support hours</span>
                  <span>Within 24 hours, Monday to Saturday</span>
                </div>
              </div>
            </div>

            <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-6 space-y-4">
              <h3 className="text-lg font-semibold text-[#F4F2EE]">Common questions</h3>

              <Accordion.Root type="single" collapsible className="space-y-2">
                {faqs.map((faq, i) => (
                  <Accordion.Item
                    key={i}
                    value={`faq-${i}`}
                    className="border border-[#262626] rounded-[6px] overflow-hidden"
                  >
                    <Accordion.Header>
                      <Accordion.Trigger className="w-full p-3.5 text-left bg-[#181818] text-sm font-medium text-[#F4F2EE] hover:text-[#E8A03A] cursor-pointer">
                        {faq.q}
                      </Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Content className="p-3.5 bg-[#121212] text-sm text-[#A09FA8] leading-relaxed">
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
