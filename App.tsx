/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Clock,
  ExternalLink,
  Heart,
  Mail,
  MapPin,
  Phone,
  X,
} from 'lucide-react';
import { AdSenseBanner } from './components/AdSenseBanner';
import { AmbientBlobs } from './components/AmbientBlobs';
import {
  CrossWatermark,
  DevotionalCorner,
  SanctuaryPattern,
  SectionDivider,
} from './components/ChristianDecorations';
import { ChurchMap } from './components/ChurchMap';
import { DeveloperDashboard } from './components/DeveloperDashboard';
import { EditableText } from './components/EditableText';
import { OccasionCanvas } from './components/OccasionCanvas';
import { Reveal } from './components/Reveal';
import { SafeImage } from './components/SafeImage';
import { ChurchCrossIcon, SidebarNav } from './components/SidebarNav';
import {
  DEFAULT_SITE_CONTENT,
  type SimpleItem,
  type SiteKVContent,
} from './data/defaultContent';

function safeExternalLink(url?: string): string | null {
  const trimmed = (url || '').trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return null;
}

function stripKjv(text?: string): string {
  return (text || '').replace(/\s*\(KJV\)\s*/gi, ' ').trim();
}

function formatVerseDate(dateStr?: string): string {
  if (!dateStr) return '';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-PH', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

interface DailyVerseResponse {
  enabled: boolean;
  label: string;
  verse: { date: string; text: string; reference: string };
}

export default function App() {
  const [content, setContent] = useState<SiteKVContent>(DEFAULT_SITE_CONTENT);
  const [activeSection, setActiveSection] = useState('hero');
  const [heroParallaxY, setHeroParallaxY] = useState(0);

  // Secret Developer Dashboard state (Ctrl + Alt + Shift + D, any press order)
  const [dashOpen, setDashOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [inlineEditEnabled, setInlineEditEnabled] = useState(false);

  // Modals for inspecting events or photos
  const [activeEvent, setActiveEvent] = useState<SimpleItem | null>(null);
  const [activePhoto, setActivePhoto] = useState<{ src: string; caption: string } | null>(
    null
  );
  const [supportOpen, setSupportOpen] = useState(false);
  const [dailyVerse, setDailyVerse] = useState<DailyVerseResponse | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  // Prevents accidental modal close when dragging text inside a modal out to its backdrop
  const modalBackdropDownRef = useRef(false);
  // Locks scroll-spy briefly during smooth programmatic nav scrolling so active tab never flickers
  const navLockRef = useRef<{ targetId: string; until: number } | null>(null);

  // Listen for Google Maps Demo Key quota-exceeded event
  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  // Load persisted KV content from server on mount
  useEffect(() => {
    fetch('/api/content')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.content) {
          setContent(data.content);
        }
      })
      .catch(() => {
        // Fallback smoothly to default content if offline
      });
  }, []);

  // Load daily rotated Bible Verse of the Day from server cron endpoint
  const dailyVerseKey = JSON.stringify({
    enabled: content.dailyVerse.enabled,
    pool: content.dailyVerse.pool,
  });
  useEffect(() => {
    fetch('/api/daily-verse')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.verse) {
          setDailyVerse(data);
        }
      })
      .catch(() => {});
  }, [dailyVerseKey]);

  // Secret keyboard shortcut: Ctrl + Alt + Shift + D (works in any press order)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.ctrlKey &&
        e.altKey &&
        e.shiftKey &&
        (e.key.toLowerCase() === 'd' || e.code === 'KeyD')
      ) {
        e.preventDefault();
        setDashOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Deterministic scroll-spy (fixes jumping/bugging between Home and Background)
  useEffect(() => {
    const ids = content.nav.map((n) => n.id);
    if (ids.length === 0) return;

    let rafId: number | null = null;

    const updateActive = () => {
      rafId = null;
      const lock = navLockRef.current;
      if (lock && Date.now() < lock.until) {
        setActiveSection(lock.targetId);
        return;
      }
      navLockRef.current = null;

      // If scrolled near the very top, always highlight Home
      if (window.scrollY < 80) {
        setActiveSection(ids[0]);
        return;
      }

      // If near the very bottom, highlight the last section
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40
      ) {
        setActiveSection(ids[ids.length - 1]);
        return;
      }

      const triggerOffset = 150;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerOffset) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateActive);
      }
    };

    const cancelLockOnUserScroll = () => {
      navLockRef.current = null;
    };

    updateActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', cancelLockOnUserScroll, { passive: true });
    window.addEventListener('touchmove', cancelLockOnUserScroll, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', cancelLockOnUserScroll);
      window.removeEventListener('touchmove', cancelLockOnUserScroll);
    };
  }, [content.nav]);

  // Subtle hero scroll parallax honoring prefers-reduced-motion
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 600);
        setHeroParallaxY(Math.round(y * 0.14));
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;

    navLockRef.current = { targetId: id, until: Date.now() + 850 };
    setActiveSection(id);

    const isMobile = window.innerWidth < 1024;
    const topOffset = isMobile ? 56 : 0;
    const top = Math.max(
      0,
      target.getBoundingClientRect().top + window.scrollY - topOffset
    );
    window.scrollTo({ top, behavior: 'smooth' });
  };

  // Persist a single KV key after inline click-to-edit
  const persistSectionKey = async <K extends keyof SiteKVContent>(
    key: K,
    value: SiteKVContent[K]
  ) => {
    const next = { ...content, [key]: value };
    setContent(next);
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/kv/${key}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ value }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.content) setContent(data.content);
      }
    } catch {
      // Silent retry handled on next dashboard save
    }
  };

  const canInlineEdit = Boolean(adminToken && inlineEditEnabled);
  const isWomensMonth = content.theme === 'womens-month';
  const donationFbUrl = safeExternalLink(content.donation.facebookUrl);
  const locationFbUrl = safeExternalLink(content.location.facebookUrl);

  return (
    <div
      data-occasion={content.theme}
      className="min-h-screen bg-white text-[#212B24]"
    >
      {/* Non-blocking Google Maps Demo Quota Banner */}
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Adaptive Left Sidebar (harmonized with occasion theme + translucent photo backdrop) */}
      <SidebarNav
        brandName={content.brand.name}
        logoUrl={content.brand.logoUrl}
        bgImage={content.brand.sidebarBgImage}
        items={content.nav}
        activeId={activeSection}
        onSelectSection={scrollToSection}
      />

      {/* Main Content Area themed by active occasion */}
      <main className="lg:pl-64 min-h-screen flex flex-col relative">
        {/* Full-page subtle floating hearts overlay specifically for Women's Month / Kababaihan */}
        {isWomensMonth && (
          <div
            aria-hidden="true"
            className="fixed inset-y-0 right-0 left-0 lg:left-64 pointer-events-none overflow-hidden z-[5]"
          >
            {[
              { left: '6%', size: 16, dur: '16s', delay: '-2s', op: 0.22 },
              { left: '16%', size: 12, dur: '21s', delay: '-9s', op: 0.16 },
              { left: '29%', size: 18, dur: '19s', delay: '-5s', op: 0.18 },
              { left: '44%', size: 14, dur: '23s', delay: '-14s', op: 0.15 },
              { left: '58%', size: 20, dur: '17s', delay: '-7s', op: 0.2 },
              { left: '71%', size: 13, dur: '22s', delay: '-12s', op: 0.17 },
              { left: '84%', size: 17, dur: '18s', delay: '-3s', op: 0.21 },
              { left: '93%', size: 11, dur: '24s', delay: '-16s', op: 0.16 },
            ].map((h, i) => (
              <Heart
                key={i}
                className="heart-drift absolute -bottom-8 text-[#D86C8C] fill-[#F4A7BE]"
                style={{
                  left: h.left,
                  width: h.size,
                  height: h.size,
                  opacity: h.op,
                  animationDuration: h.dur,
                  animationDelay: h.delay,
                }}
              />
            ))}
          </div>
        )}

        {/* Subtle inline edit mode banner only when admin toggles it on */}
        {canInlineEdit && (
          <div
            className="sticky top-0 z-20 px-4 py-2 text-white text-xs flex items-center justify-between gap-4"
            style={{ backgroundColor: 'var(--occ-accent)' }}
          >
            <span>
              Click-to-Edit active — click any outlined text to update it globally.
            </span>
            <button
              type="button"
              onClick={() => setDashOpen(true)}
              className="underline font-semibold cursor-pointer whitespace-nowrap"
            >
              Open Dashboard
            </button>
          </div>
        )}

        {/* 1. HOME / HERO BANNER */}
        <section
          id="hero"
          className="relative w-full h-[430px] sm:h-[490px] bg-[#1F2C22] overflow-hidden flex items-end justify-center scroll-mt-14 lg:scroll-mt-0"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 will-change-transform"
            style={{ transform: `translate3d(0, ${heroParallaxY}px, 0)` }}
          >
            <img
              src={content.hero.image}
              alt={content.hero.title}
              referrerPolicy="no-referrer"
              className="w-full h-[112%] -top-[6%] relative object-cover object-center animate-hero-zoom"
            />
          </div>
          <AmbientBlobs variant="hero" />
          <OccasionCanvas
            theme={content.theme}
            density={isWomensMonth ? 44 : 28}
            className="absolute inset-0 w-full h-full z-[2] opacity-85"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 z-[3]"
            style={{
              background:
                'linear-gradient(180deg, rgba(20,30,22,0.28) 0%, var(--occ-band-overlay) 100%)',
            }}
          />

          <div className="relative z-10 max-w-2xl mx-auto px-6 pb-12 sm:pb-14 text-center text-white">
            <div
              className="animate-fade-up inline-flex items-center justify-center mb-3"
              style={{ color: 'var(--occ-highlight)' }}
            >
              {isWomensMonth ? (
                <Heart className="w-5 h-5 fill-current" aria-hidden="true" />
              ) : (
                <ChurchCrossIcon className="w-5 h-5" />
              )}
            </div>
            <EditableText
              as="p"
              value={content.hero.eyebrow}
              inlineEditEnabled={canInlineEdit}
              onSave={(v) => persistSectionKey('hero', { ...content.hero, eyebrow: v })}
              className="animate-fade-up text-xs font-medium block mb-2 text-[var(--occ-highlight)]"
            />
            <EditableText
              as="h1"
              value={content.hero.title}
              inlineEditEnabled={canInlineEdit}
              onSave={(v) => persistSectionKey('hero', { ...content.hero, title: v })}
              className="animate-fade-up text-3xl sm:text-4xl font-bold tracking-tight block"
            />
            <EditableText
              as="p"
              value={content.hero.subtitle}
              multiline
              inlineEditEnabled={canInlineEdit}
              onSave={(v) => persistSectionKey('hero', { ...content.hero, subtitle: v })}
              className="animate-fade-up-delay mt-3 text-sm sm:text-[15px] text-white/92 leading-relaxed block"
            />
            <EditableText
              as="p"
              value={stripKjv(content.hero.scripture)}
              inlineEditEnabled={canInlineEdit}
              onSave={(v) =>
                persistSectionKey('hero', { ...content.hero, scripture: stripKjv(v) })
              }
              className="animate-fade-up-delay-2 mt-4 text-xs font-medium block text-[var(--occ-highlight)]"
            />
          </div>
        </section>

        {/* DAILY BIBLE VERSE OF THE DAY (framed devotional card, auto-rotated daily on server) */}
        {content.dailyVerse.enabled && dailyVerse?.verse && (
          <section
            aria-label={content.dailyVerse.label}
            className="relative w-full px-6 py-12 sm:py-14 border-b overflow-hidden"
            style={{
              backgroundColor: 'var(--occ-soft-bg)',
              borderColor: 'var(--occ-soft-border)',
            }}
          >
            <SanctuaryPattern variant="crosses" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 60% 70% at 50% 50%, rgba(255,255,255,0.82) 0%, transparent 75%)',
              }}
            />

            <Reveal className="relative z-10 max-w-2xl mx-auto">
              <div
                className="relative bg-white/95 backdrop-blur-[2px] rounded-sm px-7 py-8 sm:px-12 sm:py-10 text-center shadow-[0_8px_30px_-16px_rgba(30,46,35,0.18)] border"
                style={{ borderColor: 'var(--occ-soft-border)' }}
              >
                {/* Inner subtle double-frame border */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[6px] rounded-[1px] border opacity-50"
                  style={{ borderColor: 'var(--occ-soft-border)' }}
                />
                <DevotionalCorner corner="tl" />
                <DevotionalCorner corner="tr" />
                <DevotionalCorner corner="bl" />
                <DevotionalCorner corner="br" />

                <p
                  className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.14em] uppercase"
                  style={{ color: 'var(--occ-accent)' }}
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  {content.dailyVerse.label}
                </p>

                {dailyVerse.verse.date && (
                  <p className="mt-1.5 text-xs text-neutral-500 font-medium">
                    {formatVerseDate(dailyVerse.verse.date)}
                  </p>
                )}

                <SectionDivider className="my-4" />

                <blockquote className="text-xl sm:text-[26px] font-medium italic text-[#1E2B22] leading-[1.45] max-w-xl mx-auto">
                  “{dailyVerse.verse.text}”
                </blockquote>

                <p
                  className="mt-4 text-sm sm:text-[15px] font-semibold tracking-wide"
                  style={{ color: 'var(--occ-accent)' }}
                >
                  — {stripKjv(dailyVerse.verse.reference)}
                </p>
              </div>
            </Reveal>
          </section>
        )}

        {/* 2. BACKGROUND INFO (VISION & MISSION) */}
        <section
          id="background"
          className="relative overflow-hidden scroll-mt-14 lg:scroll-mt-0"
        >
          <AmbientBlobs variant="light" />
          <CrossWatermark position="top-right" size="lg" />
          <CrossWatermark position="bottom-left" size="md" />
          <div className="relative z-10 max-w-4xl mx-auto px-6 py-20 sm:py-24 space-y-16">
            <Reveal className="text-center">
              <EditableText
                as="h2"
                value={content.background.sectionTitle}
                inlineEditEnabled={canInlineEdit}
                onSave={(v) =>
                  persistSectionKey('background', {
                    ...content.background,
                    sectionTitle: v,
                  })
                }
                className="text-2xl sm:text-3xl font-bold text-[#212B24] inline-block"
              />
              <SectionDivider />
            </Reveal>

            {/* Vision */}
            <Reveal>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
                <div>
                  <EditableText
                    as="h3"
                    value={content.background.visionTitle}
                    inlineEditEnabled={canInlineEdit}
                    onSave={(v) =>
                      persistSectionKey('background', {
                        ...content.background,
                        visionTitle: v,
                      })
                    }
                    className="text-xl font-bold block text-[var(--occ-accent)]"
                  />
                  <EditableText
                    as="p"
                    value={content.background.visionParagraph1}
                    multiline
                    inlineEditEnabled={canInlineEdit}
                    onSave={(v) =>
                      persistSectionKey('background', {
                        ...content.background,
                        visionParagraph1: v,
                      })
                    }
                    className="mt-3 text-sm text-neutral-600 leading-relaxed block"
                  />
                  <EditableText
                    as="p"
                    value={content.background.visionParagraph2}
                    multiline
                    inlineEditEnabled={canInlineEdit}
                    onSave={(v) =>
                      persistSectionKey('background', {
                        ...content.background,
                        visionParagraph2: v,
                      })
                    }
                    className="mt-3 text-sm text-neutral-600 leading-relaxed block"
                  />
                </div>
                <div className="w-full group overflow-hidden rounded-sm shadow-sm">
                  <SafeImage
                    src={content.background.visionImage}
                    alt={content.background.visionTitle}
                    className="aspect-[16/10] w-full"
                    imgClassName="object-cover object-center scroll-parallax-media group-hover:scale-[1.03]"
                  />
                </div>
              </div>
            </Reveal>

            {/* Mission */}
            <Reveal delayMs={60}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
                <div className="order-2 md:order-1 w-full group overflow-hidden rounded-sm shadow-sm">
                  <SafeImage
                    src={content.background.missionImage}
                    alt={content.background.missionTitle}
                    className="aspect-[16/10] w-full"
                    imgClassName="object-cover object-center scroll-parallax-media group-hover:scale-[1.03]"
                  />
                </div>
                <div className="order-1 md:order-2">
                  <EditableText
                    as="h3"
                    value={content.background.missionTitle}
                    inlineEditEnabled={canInlineEdit}
                    onSave={(v) =>
                      persistSectionKey('background', {
                        ...content.background,
                        missionTitle: v,
                      })
                    }
                    className="text-xl font-bold block text-[var(--occ-accent)]"
                  />
                  <EditableText
                    as="p"
                    value={content.background.missionIntro}
                    multiline
                    inlineEditEnabled={canInlineEdit}
                    onSave={(v) =>
                      persistSectionKey('background', {
                        ...content.background,
                        missionIntro: v,
                      })
                    }
                    className="mt-3 text-sm text-neutral-600 leading-relaxed block"
                  />
                  <ul className="mt-2.5 space-y-1.5 text-sm text-neutral-600 list-disc pl-5 leading-relaxed">
                    {content.background.missionItems.map((item, idx) => (
                      <li key={idx}>
                        <EditableText
                          value={item}
                          inlineEditEnabled={canInlineEdit}
                          onSave={(v) => {
                            const nextItems = [...content.background.missionItems];
                            nextItems[idx] = v;
                            persistSectionKey('background', {
                              ...content.background,
                              missionItems: nextItems,
                            });
                          }}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 3. WHAT'S SPECIAL ABOUT NOVELETA CHURCH OF CHRIST */}
        <section
          id="special"
          className="relative overflow-hidden scroll-mt-14 lg:scroll-mt-0 py-16 sm:py-20"
          style={{
            backgroundColor: 'var(--occ-soft-bg)',
            borderTop: '1px solid var(--occ-soft-border)',
            borderBottom: '1px solid var(--occ-soft-border)',
          }}
        >
          <SanctuaryPattern variant="crosses" />
          <Reveal className="relative z-10 max-w-5xl mx-auto px-6">
            <div className="max-w-2xl mx-auto text-center">
              <EditableText
                as="h2"
                value={content.special.sectionTitle}
                inlineEditEnabled={canInlineEdit}
                onSave={(v) =>
                  persistSectionKey('special', {
                    ...content.special,
                    sectionTitle: v,
                  })
                }
                className="text-2xl sm:text-3xl font-bold block"
              />
              <SectionDivider />
              <EditableText
                as="p"
                value={content.special.sectionSubtitle}
                multiline
                inlineEditEnabled={canInlineEdit}
                onSave={(v) =>
                  persistSectionKey('special', {
                    ...content.special,
                    sectionSubtitle: v,
                  })
                }
                className="mt-2 text-sm text-neutral-600 leading-relaxed block"
              />
            </div>

            <div className="mt-12 flex flex-wrap justify-center gap-8">
              {content.special.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="w-full md:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.34rem)] bg-white/95 border border-black/[0.06] rounded-sm overflow-hidden flex flex-col shadow-[0_2px_12px_-6px_rgba(30,46,35,0.08)]"
                >
                  {item.image && (
                    <SafeImage
                      src={item.image}
                      alt={item.title}
                      className="aspect-[16/10] w-full"
                    />
                  )}
                  <div className="p-6">
                    <p
                      className="text-xs font-semibold tabular-nums"
                      style={{ color: 'var(--occ-accent)' }}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </p>
                    <EditableText
                      as="h3"
                      value={item.title}
                      inlineEditEnabled={canInlineEdit}
                      onSave={(v) => {
                        const next = [...content.special.items];
                        next[idx] = { ...item, title: v };
                        persistSectionKey('special', { ...content.special, items: next });
                      }}
                      className="mt-2 text-base font-bold text-[#212B24] block"
                    />
                    <EditableText
                      as="p"
                      value={item.description}
                      multiline
                      inlineEditEnabled={canInlineEdit}
                      onSave={(v) => {
                        const next = [...content.special.items];
                        next[idx] = { ...item, description: v };
                        persistSectionKey('special', { ...content.special, items: next });
                      }}
                      className="mt-2 text-sm text-neutral-600 leading-relaxed block"
                    />
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Google AdSense Mid-Page Banner */}
        <AdSenseBanner
          enabled={content.adsense.enabled}
          publisherId={content.adsense.publisherId}
          slotId={content.adsense.midSlot}
          showPlaceholder={content.adsense.showPlaceholder}
        />

        {/* 4. SERVICES OFFERED & HOW OUR REGULAR PROGRAM WORKS */}
        <section
          id="services"
          className="relative overflow-hidden py-20 sm:py-24 scroll-mt-14 lg:scroll-mt-0"
        >
          <CrossWatermark position="top-left" size="md" />
          <CrossWatermark position="bottom-right" size="md" />
          <div className="relative z-10 max-w-5xl mx-auto px-6">
          <Reveal>
            <div className="max-w-2xl mx-auto text-center">
              <EditableText
                as="h2"
                value={content.services.sectionTitle}
                inlineEditEnabled={canInlineEdit}
                onSave={(v) =>
                  persistSectionKey('services', {
                    ...content.services,
                    sectionTitle: v,
                  })
                }
                className="text-2xl sm:text-3xl font-bold block"
              />
              <SectionDivider />
              <EditableText
                as="p"
                value={content.services.sectionSubtitle}
                multiline
                inlineEditEnabled={canInlineEdit}
                onSave={(v) =>
                  persistSectionKey('services', {
                    ...content.services,
                    sectionSubtitle: v,
                  })
                }
                className="mt-2 text-sm text-neutral-600 leading-relaxed block"
              />
            </div>

            <div className="mt-10 flex flex-wrap justify-center gap-7">
              {content.services.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="w-full md:w-[calc(50%-0.875rem)] lg:w-[calc(33.333%-1.17rem)] group flex flex-col"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.title}
                    className="aspect-[16/10] w-full rounded-[2px]"
                    imgClassName="object-cover object-center group-hover:scale-[1.03]"
                  />
                  <EditableText
                    as="h3"
                    value={item.title}
                    inlineEditEnabled={canInlineEdit}
                    onSave={(v) => {
                      const next = [...content.services.items];
                      next[idx] = { ...item, title: v };
                      persistSectionKey('services', { ...content.services, items: next });
                    }}
                    className="mt-3.5 text-sm font-bold text-[#212B24] block"
                  />
                  <EditableText
                    as="p"
                    value={item.description}
                    multiline
                    inlineEditEnabled={canInlineEdit}
                    onSave={(v) => {
                      const next = [...content.services.items];
                      next[idx] = { ...item, description: v };
                      persistSectionKey('services', { ...content.services, items: next });
                    }}
                    className="mt-1.5 text-xs text-neutral-600 leading-relaxed block"
                  />
                </div>
              ))}
            </div>
          </Reveal>

          {/* How Our Regular Program Works (editable schedule) */}
          <Reveal className="mt-20 pt-14 border-t border-neutral-200">
            <div className="max-w-2xl mx-auto text-center">
              <EditableText
                as="h3"
                value={content.regularProgram.sectionTitle}
                inlineEditEnabled={canInlineEdit}
                onSave={(v) =>
                  persistSectionKey('regularProgram', {
                    ...content.regularProgram,
                    sectionTitle: v,
                  })
                }
                className="text-2xl font-bold block"
              />
              <EditableText
                as="p"
                value={content.regularProgram.sectionSubtitle}
                multiline
                inlineEditEnabled={canInlineEdit}
                onSave={(v) =>
                  persistSectionKey('regularProgram', {
                    ...content.regularProgram,
                    sectionSubtitle: v,
                  })
                }
                className="mt-2.5 text-sm text-neutral-600 leading-relaxed block"
              />
            </div>

            <div className="mt-9 max-w-3xl mx-auto divide-y divide-neutral-200 border-y border-neutral-200">
              {content.regularProgram.steps.map((step, idx) => (
                <div
                  key={step.id}
                  className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                >
                  <EditableText
                    as="p"
                    value={step.time}
                    inlineEditEnabled={canInlineEdit}
                    onSave={(v) => {
                      const next = [...content.regularProgram.steps];
                      next[idx] = { ...step, time: v };
                      persistSectionKey('regularProgram', {
                        ...content.regularProgram,
                        steps: next,
                      });
                    }}
                    className="sm:col-span-3 text-xs font-bold tabular-nums block text-[var(--occ-accent)]"
                  />
                  <EditableText
                    as="p"
                    value={step.title}
                    inlineEditEnabled={canInlineEdit}
                    onSave={(v) => {
                      const next = [...content.regularProgram.steps];
                      next[idx] = { ...step, title: v };
                      persistSectionKey('regularProgram', {
                        ...content.regularProgram,
                        steps: next,
                      });
                    }}
                    className="sm:col-span-4 text-sm font-semibold text-[#212B24] block"
                  />
                  <EditableText
                    as="p"
                    value={step.detail}
                    multiline
                    inlineEditEnabled={canInlineEdit}
                    onSave={(v) => {
                      const next = [...content.regularProgram.steps];
                      next[idx] = { ...step, detail: v };
                      persistSectionKey('regularProgram', {
                        ...content.regularProgram,
                        steps: next,
                      });
                    }}
                    className="sm:col-span-5 text-xs text-neutral-600 leading-relaxed block"
                  />
                </div>
              ))}
            </div>
          </Reveal>
          </div>
        </section>

        {/* 5. OUR BELOVED ELDERLY PASTORS */}
        <section
          id="pastors"
          className="relative overflow-hidden py-16 sm:py-20 text-white scroll-mt-14 lg:scroll-mt-0"
          style={{ backgroundColor: 'var(--occ-band-bg)' }}
        >
          {/* Translucent blurred photo backdrop (editable in Developer Dashboard) */}
          {content.pastors.bgImage && (
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
              <img
                src={content.pastors.bgImage}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center scale-110 blur-[5px] opacity-40"
              />
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{ backgroundColor: 'var(--occ-band-overlay)' }}
          />
          <SanctuaryPattern tone="dark" variant="arches" />
          <CrossWatermark position="top-left" tone="dark" size="lg" />
          <CrossWatermark position="bottom-right" tone="dark" size="md" />
          <AmbientBlobs variant="band" />
          <OccasionCanvas
            theme={content.theme}
            density={isWomensMonth ? 26 : 16}
            className="absolute inset-0 w-full h-full z-[1] opacity-55"
          />
          <Reveal className="relative z-10 max-w-5xl mx-auto px-6">
            <div className="max-w-2xl mx-auto text-center">
              <EditableText
                as="h2"
                value={content.pastors.sectionTitle}
                inlineEditEnabled={canInlineEdit}
                onSave={(v) =>
                  persistSectionKey('pastors', {
                    ...content.pastors,
                    sectionTitle: v,
                  })
                }
                className="text-2xl sm:text-3xl font-bold block"
              />
              <SectionDivider tone="dark" />
              <EditableText
                as="p"
                value={content.pastors.sectionSubtitle}
                multiline
                inlineEditEnabled={canInlineEdit}
                onSave={(v) =>
                  persistSectionKey('pastors', {
                    ...content.pastors,
                    sectionSubtitle: v,
                  })
                }
                className="mt-2 text-sm text-white/85 leading-relaxed block"
              />
            </div>

            <div className="mt-12 flex flex-wrap justify-center gap-7">
              {content.pastors.items.map((pastor, idx) => (
                <div
                  key={pastor.id}
                  className="w-full md:w-[calc(50%-0.875rem)] lg:w-[calc(33.333%-1.17rem)] group flex flex-col"
                >
                  <SafeImage
                    src={pastor.image}
                    alt={pastor.name}
                    fallbackTitle={pastor.name}
                    className="aspect-[4/3] w-full rounded-[2px]"
                    imgClassName="object-cover object-center group-hover:scale-[1.03]"
                  />
                  <EditableText
                    as="h3"
                    value={pastor.name}
                    inlineEditEnabled={canInlineEdit}
                    onSave={(v) => {
                      const next = [...content.pastors.items];
                      next[idx] = { ...pastor, name: v };
                      persistSectionKey('pastors', { ...content.pastors, items: next });
                    }}
                    className="mt-4 text-base font-bold text-white block"
                  />
                  <p className="mt-0.5 text-xs text-white/80">
                    <EditableText
                      value={pastor.role}
                      inlineEditEnabled={canInlineEdit}
                      onSave={(v) => {
                        const next = [...content.pastors.items];
                        next[idx] = { ...pastor, role: v };
                        persistSectionKey('pastors', { ...content.pastors, items: next });
                      }}
                    />{' '}
                    ·{' '}
                    <EditableText
                      value={pastor.years}
                      inlineEditEnabled={canInlineEdit}
                      onSave={(v) => {
                        const next = [...content.pastors.items];
                        next[idx] = { ...pastor, years: v };
                        persistSectionKey('pastors', { ...content.pastors, items: next });
                      }}
                    />
                  </p>
                  <EditableText
                    as="p"
                    value={pastor.bio}
                    multiline
                    inlineEditEnabled={canInlineEdit}
                    onSave={(v) => {
                      const next = [...content.pastors.items];
                      next[idx] = { ...pastor, bio: v };
                      persistSectionKey('pastors', { ...content.pastors, items: next });
                    }}
                    className="mt-2.5 text-xs text-white/85 leading-relaxed block"
                  />
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* 6. PAST EVENTS (e.g. Kababaihan Fellowship) */}
        <section
          id="past-events"
          className="relative overflow-hidden py-20 sm:py-24 scroll-mt-14 lg:scroll-mt-0"
        >
          <CrossWatermark position="top-right" size="md" />
          <Reveal className="relative z-10 max-w-5xl mx-auto px-6">
            <div className="max-w-2xl mx-auto text-center">
              <EditableText
                as="h2"
                value={content.pastEvents.sectionTitle}
                inlineEditEnabled={canInlineEdit}
                onSave={(v) =>
                  persistSectionKey('pastEvents', {
                    ...content.pastEvents,
                    sectionTitle: v,
                  })
                }
                className="text-2xl sm:text-3xl font-bold block"
              />
              <SectionDivider />
              <EditableText
                as="p"
                value={content.pastEvents.sectionSubtitle}
                multiline
                inlineEditEnabled={canInlineEdit}
                onSave={(v) =>
                  persistSectionKey('pastEvents', {
                    ...content.pastEvents,
                    sectionSubtitle: v,
                  })
                }
                className="mt-2 text-sm text-neutral-600 leading-relaxed block"
              />
            </div>

            <div className="mt-10 flex flex-wrap justify-center gap-7">
              {content.pastEvents.items.map((item, idx) => (
                <article
                  key={item.id}
                  className="w-full md:w-[calc(50%-0.875rem)] lg:w-[calc(33.333%-1.17rem)] group flex flex-col"
                >
                  <div
                    role={canInlineEdit ? undefined : 'button'}
                    tabIndex={canInlineEdit ? undefined : 0}
                    onClick={() => !canInlineEdit && setActiveEvent(item)}
                    onKeyDown={(e) => {
                      if (!canInlineEdit && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        setActiveEvent(item);
                      }
                    }}
                    className={`text-left flex flex-col h-full ${
                      canInlineEdit ? '' : 'cursor-pointer'
                    }`}
                  >
                    <SafeImage
                      src={item.image}
                      alt={item.title}
                      className="aspect-[16/10] w-full rounded-[2px]"
                      imgClassName="object-cover object-center group-hover:scale-[1.04]"
                    />
                    <p className="mt-3 text-[11px] text-neutral-500 tabular-nums">
                      {item.date} · {item.location}
                    </p>
                    <EditableText
                      as="h3"
                      value={item.title}
                      inlineEditEnabled={canInlineEdit}
                      onSave={(v) => {
                        const next = [...content.pastEvents.items];
                        next[idx] = { ...item, title: v };
                        persistSectionKey('pastEvents', {
                          ...content.pastEvents,
                          items: next,
                        });
                      }}
                      className="mt-1 text-sm font-bold text-[#212B24] group-hover:underline underline-offset-2 block"
                    />
                    <EditableText
                      as="p"
                      value={item.description}
                      multiline
                      inlineEditEnabled={canInlineEdit}
                      onSave={(v) => {
                        const next = [...content.pastEvents.items];
                        next[idx] = { ...item, description: v };
                        persistSectionKey('pastEvents', {
                          ...content.pastEvents,
                          items: next,
                        });
                      }}
                      className="mt-2 text-xs text-neutral-600 leading-relaxed line-clamp-3 flex-1 block"
                    />
                  </div>
                </article>
              ))}
            </div>
          </Reveal>
        </section>

        {/* 7. UPCOMING EVENTS */}
        <section
          id="upcoming-events"
          className="relative overflow-hidden py-16 sm:py-20 scroll-mt-14 lg:scroll-mt-0"
          style={{
            backgroundColor: 'var(--occ-soft-bg)',
            borderTop: '1px solid var(--occ-soft-border)',
            borderBottom: '1px solid var(--occ-soft-border)',
          }}
        >
          <SanctuaryPattern variant="crosses" />
          <Reveal className="relative z-10 max-w-5xl mx-auto px-6">
            <div className="max-w-2xl mx-auto text-center">
              <EditableText
                as="h2"
                value={content.upcomingEvents.sectionTitle}
                inlineEditEnabled={canInlineEdit}
                onSave={(v) =>
                  persistSectionKey('upcomingEvents', {
                    ...content.upcomingEvents,
                    sectionTitle: v,
                  })
                }
                className="text-2xl sm:text-3xl font-bold block"
              />
              <SectionDivider />
              <EditableText
                as="p"
                value={content.upcomingEvents.sectionSubtitle}
                multiline
                inlineEditEnabled={canInlineEdit}
                onSave={(v) =>
                  persistSectionKey('upcomingEvents', {
                    ...content.upcomingEvents,
                    sectionSubtitle: v,
                  })
                }
                className="mt-2 text-sm text-neutral-600 leading-relaxed block"
              />
            </div>

            <div className="mt-10 flex flex-wrap justify-center gap-7">
              {content.upcomingEvents.items.map((item, idx) => (
                <article
                  key={item.id}
                  className="w-full md:w-[calc(50%-0.875rem)] lg:w-[calc(33.333%-1.17rem)] group flex flex-col"
                >
                  <div
                    role={canInlineEdit ? undefined : 'button'}
                    tabIndex={canInlineEdit ? undefined : 0}
                    onClick={() => !canInlineEdit && setActiveEvent(item)}
                    onKeyDown={(e) => {
                      if (!canInlineEdit && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        setActiveEvent(item);
                      }
                    }}
                    className={`text-left flex flex-col h-full ${
                      canInlineEdit ? '' : 'cursor-pointer'
                    }`}
                  >
                    <SafeImage
                      src={item.image}
                      alt={item.title}
                      className="aspect-[16/10] w-full rounded-[2px]"
                      imgClassName="object-cover object-center group-hover:scale-[1.04]"
                    />
                    <p
                      className="mt-3 text-[11px] font-semibold tabular-nums"
                      style={{ color: 'var(--occ-accent)' }}
                    >
                      {item.date} · {item.location}
                    </p>
                    <EditableText
                      as="h3"
                      value={item.title}
                      inlineEditEnabled={canInlineEdit}
                      onSave={(v) => {
                        const next = [...content.upcomingEvents.items];
                        next[idx] = { ...item, title: v };
                        persistSectionKey('upcomingEvents', {
                          ...content.upcomingEvents,
                          items: next,
                        });
                      }}
                      className="mt-1 text-sm font-bold text-[#212B24] group-hover:underline underline-offset-2 block"
                    />
                    <EditableText
                      as="p"
                      value={item.description}
                      multiline
                      inlineEditEnabled={canInlineEdit}
                      onSave={(v) => {
                        const next = [...content.upcomingEvents.items];
                        next[idx] = { ...item, description: v };
                        persistSectionKey('upcomingEvents', {
                          ...content.upcomingEvents,
                          items: next,
                        });
                      }}
                      className="mt-2 text-xs text-neutral-600 leading-relaxed line-clamp-3 flex-1 block"
                    />
                  </div>
                </article>
              ))}
            </div>
          </Reveal>
        </section>

        {/* 8. OTHER CHURCH OF CHRIST SUBORDINATES */}
        <section
          id="subordinates"
          className="relative overflow-hidden py-20 sm:py-24 scroll-mt-14 lg:scroll-mt-0"
        >
          <CrossWatermark position="bottom-left" size="md" />
          <Reveal className="relative z-10 max-w-5xl mx-auto px-6">
            <div className="max-w-2xl mx-auto text-center">
              <EditableText
                as="h2"
                value={content.subordinates.sectionTitle}
                inlineEditEnabled={canInlineEdit}
                onSave={(v) =>
                  persistSectionKey('subordinates', {
                    ...content.subordinates,
                    sectionTitle: v,
                  })
                }
                className="text-2xl sm:text-3xl font-bold block"
              />
              <SectionDivider />
              <EditableText
                as="p"
                value={content.subordinates.sectionSubtitle}
                multiline
                inlineEditEnabled={canInlineEdit}
                onSave={(v) =>
                  persistSectionKey('subordinates', {
                    ...content.subordinates,
                    sectionSubtitle: v,
                  })
                }
                className="mt-2 text-sm text-neutral-600 leading-relaxed block"
              />
            </div>

            <div className="mt-10 flex flex-wrap justify-center gap-6">
              {content.subordinates.items.map((church, idx) => (
                <div
                  key={church.id}
                  className="w-full sm:w-[calc(50%-0.75rem)] rounded-sm border border-neutral-200 bg-white overflow-hidden"
                >
                  {church.image && (
                    <SafeImage
                      src={church.image}
                      alt={church.title}
                      className="aspect-[16/8] w-full"
                    />
                  )}
                  <div className="p-6">
                    <p
                      className="text-xs font-semibold"
                      style={{ color: 'var(--occ-accent)' }}
                    >
                      {church.subtitle} · {church.location}
                    </p>
                    <EditableText
                      as="h3"
                      value={church.title}
                      inlineEditEnabled={canInlineEdit}
                      onSave={(v) => {
                        const next = [...content.subordinates.items];
                        next[idx] = { ...church, title: v };
                        persistSectionKey('subordinates', {
                          ...content.subordinates,
                          items: next,
                        });
                      }}
                      className="mt-1.5 text-base font-bold text-[#212B24] block"
                    />
                    <EditableText
                      as="p"
                      value={church.description}
                      multiline
                      inlineEditEnabled={canInlineEdit}
                      onSave={(v) => {
                        const next = [...content.subordinates.items];
                        next[idx] = { ...church, description: v };
                        persistSectionKey('subordinates', {
                          ...content.subordinates,
                          items: next,
                        });
                      }}
                      className="mt-2 text-xs text-neutral-600 leading-relaxed block"
                    />
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* 9. PHOTOS */}
        <section
          id="photos"
          className="relative overflow-hidden py-16 sm:py-20 bg-[#FAFBF9] border-t border-neutral-200 scroll-mt-14 lg:scroll-mt-0"
        >
          <SanctuaryPattern variant="arches" />
          <Reveal className="relative z-10 max-w-5xl mx-auto px-6">
            <div className="max-w-2xl mx-auto text-center">
              <EditableText
                as="h2"
                value={content.photos.sectionTitle}
                inlineEditEnabled={canInlineEdit}
                onSave={(v) =>
                  persistSectionKey('photos', {
                    ...content.photos,
                    sectionTitle: v,
                  })
                }
                className="text-2xl sm:text-3xl font-bold block"
              />
              <SectionDivider />
              <EditableText
                as="p"
                value={content.photos.sectionSubtitle}
                multiline
                inlineEditEnabled={canInlineEdit}
                onSave={(v) =>
                  persistSectionKey('photos', {
                    ...content.photos,
                    sectionSubtitle: v,
                  })
                }
                className="mt-2 text-sm text-neutral-600 leading-relaxed block"
              />
            </div>

            <div className="mt-10 flex flex-wrap justify-center gap-5">
              {content.photos.items.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActivePhoto(photo)}
                  className="w-full sm:w-[calc(50%-0.625rem)] md:w-[calc(33.333%-0.84rem)] group text-left cursor-pointer"
                >
                  <SafeImage
                    src={photo.src}
                    alt={photo.caption}
                    className="aspect-[4/3] w-full rounded-[2px]"
                    imgClassName="object-cover object-center group-hover:scale-[1.04]"
                  />
                  <p className="mt-2 text-xs text-neutral-600">{photo.caption}</p>
                </button>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Google AdSense Lower-Page Banner */}
        <AdSenseBanner
          enabled={content.adsense.enabled}
          publisherId={content.adsense.publisherId}
          slotId={content.adsense.lowerSlot}
          showPlaceholder={content.adsense.showPlaceholder}
        />

        {/* 10. DONATION (Clean "Want to support?" button opening QR & Facebook details modal) */}
        <section
          id="donation"
          className="relative overflow-hidden py-20 sm:py-24 scroll-mt-14 lg:scroll-mt-0 text-center"
        >
          <CrossWatermark position="center" size="lg" className="opacity-[0.05]" />
          <Reveal className="relative z-10 max-w-3xl mx-auto px-6">
            <EditableText
              as="h2"
              value={content.donation.sectionTitle}
              inlineEditEnabled={canInlineEdit}
              onSave={(v) =>
                persistSectionKey('donation', {
                  ...content.donation,
                  sectionTitle: v,
                })
              }
              className="text-2xl sm:text-3xl font-bold block"
            />
            <SectionDivider />
            <EditableText
              as="p"
              value={content.donation.sectionSubtitle}
              multiline
              inlineEditEnabled={canInlineEdit}
              onSave={(v) =>
                persistSectionKey('donation', {
                  ...content.donation,
                  sectionSubtitle: v,
                })
              }
              className="mt-2 text-sm text-neutral-600 leading-relaxed block"
            />
            <EditableText
              as="p"
              value={stripKjv(content.donation.scripture)}
              multiline
              inlineEditEnabled={canInlineEdit}
              onSave={(v) =>
                persistSectionKey('donation', {
                  ...content.donation,
                  scripture: stripKjv(v),
                })
              }
              className="mt-4 text-sm sm:text-[15px] italic text-neutral-600 leading-relaxed block"
            />

            <div className="mt-8">
              <button
                type="button"
                onClick={() => setSupportOpen(true)}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-sm text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity cursor-pointer"
                style={{ backgroundColor: 'var(--occ-accent)' }}
              >
                <Heart className="w-4 h-4 fill-current" aria-hidden="true" />
                {content.donation.buttonLabel || 'Want to support?'}
              </button>
            </div>
          </Reveal>
        </section>

        {/* 11. LOCATION & CONTACT (Live Interactive Google Maps + Directions Button) */}
        <section
          id="location"
          className="relative overflow-hidden py-16 sm:py-20 scroll-mt-14 lg:scroll-mt-0"
          style={{
            backgroundColor: 'var(--occ-soft-bg)',
            borderTop: '1px solid var(--occ-soft-border)',
          }}
        >
          <SanctuaryPattern variant="crosses" />
          <Reveal className="relative z-10 max-w-5xl mx-auto px-6">
            <div className="max-w-2xl mx-auto text-center">
              <EditableText
                as="h2"
                value={content.location.sectionTitle}
                inlineEditEnabled={canInlineEdit}
                onSave={(v) =>
                  persistSectionKey('location', {
                    ...content.location,
                    sectionTitle: v,
                  })
                }
                className="text-2xl sm:text-3xl font-bold block"
              />
              <SectionDivider />
              <EditableText
                as="p"
                value={content.location.sectionSubtitle}
                multiline
                inlineEditEnabled={canInlineEdit}
                onSave={(v) =>
                  persistSectionKey('location', {
                    ...content.location,
                    sectionSubtitle: v,
                  })
                }
                className="mt-2 text-sm text-neutral-600 leading-relaxed block"
              />
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-5 bg-white border border-neutral-200 rounded-sm p-6 space-y-4 text-sm text-neutral-700">
                <div className="flex items-start gap-3">
                  <MapPin
                    className="w-4 h-4 mt-0.5 shrink-0"
                    style={{ color: 'var(--occ-accent)' }}
                    aria-hidden="true"
                  />
                  <div>
                    <EditableText
                      value={content.location.address
                        .replace(/\s*\(update exact street in dashboard\)\s*/gi, ' ')
                        .trim()}
                      inlineEditEnabled={canInlineEdit}
                      onSave={(v) =>
                        persistSectionKey('location', {
                          ...content.location,
                          address: v,
                        })
                      }
                      className="font-medium block"
                    />
                    <EditableText
                      value={content.location.landmark}
                      inlineEditEnabled={canInlineEdit}
                      onSave={(v) =>
                        persistSectionKey('location', {
                          ...content.location,
                          landmark: v,
                        })
                      }
                      className="text-xs text-neutral-500 mt-0.5 block"
                    />
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock
                    className="w-4 h-4 mt-0.5 shrink-0"
                    style={{ color: 'var(--occ-accent)' }}
                    aria-hidden="true"
                  />
                  <EditableText
                    value={content.location.hours}
                    inlineEditEnabled={canInlineEdit}
                    onSave={(v) =>
                      persistSectionKey('location', { ...content.location, hours: v })
                    }
                    className="text-xs tabular-nums"
                  />
                </div>

                <div className="flex items-start gap-3">
                  <Phone
                    className="w-4 h-4 mt-0.5 shrink-0"
                    style={{ color: 'var(--occ-accent)' }}
                    aria-hidden="true"
                  />
                  <EditableText
                    value={content.location.phone}
                    inlineEditEnabled={canInlineEdit}
                    onSave={(v) =>
                      persistSectionKey('location', { ...content.location, phone: v })
                    }
                    className="text-xs tabular-nums"
                  />
                </div>

                <div className="flex items-start gap-3">
                  <Mail
                    className="w-4 h-4 mt-0.5 shrink-0"
                    style={{ color: 'var(--occ-accent)' }}
                    aria-hidden="true"
                  />
                  <EditableText
                    value={content.location.email}
                    inlineEditEnabled={canInlineEdit}
                    onSave={(v) =>
                      persistSectionKey('location', { ...content.location, email: v })
                    }
                    className="text-xs break-all"
                  />
                </div>

                {locationFbUrl && (
                  <div className="pt-2 border-t border-neutral-100">
                    <a
                      href={locationFbUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm text-xs font-semibold text-white hover:opacity-90 transition-opacity"
                      style={{ backgroundColor: 'var(--occ-accent)' }}
                    >
                      {content.location.facebookLabel || 'Visit Our Facebook Page'}
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </div>

              <div className="md:col-span-7">
                <ChurchMap
                  churchName={content.brand.name}
                  address={content.location.address}
                  logoUrl={content.brand.logoUrl}
                  lat={content.location.lat}
                  lng={content.location.lng}
                  zoom={content.location.zoom}
                  googleMapsUrl={content.location.googleMapsUrl}
                  theme={content.theme}
                />
              </div>
            </div>
          </Reveal>
        </section>

        {/* Footer with Translucent Photo Backdrop & Permanent Bible Verse */}
        <footer
          className="relative overflow-hidden mt-auto text-white py-9 px-6 text-center"
          style={{ backgroundColor: 'var(--occ-band-bg)' }}
        >
          {content.footer.bgImage && (
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
              <img
                src={content.footer.bgImage}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center scale-110 blur-[5px] opacity-40"
              />
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{ backgroundColor: 'var(--occ-band-overlay)' }}
          />
          <SanctuaryPattern tone="dark" variant="crosses" />

          <div className="relative z-10 max-w-2xl mx-auto">
            <SectionDivider tone="dark" className="mt-0 mb-3.5" />
            <EditableText
              as="p"
              value={content.footer.copyright}
              inlineEditEnabled={canInlineEdit}
              onSave={(v) =>
                persistSectionKey('footer', { ...content.footer, copyright: v })
              }
              className="text-xs sm:text-[13px] font-semibold tracking-wide block"
            />
            <p className="mt-2.5 text-sm sm:text-base text-white/95 font-normal italic leading-relaxed">
              “{content.footer.permanentVerse}”
              {stripKjv(content.footer.permanentVerseRef) && (
                <span className="not-italic font-semibold text-white">
                  {' '}
                  — {stripKjv(content.footer.permanentVerseRef)}
                </span>
              )}
            </p>
          </div>
        </footer>
      </main>

      {/* "Want to support?" Donation Modal (GCash QR, Giving Details, Press-Only Facebook Link) */}
      {supportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px] animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="support-modal-title"
          onMouseDown={(e) => {
            modalBackdropDownRef.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget && modalBackdropDownRef.current) {
              setSupportOpen(false);
            }
            modalBackdropDownRef.current = false;
          }}
        >
          <div
            className="bg-white w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-sm shadow-2xl animate-modal-enter"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div
              className="px-6 py-4 border-b flex items-center justify-between gap-4"
              style={{
                backgroundColor: 'var(--occ-soft-bg)',
                borderColor: 'var(--occ-soft-border)',
              }}
            >
              <h3
                id="support-modal-title"
                className="text-base font-bold"
                style={{ color: 'var(--occ-sidebar-heading)' }}
              >
                {content.donation.modalTitle || 'Support Noveleta Church Of Christ'}
              </h3>
              <button
                type="button"
                onClick={() => setSupportOpen(false)}
                aria-label="Close support details"
                className="p-1 rounded text-neutral-500 hover:bg-black/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-xs text-neutral-600 leading-relaxed text-center">
                {content.donation.modalIntro}
              </p>

              {/* GCash / Maya / InstaPay QR Codes (centered for any count) */}
              {content.donation.qrCodes.length > 0 && (
                <div className="flex flex-wrap justify-center gap-4">
                  {content.donation.qrCodes.map((qr) => (
                    <div
                      key={qr.id}
                      className="w-full sm:w-[210px] p-4 border border-neutral-200 rounded-sm bg-[#FAFBF9] text-center space-y-2"
                    >
                      <p
                        className="text-xs font-bold uppercase tracking-wide"
                        style={{ color: 'var(--occ-accent)' }}
                      >
                        {qr.label}
                      </p>
                      {qr.qrImage ? (
                        <img
                          src={qr.qrImage}
                          alt={`${qr.label} QR code`}
                          className="w-40 h-40 mx-auto object-contain rounded-sm border border-neutral-200 bg-white p-1"
                        />
                      ) : (
                        <div className="w-40 h-40 mx-auto rounded-sm border border-dashed border-neutral-300 bg-white flex items-center justify-center p-3 text-[11px] text-neutral-400">
                          Upload {qr.label} QR in Developer Dashboard
                        </div>
                      )}
                      <p className="text-xs font-semibold text-[#212B24]">
                        {qr.accountName}
                      </p>
                      {qr.accountNumber && (
                        <p className="text-xs text-neutral-600 tabular-nums">
                          {qr.accountNumber}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Press-only Facebook Link Button */}
              {donationFbUrl && (
                <div className="pt-2 text-center">
                  <a
                    href={donationFbUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-xs font-semibold text-white hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: 'var(--occ-accent)' }}
                  >
                    {content.donation.facebookLabel || 'Message us on Facebook'}
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}

              <p className="text-[11px] text-neutral-500 text-center">
                {content.donation.note}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Event Detail Modal */}
      {activeEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px] animate-fade-in"
          role="dialog"
          aria-modal="true"
          onMouseDown={(e) => {
            modalBackdropDownRef.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget && modalBackdropDownRef.current) {
              setActiveEvent(null);
            }
            modalBackdropDownRef.current = false;
          }}
        >
          <div
            className="bg-white w-full max-w-lg rounded-sm overflow-hidden shadow-2xl animate-modal-enter"
            onMouseDown={(e) => e.stopPropagation()}
          >
            {activeEvent.image && (
              <SafeImage
                src={activeEvent.image}
                alt={activeEvent.title}
                className="aspect-[16/9] w-full"
              />
            )}
            <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p
                    className="text-xs font-semibold tabular-nums"
                    style={{ color: 'var(--occ-accent)' }}
                  >
                    {activeEvent.date} · {activeEvent.location}
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-[#212B24]">
                    {activeEvent.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveEvent(null)}
                  aria-label="Close event details"
                  className="p-1 rounded text-neutral-500 hover:bg-neutral-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="mt-3 text-sm text-neutral-600 leading-relaxed">
                {activeEvent.description}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Photo Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-[2px] animate-fade-in"
          role="dialog"
          aria-modal="true"
          onMouseDown={(e) => {
            modalBackdropDownRef.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget && modalBackdropDownRef.current) {
              setActivePhoto(null);
            }
            modalBackdropDownRef.current = false;
          }}
        >
          <div
            className="max-w-3xl w-full animate-modal-enter"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <img
              src={activePhoto.src}
              alt={activePhoto.caption}
              referrerPolicy="no-referrer"
              className="w-full max-h-[80vh] object-contain rounded-sm"
            />
            <div className="mt-3 flex items-center justify-between text-white text-sm">
              <span>{activePhoto.caption}</span>
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                className="text-xs underline cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Secret Developer Dashboard (Ctrl + Alt + Shift + D, any order) */}
      <DeveloperDashboard
        open={dashOpen}
        onClose={() => setDashOpen(false)}
        content={content}
        token={adminToken}
        onSetToken={setAdminToken}
        onContentChange={setContent}
        inlineEditEnabled={inlineEditEnabled}
        onToggleInlineEdit={setInlineEditEnabled}
      />
    </div>
  );
}
