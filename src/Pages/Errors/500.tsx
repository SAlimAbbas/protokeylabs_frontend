import React from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { Button } from '@/components/Button'

export const ServerError: React.FC = () => {
  return (
    <AppLayout>
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-20 space-y-6">
        <div className="font-display text-7xl sm:text-9xl text-[#E5605A] tracking-wider leading-none">
          500
        </div>

        <div className="space-y-2 max-w-md">
          <h1 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase">
            Unexpected error
          </h1>
          <p className="text-base text-[#A09FA8] leading-relaxed">
            Something interrupted the request. Reload the page to continue.
          </p>
        </div>

        <div className="pt-2">
          <Button variant="primary" size="lg" onClick={() => window.location.reload()}>
            Reload page
          </Button>
        </div>
      </div>
    </AppLayout>
  );
};
