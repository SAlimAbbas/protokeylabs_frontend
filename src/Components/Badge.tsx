import React from 'react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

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
  accentColor,
  status,
  className,
  children,
}) => {
  let colorStyle = 'bg-[#1E1E28] text-[#F4F2EE] border-[#2A2A34]';

  if (variant === 'series' || series) {
    const s = (series || '').toLowerCase();
    if (s.includes('demon') || s.includes('slayer')) {
      colorStyle = 'bg-[#C94040]/15 text-[#FF7A7A] border-[#C94040]/40';
    } else if (s.includes('valorant')) {
      colorStyle = 'bg-[#5B9CF6]/15 text-[#8CBFFF] border-[#5B9CF6]/40';
    } else if (s.includes('zzz') || s.includes('zenless')) {
      colorStyle = 'bg-[#4ECDC4]/15 text-[#7EEEE6] border-[#4ECDC4]/40';
    } else if (accentColor) {
      colorStyle = `border-[${accentColor}]/40 text-[${accentColor}] bg-[${accentColor}]/15`;
    } else {
      colorStyle = 'bg-[#E8A03A]/15 text-[#E8A03A] border-[#E8A03A]/40';
    }
  } else if (variant === 'sale') {
    colorStyle = 'bg-[#E8A03A] text-[#0E0E12] font-bold border-transparent shadow-[0_0_10px_rgba(232,160,58,0.4)]';
  } else if (variant === 'stock') {
    colorStyle = 'bg-[#C94040]/20 text-[#FF7A7A] border-[#C94040]/40';
  } else if (variant === 'status' && status) {
    const st = status.toLowerCase();
    if (['delivered', 'paid', 'accepted', 'approved', 'active'].includes(st)) {
      colorStyle = 'bg-[#4CAF7D]/20 text-[#4CAF7D] border-[#4CAF7D]/40';
    } else if (['shipped', 'processing', 'in_production'].includes(st)) {
      colorStyle = 'bg-[#5B9CF6]/20 text-[#5B9CF6] border-[#5B9CF6]/40';
    } else if (['pending', 'reviewing', 'quoted'].includes(st)) {
      colorStyle = 'bg-[#E8A03A]/20 text-[#E8A03A] border-[#E8A03A]/40';
    } else if (['cancelled', 'failed', 'rejected'].includes(st)) {
      colorStyle = 'bg-[#C94040]/20 text-[#FF7A7A] border-[#C94040]/40';
    }
  }

  return (
    <span
      className={twMerge(
        clsx(
          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wider uppercase border',
          colorStyle,
          className
        )
      )}
    >
      {children || series || status}
    </span>
  );
};
