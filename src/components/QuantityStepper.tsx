import React from 'react'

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
    sm: 'h-8 px-1.5 text-sm',
    md: 'h-10 px-2 text-base',
    lg: 'h-11 px-2.5 text-base',
  };

  const btnSizes = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-9 h-9',
  };

  return (
    <div className="inline-flex items-center justify-between bg-[#121212] border border-[#262626] rounded-[6px] select-none">
      <div className={`inline-flex items-center ${sizeClasses[size]}`}>
        <button
          type="button"
          disabled={isMin}
          onClick={() => onChange(Math.max(min, qty - 1))}
          className={`flex items-center justify-center rounded-[6px] text-[#A09FA8] hover:text-[#F4F2EE] hover:bg-[#181818] disabled:opacity-30 disabled:pointer-events-none cursor-pointer ${btnSizes[size]}`}
          aria-label="Decrease quantity"
        >
          -
        </button>

        <span className="w-10 text-center font-mono font-semibold text-[#F4F2EE]">
          {qty}
        </span>

        <button
          type="button"
          disabled={isMax}
          onClick={() => onChange(Math.min(max, qty + 1))}
          className={`flex items-center justify-center rounded-[6px] text-[#A09FA8] hover:text-[#F4F2EE] hover:bg-[#181818] disabled:opacity-30 disabled:pointer-events-none cursor-pointer ${btnSizes[size]}`}
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>
    </div>
  );
};
