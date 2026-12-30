import { useEffect, useRef } from 'react';

interface AdSenseBannerProps {
  enabled: boolean;
  publisherId: string;
  slotId: string;
  showPlaceholder: boolean;
  label?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

let loadedClientId: string | null = null;

function isValidPubId(id: string): boolean {
  return /^ca-pub-\d{10,20}$/.test(id.trim());
}

function isValidSlotId(slot: string): boolean {
  return /^\d{6,16}$/.test(slot.trim());
}

/**
 * Clean, lightweight Google AdSense banner component.
 * Injects the official script only when a valid Publisher ID and Slot ID are configured.
 */
export function AdSenseBanner({
  enabled,
  publisherId,
  slotId,
  showPlaceholder,
  label = 'Advertisement',
}: AdSenseBannerProps) {
  const insRef = useRef<HTMLModElement | null>(null);
  const pub = publisherId.trim();
  const slot = slotId.trim();
  const configured = isValidPubId(pub) && isValidSlotId(slot);

  useEffect(() => {
    if (!enabled || !configured) return;

    if (loadedClientId !== pub) {
      const existing = document.querySelector('script[data-church-adsense="true"]');
      if (!existing) {
        const script = document.createElement('script');
        script.async = true;
        script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
          pub
        )}`;
        script.crossOrigin = 'anonymous';
        script.dataset.churchAdsense = 'true';
        document.head.appendChild(script);
      }
      loadedClientId = pub;
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ad blockers or preview iframes may safely ignore push errors
    }
  }, [enabled, configured, pub, slot]);

  if (!enabled) return null;

  if (!configured) {
    if (!showPlaceholder) return null;
    return (
      <div
        className="max-w-4xl mx-auto px-6 py-5"
        aria-label="Advertisement placeholder"
      >
        <div
          className="w-full min-h-[84px] rounded-sm border border-dashed flex flex-col items-center justify-center text-center px-4 py-3"
          style={{
            borderColor: 'var(--occ-soft-border)',
            backgroundColor: 'var(--occ-soft-bg)',
          }}
        >
          <span className="text-[10px] font-semibold tracking-wider uppercase text-neutral-500">
            {label} · Google AdSense
          </span>
          <span className="text-xs text-neutral-500 mt-1">
            Add your Publisher ID and Ad Slot in Developer Dashboard → Verse &amp; Ads
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-5">
      <p className="text-[10px] font-medium tracking-wider uppercase text-neutral-400 text-center mb-1.5">
        {label}
      </p>
      <div className="overflow-hidden rounded-sm bg-neutral-50 border border-neutral-100 min-h-[90px]">
        <ins
          ref={insRef}
          className="adsbygoogle"
          style={{ display: 'block' }}
          data-ad-client={pub}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </div>
  );
}
