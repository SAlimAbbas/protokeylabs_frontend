import React from 'react'

export interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  align = 'left',
  className = '',
}) => {
  const alignment = {
    left: 'text-left items-start',
    center: 'text-center items-center',
    right: 'text-right items-end',
  };

  return (
    <div className={`flex flex-col ${alignment[align]} gap-2 mb-8 ${className}`}>
      <h2 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase tracking-wide leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="text-base text-[#A09FA8] max-w-2xl leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};
