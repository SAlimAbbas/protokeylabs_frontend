import React from 'react'
import { Skeleton as UiSkeleton } from '@/components/ui/skeleton'

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className, ...props }) => {
  return <UiSkeleton className={className} {...props} />;
};
