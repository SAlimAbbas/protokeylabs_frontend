import React from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { AppLayout } from '@/Layouts/AppLayout'
import { Button } from '@/components/Button'

export const CustomOrderSuccess: React.FC<{ referenceNumber?: string }> = ({
  referenceNumber: propRef,
}) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const storedRef =
    typeof window !== 'undefined' ? sessionStorage.getItem('last_custom_ref') || '' : '';
  const referenceNumber = searchParams.get('ref') || propRef || storedRef || 'Submitted';

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-8 sm:p-10 space-y-5">
          <h1 className="font-display text-4xl sm:text-5xl text-[#F4F2EE] uppercase tracking-wide">
            Request submitted
          </h1>

          <div className="inline-flex items-center gap-2 bg-[#181818] border border-[#262626] px-4 py-2 rounded-[6px] font-mono text-sm text-[#E8A03A]">
            <span>Reference:</span>
            <span className="font-bold">{referenceNumber}</span>
          </div>

          <p className="text-base text-[#A09FA8] leading-relaxed max-w-md mx-auto">
            Our workshop has received your reference details. You will receive a quote and timeline estimate within 48 hours.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" size="lg" onClick={() => navigate('/shop')}>
              Browse catalog
            </Button>
            <Button variant="ghost" size="lg" onClick={() => navigate('/')}>
              Return home
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
