import React from 'react'
import { useNavigate } from 'react-router-dom'
import { AppLayout } from '@/Layouts/AppLayout'
import { Button } from '@/components/Button'

export const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <AppLayout>
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-20 space-y-6">
        <div className="font-display text-7xl sm:text-9xl text-[#E8A03A] tracking-wider leading-none">
          404
        </div>

        <div className="space-y-2 max-w-md">
          <h1 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase">
            Page not found
          </h1>
          <p className="text-base text-[#A09FA8] leading-relaxed">
            The requested page or product listing could not be found.
          </p>
        </div>

        <div className="pt-2">
          <Button variant="primary" size="lg" onClick={() => navigate('/shop')}>
            Browse catalog
          </Button>
        </div>
      </div>
    </AppLayout>
  );
};
