import React from 'react'

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items }) => {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center space-x-2 text-xs uppercase tracking-wider">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <React.Fragment key={index}>
            {index > 0 && <span className="text-[#E8A03A] font-bold">/</span>}
            {isLast ? (
              <span className="text-[#F4F2EE] font-semibold truncate max-w-[200px] sm:max-w-none">
                {item.label}
              </span>
            ) : item.href ? (
              <a
                href={item.href}
                className="text-[#8A8794] hover:text-[#E8A03A] transition-colors"
              >
                {item.label}
              </a>
            ) : (
              <button
                type="button"
                onClick={item.onClick}
                className="text-[#8A8794] hover:text-[#E8A03A] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
