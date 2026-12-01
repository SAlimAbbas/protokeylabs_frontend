import React from 'react'
import { cn } from '@/lib/utils'

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('bg-[#181818] animate-pulse rounded-[6px]', className)}
      {...props}
    />
  )
}
