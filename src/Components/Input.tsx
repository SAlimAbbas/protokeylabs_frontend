import React from 'react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, leftIcon, rightIcon, className, id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-xs font-semibold uppercase tracking-wider text-[#8A8794]">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-3.5 text-[#8A8794] pointer-events-none flex items-center">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={twMerge(
              clsx(
                'w-full bg-[#12121A] text-[#F4F2EE] placeholder-[#5C5A66] text-sm rounded-lg border px-4 py-3 transition-all duration-200 outline-none',
                'border-[#2A2A34] hover:border-[#3A3A48] focus:border-[#E8A03A] focus:ring-2 focus:ring-[#E8A03A]/20',
                leftIcon && 'pl-10',
                rightIcon && 'pr-10',
                error && 'border-[#C94040] focus:border-[#C94040] focus:ring-[#C94040]/20',
                className
              )
            )}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3.5 text-[#8A8794] flex items-center">
              {rightIcon}
            </div>
          )}
        </div>
        {error ? (
          <span className="text-xs text-[#FF7A7A]">{error}</span>
        ) : helperText ? (
          <span className="text-xs text-[#8A8794]">{helperText}</span>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helperText, className, id, ...props }, ref) => {
    const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label htmlFor={textareaId} className="text-xs font-semibold uppercase tracking-wider text-[#8A8794]">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          className={twMerge(
            clsx(
              'w-full bg-[#12121A] text-[#F4F2EE] placeholder-[#5C5A66] text-sm rounded-lg border px-4 py-3 transition-all duration-200 outline-none resize-y min-h-[100px]',
              'border-[#2A2A34] hover:border-[#3A3A48] focus:border-[#E8A03A] focus:ring-2 focus:ring-[#E8A03A]/20',
              error && 'border-[#C94040] focus:border-[#C94040] focus:ring-[#C94040]/20',
              className
            )
          )}
          {...props}
        />
        {error ? (
          <span className="text-xs text-[#FF7A7A]">{error}</span>
        ) : helperText ? (
          <span className="text-xs text-[#8A8794]">{helperText}</span>
        ) : null}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options?: { value: string | number; label: string }[];
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options = [], children, className, id, ...props }, ref) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label htmlFor={selectId} className="text-xs font-semibold uppercase tracking-wider text-[#8A8794]">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            className={twMerge(
              clsx(
                'w-full appearance-none bg-[#12121A] text-[#F4F2EE] text-sm rounded-lg border px-4 py-3 pr-10 transition-all duration-200 outline-none cursor-pointer',
                'border-[#2A2A34] hover:border-[#3A3A48] focus:border-[#E8A03A] focus:ring-2 focus:ring-[#E8A03A]/20',
                error && 'border-[#C94040] focus:border-[#C94040] focus:ring-[#C94040]/20',
                className
              )
            )}
            {...props}
          >
            {options.length > 0
              ? options.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-[#16161C] text-[#F4F2EE]">
                    {opt.label}
                  </option>
                ))
              : children}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-[#8A8794]">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
        {error && <span className="text-xs text-[#FF7A7A]">{error}</span>}
      </div>
    );
  }
);

Select.displayName = 'Select';
