import React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center px-2.5 py-0.5 rounded-[6px] text-xs font-medium border transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-[#181818] text-[#F4F2EE] border-[#262626]',
        accent: 'bg-[#181818] text-[#E8A03A] border-[#E8A03A]',
        success: 'bg-[#181818] text-[#4CAF7D] border-[#4CAF7D]',
        destructive: 'bg-[#181818] text-[#E5605A] border-[#E5605A]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface UiBadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export const UiBadge: React.FC<UiBadgeProps> = ({ className, variant, ...props }) => (
  <span className={cn(badgeVariants({ variant }), className)} {...props} />
)
