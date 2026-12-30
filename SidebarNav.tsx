import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { NavItemConfig } from '../data/defaultContent';
import { SanctuaryPattern, SectionDivider } from './ChristianDecorations';

interface SidebarNavProps {
  brandName: string;
  logoUrl?: string;
  bgImage?: string;
  items: NavItemConfig[];
  activeId: string;
  onSelectSection: (id: string) => void;
}

export function ChurchCrossIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 4v16M7 9h10" />
    </svg>
  );
}

function BrandBadge({
  logoUrl,
  brandName,
  sizeClass = 'w-9 h-9',
  iconClass = 'w-4 h-4',
}: {
  logoUrl?: string;
  brandName: string;
  sizeClass?: string;
  iconClass?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (logoUrl && !imgFailed) {
    return (
      <img
        src={logoUrl}
        alt={`${brandName} logo`}
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-full object-cover shrink-0 border-2 border-white shadow-sm bg-white`}
      />
    );
  }

  return (
    <span
      className={`${sizeClass} rounded-full text-white inline-flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-105`}
      style={{ backgroundColor: 'var(--occ-sidebar-active-bg)' }}
    >
      <ChurchCrossIcon className={iconClass} />
    </span>
  );
}

/**
 * Translucent decorative backdrop behind the left menu bar & mobile drawer.
 * Combines an optional user-attached blurred photo with a subtle occasion-tinted
 * wash and delicate Christian sanctuary pattern.
 */
function SidebarBackdrop({ bgImage }: { bgImage?: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
      {bgImage && !failed && (
        <img
          src={bgImage}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-center scale-110 blur-[6px] opacity-35"
        />
      )}
      {/* Theme-harmonized frosted translucent wash so menu links stay razor crisp */}
      <div
        className="absolute inset-0 transition-colors duration-300"
        style={{
          background:
            'linear-gradient(180deg, color-mix(in srgb, var(--occ-sidebar-bg) 82%, transparent) 0%, color-mix(in srgb, var(--occ-sidebar-bg) 90%, transparent) 60%, color-mix(in srgb, var(--occ-sidebar-bg) 85%, transparent) 100%)',
        }}
      />
      <SanctuaryPattern variant="arches" className="opacity-[0.09]" />
      {/* Delicate vertical inner accent frame */}
      <div
        className="absolute inset-y-4 right-2.5 w-px opacity-30"
        style={{ backgroundColor: 'var(--occ-accent)' }}
      />
    </div>
  );
}

/**
 * Adaptive themed navigation:
 * - Desktop (lg+): Permanently embedded on the LEFT side with translucent photo backdrop & sanctuary decor.
 * - Mobile (<lg): Compact top bar with menu button opening a left slide-in drawer.
 */
export function SidebarNav({
  brandName,
  logoUrl,
  bgImage,
  items,
  activeId,
  onSelectSection,
}: SidebarNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleClick = (id: string) => {
    setMobileOpen(false);
    onSelectSection(id);
  };

  return (
    <>
      {/* Desktop Permanently Embedded Left Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 z-30 overflow-hidden transition-colors duration-300"
        style={{
          backgroundColor: 'var(--occ-sidebar-bg)',
          borderRight: '1px solid var(--occ-sidebar-border)',
        }}
      >
        <SidebarBackdrop bgImage={bgImage} />

        {/* Brand Header */}
        <button
          type="button"
          onClick={() => handleClick('hero')}
          className="relative z-10 px-5 py-6 text-left flex items-center gap-3 cursor-pointer group"
          style={{ borderBottom: '1px solid var(--occ-sidebar-divider)' }}
        >
          <BrandBadge
            logoUrl={logoUrl}
            brandName={brandName}
            sizeClass="w-11 h-11"
            iconClass="w-5 h-5"
          />
          <span
            className="block text-[15px] font-bold leading-snug tracking-tight"
            style={{ color: 'var(--occ-sidebar-heading)' }}
          >
            {brandName}
          </span>
        </button>

        {/* Navigation Links */}
        <nav className="relative z-10 flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {items.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleClick(item.id)}
                className="w-full text-left px-3.5 py-2.5 rounded-sm text-[14px] transition-all cursor-pointer whitespace-nowrap truncate"
                style={
                  isActive
                    ? {
                        backgroundColor: 'var(--occ-sidebar-active-bg)',
                        color: 'var(--occ-sidebar-active-text)',
                        fontWeight: 600,
                        boxShadow: '0 2px 8px -2px rgba(0,0,0,0.18)',
                      }
                    : {
                        color: 'var(--occ-sidebar-text)',
                        fontWeight: 500,
                      }
                }
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor =
                      'color-mix(in srgb, var(--occ-sidebar-hover) 82%, transparent)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Clean Ornamental Footer (no redundant location line) */}
        <div
          className="relative z-10 px-5 py-4 flex items-center justify-center"
          style={{ borderTop: '1px solid var(--occ-sidebar-divider)' }}
        >
          <SectionDivider className="my-0" />
        </div>
      </aside>

      {/* Mobile Compact Header + Menu Button (ONLY shown on mobile/tablet) */}
      <header
        className="lg:hidden sticky top-0 z-40 backdrop-blur-md transition-colors duration-300"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--occ-sidebar-bg) 92%, transparent)',
          borderBottom: '1px solid var(--occ-sidebar-border)',
        }}
      >
        <div className="px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex items-center justify-center w-9 h-9 rounded transition-colors shrink-0 cursor-pointer"
              style={{ color: 'var(--occ-sidebar-heading)' }}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => handleClick('hero')}
              className="inline-flex items-center gap-2.5 min-w-0 cursor-pointer text-left"
            >
              <BrandBadge
                logoUrl={logoUrl}
                brandName={brandName}
                sizeClass="w-8 h-8"
                iconClass="w-3.5 h-3.5"
              />
              <span
                className="text-sm font-bold leading-tight truncate"
                style={{ color: 'var(--occ-sidebar-heading)' }}
              >
                {brandName}
              </span>
            </button>
          </div>
        </div>

        {mobileOpen && (
          <>
            <div
              className="fixed inset-0 top-14 bg-black/30 z-30 animate-fade-in"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <nav
              aria-label="Mobile navigation"
              className="fixed top-14 left-0 bottom-0 w-64 max-w-[82vw] shadow-xl z-40 overflow-hidden animate-drawer-left flex flex-col"
              style={{
                backgroundColor: 'var(--occ-sidebar-bg)',
                borderRight: '1px solid var(--occ-sidebar-border)',
              }}
            >
              <SidebarBackdrop bgImage={bgImage} />
              <div className="relative z-10 flex-1 overflow-y-auto py-3 px-3 space-y-1">
                {items.map((item) => {
                  const isActive = activeId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleClick(item.id)}
                      className="w-full text-left px-3.5 py-2.5 rounded-sm text-sm transition-colors cursor-pointer"
                      style={
                        isActive
                          ? {
                              backgroundColor: 'var(--occ-sidebar-active-bg)',
                              color: 'var(--occ-sidebar-active-text)',
                              fontWeight: 600,
                            }
                          : {
                              color: 'var(--occ-sidebar-text)',
                              fontWeight: 500,
                            }
                      }
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <div
                className="relative z-10 px-5 py-3 flex items-center justify-center"
                style={{ borderTop: '1px solid var(--occ-sidebar-divider)' }}
              >
                <SectionDivider className="my-0" />
              </div>
            </nav>
          </>
        )}
      </header>
    </>
  );
}
