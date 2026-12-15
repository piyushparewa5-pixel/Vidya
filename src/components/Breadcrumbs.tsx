import React from 'react';
import { ChevronRight } from 'lucide-react';
import { WebsiteLink } from '../lib/router';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, className = '' }) => {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`mb-6 flex flex-wrap items-center gap-1.5 text-xs text-[#52607A] no-print ${className}`}
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            {idx > 0 && (
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" aria-hidden="true" />
            )}
            {item.href && !isLast ? (
              <WebsiteLink
                href={item.href}
                className="font-medium text-[#1D4ED8] hover:underline"
              >
                {item.label}
              </WebsiteLink>
            ) : (
              <span
                className={isLast ? 'font-medium text-[#111C35]' : 'text-[#52607A]'}
                aria-current={isLast ? 'page' : undefined}
              >
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
