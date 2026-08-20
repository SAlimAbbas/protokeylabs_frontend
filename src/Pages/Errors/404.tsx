import React from 'react'
import { motion } from 'framer-motion'
import { AppLayout } from '@/Layouts/AppLayout'
import { Button } from '@/Components/Button'
import { ArrowRight } from 'lucide-react'

export const NotFound: React.FC = () => {
  return (
    <AppLayout>
      <div className="min-h-[75vh] flex flex-col items-center justify-center text-center px-4 py-20 space-y-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="font-display text-8xl sm:text-[160px] text-[#E8A03A] tracking-wider leading-none shadow-[0_0_50px_rgba(232,160,58,0.3)]"
        >
          404
        </motion.div>

        <div className="space-y-2 max-w-md">
          <h1 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase">
            FIGURE NOT FOUND
          </h1>
          <p className="text-sm text-[#8A8794] leading-relaxed">
            This figure doesn't exist on our shelves. It might have been archived or moved to another universe.
          </p>
        </div>

        <div className="pt-4">
          <Button
            variant="primary"
            size="lg"
            onClick={() => (window.location.href = '/shop')}
          >
            Back to Collection <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </AppLayout>
  );
};
