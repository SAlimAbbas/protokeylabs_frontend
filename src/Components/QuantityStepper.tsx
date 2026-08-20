import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Minus, Plus } from 'lucide-react'

export interface QuantityStepperProps {
  qty: number;
  max: number;
  min?: number;
  onChange: (newQty: number) => void;
  size?: 'sm' | 'md' | 'lg';
}

export const QuantityStepper: React.FC<QuantityStepperProps> = ({
  qty,
  max,
  min = 1,
  onChange,
  size = 'md',
}) => {
  const isMin = qty <= min;
  const isMax = qty >= max;

  const sizeClasses = {
    sm: 'h-8 px-2 text-xs',
    md: 'h-10 px-3 text-sm',
    lg: 'h-12 px-4 text-base',
  };

  const btnSizes = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  };

  return (
    <div className="flex flex-col items-start gap-1">
      <div
        className={`inline-flex items-center justify-between bg-[#12121A] border border-[#2A2A34] rounded-xl select-none ${sizeClasses[size]}`}
      >
        <button
          type="button"
          disabled={isMin}
          onClick={() => onChange(Math.max(min, qty - 1))}
          className={`flex items-center justify-center rounded-lg text-[#8A8794] hover:text-[#F4F2EE] hover:bg-[#1E1E28] transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer ${btnSizes[size]}`}
          aria-label="Decrease quantity"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>

        <div className="w-10 text-center font-mono font-bold text-[#F4F2EE] overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={qty}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="inline-block"
            >
              {qty}
            </motion.span>
          </AnimatePresence>
        </div>

        <button
          type="button"
          disabled={isMax}
          onClick={() => onChange(Math.min(max, qty + 1))}
          className={`flex items-center justify-center rounded-lg text-[#8A8794] hover:text-[#F4F2EE] hover:bg-[#1E1E28] transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer ${btnSizes[size]}`}
          aria-label="Increase quantity"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {isMax && max > 0 && (
        <span className="text-[10px] uppercase font-semibold tracking-wider text-[#E8A03A]">
          Max stock reached ({max})
        </span>
      )}
    </div>
  );
};
