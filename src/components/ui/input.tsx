import React from 'react'
import { cn } from '@/lib/utils'

export interface UiInputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, UiInputProps>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      'w-full bg-[#121212] text-[#F4F2EE] placeholder-[#A09FA8] text-base rounded-[6px] border border-[#262626] px-3.5 py-2.5 outline-none transition-colors focus:border-[#E8A03A] disabled:opacity-50',
      className
    )}
    {...props}
  />
))
Input.displayName = 'UiInput'

export interface UiTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = React.forwardRef<HTMLTextAreaElement, UiTextareaProps>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        'w-full bg-[#121212] text-[#F4F2EE] placeholder-[#A09FA8] text-base rounded-[6px] border border-[#262626] px-3.5 py-2.5 outline-none transition-colors focus:border-[#E8A03A] resize-y min-h-[100px] disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
)
Textarea.displayName = 'UiTextarea'

export interface UiSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

export const Select = React.forwardRef<HTMLSelectElement, UiSelectProps>(({ className, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      'w-full bg-[#121212] text-[#F4F2EE] text-base rounded-[6px] border border-[#262626] px-3.5 py-2.5 outline-none transition-colors focus:border-[#E8A03A] disabled:opacity-50',
      className
    )}
    {...props}
  />
))
Select.displayName = 'UiSelect'
