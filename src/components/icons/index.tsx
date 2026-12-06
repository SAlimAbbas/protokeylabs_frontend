import React from 'react'

export interface IconProps {
  size?: number;
  filled?: boolean;
  className?: string;
  'aria-hidden'?: boolean;
}

const baseSvgProps = (size: number, className?: string, ariaHidden = true) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className,
  'aria-hidden': ariaHidden,
})

export const HomeIcon: React.FC<IconProps> = ({
  size = 20,
  filled = false,
  className,
  'aria-hidden': ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    {filled ? (
      <path
        d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5Z"
        fill="currentColor"
      />
    ) : (
      <>
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V20h5v-5h4v5h5V9.5" />
      </>
    )}
  </svg>
)

export const ShopIcon: React.FC<IconProps> = ({
  size = 20,
  filled = false,
  className,
  'aria-hidden': ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill={filled ? 'currentColor' : 'none'}>
    <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
    <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
    <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
    <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
  </svg>
)

export const SearchIcon: React.FC<IconProps> = ({
  size = 20,
  className,
  'aria-hidden': ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
)

export const HeartIcon: React.FC<IconProps> = ({
  size = 20,
  filled = false,
  className,
  'aria-hidden': ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill={filled ? 'currentColor' : 'none'}>
    <path d="M12 20.5s-7-4.35-9.2-8.2C1 9.15 2.55 5.4 6.35 4.7c2.1-.4 4.25.45 5.65 2.05 1.4-1.6 3.55-2.45 5.65-2.05 3.8.7 5.35 4.45 3.55 7.6C19 16.15 12 20.5 12 20.5Z" />
  </svg>
)

export const CartIcon: React.FC<IconProps> = ({
  size = 20,
  filled = false,
  className,
  'aria-hidden': ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <path d="M6 8h12l1 12H5L6 8Z" fill={filled ? 'currentColor' : 'none'} />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
)

export const UserIcon: React.FC<IconProps> = ({
  size = 20,
  filled = false,
  className,
  'aria-hidden': ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill={filled ? 'currentColor' : 'none'}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-3.85 3.58-6 8-6s8 2.15 8 6" />
  </svg>
)

export const MenuIcon: React.FC<IconProps> = ({
  size = 20,
  className,
  'aria-hidden': ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <path d="M4 7h16" />
    <path d="M4 12h16" />
    <path d="M4 17h16" />
  </svg>
)

export const CloseIcon: React.FC<IconProps> = ({
  size = 20,
  className,
  'aria-hidden': ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <path d="M6 6 18 18" />
    <path d="M18 6 6 18" />
  </svg>
)

export const CommissionIcon: React.FC<IconProps> = ({
  size = 20,
  className,
  'aria-hidden': ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <path d="m15.5 3.5 5 5L8 21H3v-5L15.5 3.5Z" />
    <path d="m12.5 6.5 5 5" />
  </svg>
)

export const BellIcon: React.FC<IconProps> = ({
  size = 20,
  filled = false,
  className,
  'aria-hidden': ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill={filled ? 'currentColor' : 'none'}>
    <path d="M6 9a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </svg>
)
