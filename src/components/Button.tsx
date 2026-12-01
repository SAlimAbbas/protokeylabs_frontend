import React from 'react'
import { Button as UiButton, type UiButtonProps } from '@/components/ui/button'

export type ButtonProps = UiButtonProps

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ children, ...props }, ref) => (
    <UiButton ref={ref} {...props}>
      {children}
    </UiButton>
  )
)

Button.displayName = 'Button'
