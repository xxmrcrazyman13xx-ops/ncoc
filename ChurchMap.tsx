import { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { CheckCircle2, ExternalLink, MapPin, Navigation } from 'lucide-react';
import { OCCASION_THEMES, type OccasionThemeId } from '../data/defaultContent';

interface ChurchMapProps {
  churchName: string;
  address: string;
  logoUrl?: string;
  lat: number;
  lng: number;
  zoom: number;
  googleMapsUrl?: string;
  theme: OccasionThemeId;
}

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';

function safeExternalUrl(raw: string | undefined, fallback: string): string {
  const trimmed = (raw || '').trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return fallback;
}

function cleanAddressText(raw: string): string {
  return (raw || '')
    .replace(/\s*\(update exact street in dashboard\)\s*/gi, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function ChurchMarkerWithInfo({
  churchName,
  address,
  logoUrl,
  position,
  directionsUrl,
  pinColor,
}: {
  churchName: string;
  address: string;
  logoUrl?: string;
  position: { lat: number; lng: number };
  directionsUrl: string;
  pinColor: string;
}) {
  const [infoOpen, setInfoOpen] = useState(true);
  const [logoFailed, setLogoFailed] = useState(false);
  const [markerRef, marker] = useAdvancedMarkerRef();
  const displayAddress = cleanAddressText(address) || 'Noveleta, Cavite, Philippines';
  const showLogo = Boolean(logoUrl && !logoFailed);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        title={churchName}
        onClick={() => setInfoOpen(true)}
      >
        {showLogo ? (
          <div className="flex flex-col items-center cursor-pointer group">
            <div
              className="w-11 h-11 rounded-full bg-white p-0.5 shadow-lg border-2 overflow-hidden transition-transform group-hover:scale-105"
              style={{ borderColor: pinColor }}
            >
              <img
                src={logoUrl}
                alt={churchName}
                onError={() => setLogoFailed(true)}
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div
              className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] -mt-[1px]"
              style={{ borderTopColor: pinColor }}
            />
          </div>
        ) : (
          <Pin
            background={pinColor}
            borderColor="#FFFFFF"
            glyphColor="#FFFFFF"
            scale={1.2}
          />
        )}
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={270}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="text-[#212B24] pr-1 py-0.5">
            <div className="flex items-start gap-2.5">
              {showLogo ? (
                <img
                  src={logoUrl}
                  alt={churchName}
                  onError={() => setLogoFailed(true)}
                  className="w-9 h-9 rounded-full object-cover shrink-0 border border-neutral-200 bg-white"
                />
              ) : (
                <span
                  className="w-8 h-8 rounded-full text-white inline-flex items-center justify-center shrink-0 mt-0.5"
                  style={{ backgroundColor: pinColor }}
                >
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                </span>
              )}
              <div className="min-w-0">
                <p className="text-[13px] font-bold leading-snug text-[#1E2E23]">
                  {churchName}
                </p>
                <p
                  className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold"
                  style={{ color: pinColor }}
                >
                  <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                  Yes, this is our church location
                </p>
              </div>
            </div>
            <p className="text-xs text-neutral-600 mt-2 leading-snug">
              {displayAddress}
            </p>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold underline underline-offset-2"
              style={{ color: pinColor }}
            >
              Directions in Google Maps
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function ChurchMap({
  churchName,
  address,
  logoUrl,
  lat,
  lng,
  zoom,
  googleMapsUrl,
  theme,
}: ChurchMapProps) {
  const safeLat = Number.isFinite(lat) ? lat : 14.4278;
  const safeLng = Number.isFinite(lng) ? lng : 120.8806;
  const safeZoom = Number.isFinite(zoom) ? Math.min(20, Math.max(10, Math.round(zoom))) : 16;
  const position = { lat: safeLat, lng: safeLng };
  const themeAccent = OCCASION_THEMES[theme]?.accentHex || '#4E6E58';
  const displayAddress = cleanAddressText(address) || 'Noveleta, Cavite, Philippines';

  const defaultDirections = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${safeLat},${safeLng}`
  )}`;
  const directionsUrl = safeExternalUrl(googleMapsUrl, defaultDirections);

  if (!MAPS_API_KEY) {
    return (
      <div className="bg-white border border-neutral-200 rounded-sm overflow-hidden">
        <div className="h-[320px] w-full flex flex-col items-center justify-center p-6 text-center bg-[#FAFBF9]">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={churchName}
              className="w-12 h-12 rounded-full object-cover border border-neutral-200 mb-3 bg-white"
            />
          ) : (
            <MapPin
              className="w-8 h-8 mb-2"
              style={{ color: 'var(--occ-accent)' }}
              aria-hidden="true"
            />
          )}
          <p className="text-sm font-bold text-[#212B24]">{churchName}</p>
          <p className="text-xs text-neutral-600 mt-1 max-w-xs">{displayAddress}</p>
          <p className="text-xs text-neutral-500 mt-1 tabular-nums">
            {safeLat.toFixed(4)}° N, {safeLng.toFixed(4)}° E
          </p>
        </div>
        <div className="p-4 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-neutral-600">{displayAddress}</span>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm text-xs font-semibold text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--occ-accent)' }}
          >
            <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
            Open in Google Maps
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-neutral-200 rounded-sm overflow-hidden shadow-xs">
      <div className="h-[340px] w-full relative">
        <APIProvider
          apiKey={MAPS_API_KEY}
          libraries={['marker']}
          language="en"
          region="PH"
        >
          <GoogleMap
            key={`${safeLat.toFixed(5)}-${safeLng.toFixed(5)}-${safeZoom}`}
            mapId="DEMO_MAP_ID"
            defaultCenter={position}
            defaultZoom={safeZoom}
            gestureHandling="cooperative"
            mapTypeControl={false}
            streetViewControl={false}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            className="w-full h-full"
          >
            <ChurchMarkerWithInfo
              churchName={churchName}
              address={displayAddress}
              logoUrl={logoUrl}
              position={position}
              directionsUrl={directionsUrl}
              pinColor={themeAccent}
            />
          </GoogleMap>
        </APIProvider>
      </div>
      <div className="px-4 py-3.5 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-3 bg-white">
        <div className="min-w-0">
          <p className="text-xs font-bold text-[#212B24] truncate">{churchName}</p>
          <p className="text-[11px] text-neutral-500 tabular-nums">
            {safeLat.toFixed(5)}, {safeLng.toFixed(5)}
          </p>
        </div>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm text-xs font-semibold text-white transition-opacity hover:opacity-90 shrink-0"
          style={{ backgroundColor: 'var(--occ-accent)' }}
        >
          <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
          Open in Google Maps
        </a>
      </div>
    </div>
  );
}
