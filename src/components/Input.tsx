import React from 'react'
import { Input as UiInput, Textarea as UiTextarea, Select as UiSelect } from '@/components/ui/input'
import { cn } from '@/lib/utils'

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
          <label htmlFor={inputId} className="text-sm font-medium text-[#A09FA8]">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="pl-3 pr-2 text-[#A09FA8] text-sm">{leftIcon}</div>
          )}
          <UiInput
            ref={ref}
            id={inputId}
            className={cn(
              rightIcon && 'pr-11',
              error && 'border-[#E5605A] focus:border-[#E5605A]',
              className
            )}
            {...props}
          />
          {rightIcon && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-2 text-[#A09FA8]">
              {rightIcon}
            </div>
          )}
        </div>
        {error ? (
          <span className="text-sm text-[#E5605A]">{error}</span>
        ) : helperText ? (
          <span className="text-sm text-[#A09FA8]">{helperText}</span>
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
          <label htmlFor={textareaId} className="text-sm font-medium text-[#A09FA8]">
            {label}
          </label>
        )}
        <UiTextarea
          ref={ref}
          id={textareaId}
          className={cn(error && 'border-[#E5605A] focus:border-[#E5605A]', className)}
          {...props}
        />
        {error ? (
          <span className="text-sm text-[#E5605A]">{error}</span>
        ) : helperText ? (
          <span className="text-sm text-[#A09FA8]">{helperText}</span>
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
          <label htmlFor={selectId} className="text-sm font-medium text-[#A09FA8]">
            {label}
          </label>
        )}
        <UiSelect
          ref={ref}
          id={selectId}
          className={cn(error && 'border-[#E5605A] focus:border-[#E5605A]', className)}
          {...props}
        >
          {options.length > 0
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))
            : children}
        </UiSelect>
        {error && <span className="text-sm text-[#E5605A]">{error}</span>}
      </div>
    );
  }
);

Select.displayName = 'Select';
