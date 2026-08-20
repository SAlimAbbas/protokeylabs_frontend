import React from 'react'
import { motion } from 'framer-motion'

export interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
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
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`flex flex-col ${alignment[align]} gap-2.5 mb-10 md:mb-14 ${className}`}
    >
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-[#E8A03A]" />
        <span className="label-upper">{eyebrow}</span>
      </div>

      <h2 className="font-display text-4xl sm:text-5xl md:text-6xl text-[#F4F2EE] tracking-wide uppercase leading-none">
        {title}
      </h2>

      {subtitle && (
        <p className="font-body text-sm sm:text-base text-[#8A8794] max-w-2xl leading-relaxed mt-1">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
};
