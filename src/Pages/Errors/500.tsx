import React from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { Button } from '@/Components/Button'
import { RotateCcw } from 'lucide-react'

export const ServerError: React.FC = () => {
  return (
    <AppLayout>
      <div className="min-h-[75vh] flex flex-col items-center justify-center text-center px-4 py-20 space-y-6">
        <div className="font-display text-8xl sm:text-[140px] text-[#C94040] tracking-wider leading-none">
          500
        </div>

        <div className="space-y-2 max-w-md">
          <h1 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase">
            SOMETHING BROKE
          </h1>
          <p className="text-sm text-[#8A8794] leading-relaxed">
            Our studio artisans are looking into it. Please refresh or check back in a moment.
          </p>
        </div>

        <div className="pt-4">
          <Button
            variant="primary"
            size="lg"
            onClick={() => window.location.reload()}
          >
            <RotateCcw className="w-4 h-4" /> Refresh Page
          </Button>
        </div>
      </div>
    </AppLayout>
  );
};
