import React from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { Button } from '@/Components/Button'
import { CheckCircle2, ArrowRight, Home, Sparkles } from 'lucide-react'

export const CustomOrderSuccess: React.FC<{ referenceNumber?: string }> = ({
  referenceNumber = 'COR-4821',
}) => {
  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-[#E8A03A]/20 border-2 border-[#E8A03A] flex items-center justify-center mx-auto text-[#E8A03A] shadow-[0_0_30px_rgba(232,160,58,0.4)]">
          <CheckCircle2 className="w-12 h-12" />
        </div>

        <h1 className="font-display text-4xl sm:text-5xl text-[#F4F2EE] uppercase tracking-wider">
          REQUEST SUBMITTED!
        </h1>

        <div className="inline-flex items-center gap-2 bg-[#16161C] border border-[#2A2A34] px-5 py-2.5 rounded-full font-mono text-sm text-[#E8A03A]">
          <span>Ref ID:</span>
          <span className="font-bold">{referenceNumber}</span>
        </div>

        <p className="text-sm text-[#8A8794] leading-relaxed max-w-md mx-auto">
          Our studio artisans have received your character reference. We will evaluate the sculpt geometry and email you with an exact quote and schedule within 48 hours.
        </p>

        <div className="pt-6 flex items-center justify-center gap-4">
          <Button variant="primary" size="lg" onClick={() => (window.location.href = '/shop')}>
            Browse Collection <ArrowRight className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="lg" onClick={() => (window.location.href = '/')}>
            <Home className="w-4 h-4" /> Back to Home
          </Button>
        </div>
      </div>
    </AppLayout>
  );
};
