import React from 'react';

export type AdSlotVariant = 'leaderboard' | 'sidebar' | 'infeed';

interface AdSlotProps {
  variant: AdSlotVariant;
  placementName: string;
  className?: string;
}

const VARIANT_CONFIG: Record<
  AdSlotVariant,
  {
    dimensionsLabel: string;
    containerClass: string;
    innerClass: string;
    helperText: string;
  }
> = {
  leaderboard: {
    dimensionsLabel: '728 × 90 Responsive Display Unit',
    containerClass: 'mx-auto w-full max-w-[970px]',
    innerClass: 'min-h-[96px] sm:min-h-[104px] px-6 py-4',
    helperText:
      'Reserved horizontal ad space with fixed minimum height to prevent Cumulative Layout Shift (CLS).',
  },
  sidebar: {
    dimensionsLabel: '300 × 250 Medium Rectangle Unit',
    containerClass: 'w-full',
    innerClass: 'min-h-[250px] px-5 py-6',
    helperText:
      'Dedicated sidebar ad slot cleanly separated from study controls and exam tools.',
  },
  infeed: {
    dimensionsLabel: 'Responsive In-Feed Educational Ad Unit',
    containerClass: 'w-full',
    innerClass: 'min-h-[112px] px-6 py-5',
    helperText:
      'In-feed native unit spaced cleanly between educational entries for high readability.',
  },
};

export const AdSlot: React.FC<AdSlotProps> = ({
  variant,
  placementName,
  className = '',
}) => {
  const cfg = VARIANT_CONFIG[variant];

  return (
    <aside
      aria-label={`Advertisement — ${placementName}`}
      data-ad-placement={placementName}
      className={`no-print ${cfg.containerClass} ${className}`}
    >
      <div className="rounded-xl border border-[#DCE4F0] bg-[#EEF3FA]/75 p-2.5">
        <div className="mb-1.5 flex items-center justify-between px-1 text-[11px] font-medium text-[#52607A]">
          <span>Advertisement</span>
          <span className="font-mono tabular-nums text-[10px] text-[#64748B]">
            {cfg.dimensionsLabel}
          </span>
        </div>
        <div
          className={`flex flex-col items-center justify-center rounded-lg border border-dashed border-[#C2D0E6] bg-white/80 text-center ${cfg.innerClass}`}
        >
          <p className="text-xs font-semibold text-[#1E3A8A]">
            Google AdSense Slot · {placementName}
          </p>
          <p className="mt-1 max-w-md text-[11px] leading-relaxed text-[#52607A]">
            {cfg.helperText}
          </p>
        </div>
      </div>
    </aside>
  );
};
