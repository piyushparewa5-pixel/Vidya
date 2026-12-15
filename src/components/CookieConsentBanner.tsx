import React, { useEffect, useState } from 'react';

import { WebsiteLink } from '../lib/router';

interface CookieConsentBannerProps {
  onOpenPrivacyPolicy?: () => void;
}

const CONSENT_STORAGE_KEY = 'vidyakosh_ad_consent_v1';

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  onOpenPrivacyPolicy,
}) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_STORAGE_KEY);
      if (!saved) {
        const timer = window.setTimeout(() => setVisible(true), 1200);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Ignore storage errors
    }
    return undefined;
  }, []);

  const saveChoice = (choice: 'all' | 'essential') => {
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Cookie and advertising preferences"
      className="fixed bottom-4 right-4 left-4 z-40 mx-auto max-w-4xl rounded-xl border border-[#C7D4EA] bg-white/95 p-4 shadow-lg backdrop-blur-xs no-print sm:bottom-5"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-xs leading-relaxed text-[#334155]">
          VidyaKosh uses essential storage for study progress and may use Google AdSense cookies to
          keep educational guides free.{' '}
          <WebsiteLink
            href="/privacy-policy"
            onClick={onOpenPrivacyPolicy}
            className="font-semibold text-[#1D4ED8] hover:underline"
          >
            Privacy &amp; AdSense Policy
          </WebsiteLink>
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => saveChoice('essential')}
            className="rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] px-3 py-1.5 text-xs font-medium text-[#111C35] hover:bg-[#E7EEF8] whitespace-nowrap"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => saveChoice('all')}
            className="rounded-lg bg-[#1D4ED8] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1E40AF] whitespace-nowrap"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
};
