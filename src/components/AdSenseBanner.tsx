import React, { useEffect, useRef } from 'react';

/**
 * Jupki Poki-Style Google AdSense Configuration
 * Paste your approved Google AdSense Publisher ID (e.g. 'ca-pub-1234567890123456')
 * and responsive Ad Unit Slot IDs here to activate non-intrusive below-game banners.
 * Zero in-game popups, zero CLS, and strictly gated behind Jupki's human/IVT guard.
 */
export const ADSENSE_CLIENT_ID = '';
export const ADSENSE_SLOTS = {
  belowGame: '',
  homeMid: '',
} as const;

let adsenseScriptInjected = false;

function ensureAdSenseScript(clientId: string) {
  if (adsenseScriptInjected || !clientId || typeof document === 'undefined') return;
  if (document.querySelector('script[data-jupki-adsense]')) {
    adsenseScriptInjected = true;
    return;
  }
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
  s.crossOrigin = 'anonymous';
  s.setAttribute('data-jupki-adsense', '1');
  document.head.appendChild(s);
  adsenseScriptInjected = true;
}

interface AdSenseBannerProps {
  slot: string;
  label?: string;
  allowed: boolean;
  className?: string;
}

export const AdSenseBanner: React.FC<AdSenseBannerProps> = ({
  slot,
  label = 'Advertisement',
  allowed,
  className = '',
}) => {
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!allowed || !ADSENSE_CLIENT_ID || !slot) return;
    ensureAdSenseScript(ADSENSE_CLIENT_ID);
    if (pushedRef.current) return;
    pushedRef.current = true;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
    } catch {
      /* ignore adblocker or duplicate push */
    }
  }, [allowed, slot]);

  if (!allowed || !ADSENSE_CLIENT_ID || !slot) return null;

  return (
    <aside
      aria-label={label}
      className={`w-full rounded-2xl bg-white/90 border border-[#d6ecf5] px-3 py-2.5 text-center shadow-sm ${className}`}
    >
      <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#7a9ab8] mb-1.5 select-none">
        {label}
      </div>
      <div className="min-h-[90px] sm:min-h-[100px] flex items-center justify-center overflow-hidden">
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width: '100%', minHeight: '90px' }}
          data-ad-client={ADSENSE_CLIENT_ID}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
};
