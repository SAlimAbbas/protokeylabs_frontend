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
    <nav aria-label="Breadcrumb" className="flex items-center space-x-2 text-sm text-[#A09FA8]">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <React.Fragment key={index}>
            {index > 0 && <span className="text-[#A09FA8]">/</span>}
            {isLast ? (
              <span className="text-[#F4F2EE] font-medium truncate max-w-[220px] sm:max-w-none">
                {item.label}
              </span>
            ) : item.href ? (
              <a href={item.href} className="text-[#A09FA8] hover:text-[#E8A03A]">
                {item.label}
              </a>
            ) : (
              <button
                type="button"
                onClick={item.onClick}
                className="text-[#A09FA8] hover:text-[#E8A03A] cursor-pointer"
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
