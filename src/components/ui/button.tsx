import React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center font-sans font-medium rounded-[6px] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer border',
  {
    variants: {
      variant: {
        primary: 'bg-[#E8A03A] hover:bg-[#C4821E] text-[#0A0A0A] border-transparent font-semibold',
        ghost: 'bg-[#121212] border-[#262626] text-[#F4F2EE] hover:border-[#E8A03A] hover:text-[#E8A03A]',
        destructive: 'bg-[#E5605A] hover:bg-[#CC4B45] text-[#0A0A0A] border-transparent font-semibold',
        link: 'bg-transparent border-transparent text-[#E8A03A] underline-offset-4 hover:underline p-0 h-auto',
      },
      size: {
        sm: 'text-sm px-3 py-1.5 gap-2',
        md: 'text-base px-4 py-2.5 gap-2',
        lg: 'text-base px-6 py-3 gap-2',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
)

export interface UiButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, UiButtonProps>(
  ({ className, variant, size, isLoading = false, disabled = false, children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || isLoading}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {isLoading ? 'Working...' : children}
    </button>
  )
)

Button.displayName = 'Button'
