import React from "react";

export interface IconProps {
  size?: number;
  filled?: boolean;
  className?: string;
  "aria-hidden"?: boolean;
}

const baseSvgProps = (size: number, className?: string, ariaHidden = true) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className,
  "aria-hidden": ariaHidden,
});

export const HomeIcon: React.FC<IconProps> = ({
  size = 20,
  filled = false,
  className,
  "aria-hidden": ariaHidden = true,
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
);

export const ShopIcon: React.FC<IconProps> = ({
  size = 20,
  filled = false,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg
    {...baseSvgProps(size, className, ariaHidden)}
    fill={filled ? "currentColor" : "none"}
  >
    <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
    <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
    <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
    <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
  </svg>
);

export const SearchIcon: React.FC<IconProps> = ({
  size = 20,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export const HeartIcon: React.FC<IconProps> = ({
  size = 20,
  filled = false,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg
    {...baseSvgProps(size, className, ariaHidden)}
    fill={filled ? "currentColor" : "none"}
  >
    <path d="M12 20.5s-7-4.35-9.2-8.2C1 9.15 2.55 5.4 6.35 4.7c2.1-.4 4.25.45 5.65 2.05 1.4-1.6 3.55-2.45 5.65-2.05 3.8.7 5.35 4.45 3.55 7.6C19 16.15 12 20.5 12 20.5Z" />
  </svg>
);

export const CartIcon: React.FC<IconProps> = ({
  size = 20,
  filled = false,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <path d="M6 8h12l1 12H5L6 8Z" fill={filled ? "currentColor" : "none"} />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
);

export const UserIcon: React.FC<IconProps> = ({
  size = 20,
  filled = false,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg
    {...baseSvgProps(size, className, ariaHidden)}
    fill={filled ? "currentColor" : "none"}
  >
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-3.85 3.58-6 8-6s8 2.15 8 6" />
  </svg>
);

export const MenuIcon: React.FC<IconProps> = ({
  size = 20,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <path d="M4 7h16" />
    <path d="M4 12h16" />
    <path d="M4 17h16" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({
  size = 20,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <path d="M6 6 18 18" />
    <path d="M18 6 6 18" />
  </svg>
);

export const CommissionIcon: React.FC<IconProps> = ({
  size = 20,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <path d="m15.5 3.5 5 5L8 21H3v-5L15.5 3.5Z" />
    <path d="m12.5 6.5 5 5" />
  </svg>
);

export const BellIcon: React.FC<IconProps> = ({
  size = 20,
  filled = false,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg
    {...baseSvgProps(size, className, ariaHidden)}
    fill={filled ? "currentColor" : "none"}
  >
    <path d="M6 9a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </svg>
);

export const EyeIcon: React.FC<IconProps> = ({
  size = 18,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export const EyeOffIcon: React.FC<IconProps> = ({
  size = 18,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
    <path d="M2 2 22 22" />
  </svg>
);

export const RefreshIcon: React.FC<IconProps> = ({
  size = 18,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
    <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
    <path d="M16 16h5v5" />
  </svg>
);

export const VolumeIcon: React.FC<IconProps> = ({
  size = 18,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({
  size = 16,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export const Trash2Icon: React.FC<IconProps> = ({
  size = 16,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <path d="M3 6h18" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
    <path d="M10 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
  </svg>
);

export const CartIcon2: React.FC<IconProps> = ({
  size = 16,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <circle cx="9" cy="21" r="1" />
    <circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </svg>
);

export const ShareIcon: React.FC<IconProps> = ({
  size = 16,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <path d="M8.5 12.5 15.5 8.5M8.5 11.5 15.5 15.5" />
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="7" r="2.5" />
    <circle cx="18" cy="17" r="2.5" />
  </svg>
);

export const WishlistIcon: React.FC<IconProps & { filled?: boolean }> = ({
  size = 16,
  className,
  filled = false,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg
    {...baseSvgProps(size, className, ariaHidden)}
    fill={filled ? "currentColor" : "none"}
  >
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

export const ChevronLeftIcon: React.FC<IconProps> = ({
  size = 18,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <path d="m15 18-6-6 6-6" />
  </svg>
);

export const ChevronRightIcon: React.FC<IconProps> = ({
  size = 18,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <path d="m9 18 6-6-6-6" />
  </svg>
);

export const ExpandIcon: React.FC<IconProps> = ({
  size = 18,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <path d="M15 3h6v6" />
    <path d="M9 21H3v-6" />
    <path d="M21 3l-7 7" />
    <path d="M3 21l7-7" />
  </svg>
);

export const PlayIcon: React.FC<IconProps> = ({
  size = 18,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="currentColor">
    <polygon points="6 4 20 12 6 20 6 4" />
  </svg>
);

export const PauseIcon: React.FC<IconProps> = ({
  size = 18,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="currentColor">
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </svg>
);

export const VolumeOnIcon: React.FC<IconProps> = ({
  size = 18,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </svg>
);

export const VolumeOffIcon: React.FC<IconProps> = ({
  size = 18,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
    <path d="m22 9-6 6" />
    <path d="m16 9 6 6" />
  </svg>
);

export const OrdersIcon: React.FC<IconProps> = ({
  size = 20,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
    <path d="m3.3 7 8.7 5 8.7-5" />
    <path d="M12 22V12" />
  </svg>
);

export const GoogleIcon: React.FC<IconProps> = ({
  size = 20,
  className = "shrink-0",
  "aria-hidden": ariaHidden = true,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    aria-hidden={ariaHidden}
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.57 5.88c4.42-4.08 7.2-10.08 7.2-17.53z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.54 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.91-5.92l-7.57-5.88c-2.1 1.4-4.8 2.23-8.34 2.23-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
  </svg>
);

export const ChevronDownIcon: React.FC<IconProps> = ({
  size = 16,
  className,
  "aria-hidden": ariaHidden = true,
}) => (
  <svg {...baseSvgProps(size, className, ariaHidden)} fill="none">
    <path d="m18 9-6 6-6-6" />
  </svg>
);
