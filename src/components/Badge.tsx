import React from 'react'
import { UiBadge } from '@/components/ui/badge'

export interface BadgeProps {
  variant?: 'series' | 'status' | 'sale' | 'stock' | 'default';
  series?: string;
  accentColor?: string;
  status?: string;
  className?: string;
  children?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  series,
  status,
  className,
  children,
}) => {
  let uiVariant: 'default' | 'accent' | 'success' | 'destructive' = 'default';

  if (variant === 'sale') {
    uiVariant = 'accent';
  } else if (variant === 'stock') {
    uiVariant = 'destructive';
  } else if (variant === 'series' || series) {
    uiVariant = 'accent';
  } else if (variant === 'status' && status) {
    const st = status.toLowerCase();
    if (['delivered', 'paid', 'accepted', 'approved', 'active', 'confirmed'].includes(st)) {
      uiVariant = 'success';
    } else if (['cancelled', 'failed', 'rejected', 'refunded'].includes(st)) {
      uiVariant = 'destructive';
    } else {
      uiVariant = 'accent';
    }
  }

  return (
    <UiBadge variant={uiVariant} className={className}>
      {children || series || status}
    </UiBadge>
  );
};
