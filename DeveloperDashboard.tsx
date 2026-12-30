import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Lock, LogOut, Plus, RotateCcw, Save, Trash2, X } from 'lucide-react';
import {
  OCCASION_THEMES,
  type OccasionThemeId,
  type SiteKVContent,
} from '../data/defaultContent';
import { ImageUploader } from './ImageUploader';

interface DeveloperDashboardProps {
  open: boolean;
  onClose: () => void;
  content: SiteKVContent;
  token: string | null;
  onSetToken: (token: string | null) => void;
  onContentChange: (next: SiteKVContent) => void;
  inlineEditEnabled: boolean;
  onToggleInlineEdit: (enabled: boolean) => void;
}

type DashTab = 'theme' | 'hero' | 'lists' | 'donation' | 'map' | 'verseAds' | 'kv';
type ListSectionKey =
  | 'background'
  | 'special'
  | 'services'
  | 'regularProgram'
  | 'pastors'
  | 'pastEvents'
  | 'upcomingEvents'
  | 'subordinates'
  | 'photos';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

const LIST_LABELS: { id: ListSectionKey; label: string }[] = [
  { id: 'background', label: 'Vision & Mission' },
  { id: 'special', label: "What's Special" },
  { id: 'services', label: 'Services' },
  { id: 'regularProgram', label: 'Regular Program' },
  { id: 'pastors', label: 'Elderly Pastors' },
  { id: 'pastEvents', label: 'Past Events' },
  { id: 'upcomingEvents', label: 'Upcoming Events' },
  { id: 'subordinates', label: 'Subordinates' },
  { id: 'photos', label: 'Photos Gallery' },
];

export function DeveloperDashboard({
  open,
  onClose,
  content,
  token,
  onSetToken,
  onContentChange,
  inlineEditEnabled,
  onToggleInlineEdit,
}: DeveloperDashboardProps) {
  const [authStatus, setAuthStatus] = useState<{
    envConfigured: boolean;
    claimed: boolean;
    needsFirstRunSetup: boolean;
  } | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<DashTab>('theme');
  const [listSection, setListSection] = useState<ListSectionKey>('regularProgram');
  const [draft, setDraft] = useState<SiteKVContent>(content);
  const [rawJson, setRawJson] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);

  // Prevents closing the modal when a user drags to select text and releases on the backdrop
  const backdropMouseDownRef = useRef(false);

  useEffect(() => {
    setDraft(content);
    setRawJson(JSON.stringify(content, null, 2));
  }, [content, open]);

  useEffect(() => {
    if (!open || token) return;
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data) => setAuthStatus(data))
      .catch(() => setAuthError('Unable to reach server authentication status.'));
  }, [open, token]);

  if (!open) return null;

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (authStatus?.needsFirstRunSetup) {
      if (password.length < 8) {
        setAuthError('Please choose a password of at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
      setAuthLoading(true);
      try {
        const res = await fetch('/api/admin/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Setup failed');
        onSetToken(data.token);
        setPassword('');
        setConfirmPassword('');
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Setup failed.');
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Sign in failed');
      onSetToken(data.token);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Incorrect password.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    onSetToken(null);
    onToggleInlineEdit(false);
  };

  const saveBulk = async (nextContent: SiteKVContent) => {
    if (!token) return;
    setSaving(true);
    setSaveError('');
    setSaveMessage('');
    try {
      const res = await fetch('/api/kv/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: nextContent }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save changes.');
      onContentChange(data.content);
      setSaveMessage('Saved globally to KV namespace.');
      setTimeout(() => setSaveMessage(''), 2500);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const saveThemeImmediately = async (themeId: OccasionThemeId) => {
    const next = { ...draft, theme: themeId };
    setDraft(next);
    if (!token) return;
    try {
      const res = await fetch('/api/kv/theme', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ value: themeId }),
      });
      const data = await res.json();
      if (res.ok) {
        onContentChange(data.content);
        setSaveMessage(`Theme updated to ${OCCASION_THEMES[themeId].name}.`);
        setTimeout(() => setSaveMessage(''), 2500);
      }
    } catch {
      setSaveError('Failed to save theme.');
    }
  };

  const handleSaveRawJson = async () => {
    try {
      const parsed = JSON.parse(rawJson) as SiteKVContent;
      await saveBulk(parsed);
    } catch {
      setSaveError('Invalid JSON format. Please check brackets and commas.');
    }
  };

  const handleResetAll = async () => {
    if (!token) return;
    setSaving(true);
    setSaveError('');
    try {
      const res = await fetch('/api/kv/reset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Reset failed.');
      onContentChange(data.content);
      setSaveMessage('Restored default church content.');
      setTimeout(() => setSaveMessage(''), 2500);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Reset failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/55 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dev-dashboard-title"
      onMouseDown={(e) => {
        backdropMouseDownRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && backdropMouseDownRef.current) {
          onClose();
        }
        backdropMouseDownRef.current = false;
      }}
    >
      <div
        className="bg-white w-full max-w-5xl max-h-[92vh] flex flex-col rounded-sm border border-neutral-200 shadow-2xl overflow-hidden animate-modal-enter"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div
          className="px-5 py-3.5 border-b flex items-center justify-between gap-4"
          style={{
            backgroundColor: 'var(--occ-sidebar-bg)',
            borderColor: 'var(--occ-sidebar-border)',
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Lock
              className="w-4 h-4 shrink-0"
              style={{ color: 'var(--occ-accent)' }}
              aria-hidden="true"
            />
            <h2
              id="dev-dashboard-title"
              className="text-sm font-bold truncate"
              style={{ color: 'var(--occ-sidebar-heading)' }}
            >
              Developer Dashboard · Global KV Editor
            </h2>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {token && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-neutral-900 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Lock
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close developer dashboard"
              className="p-1 rounded text-neutral-500 hover:bg-black/5 hover:text-neutral-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Auth Gate */}
        {!token ? (
          <form onSubmit={handleAuthSubmit} className="p-8 max-w-md mx-auto w-full space-y-4">
            <div className="text-center mb-2">
              <p
                className="text-xs font-semibold"
                style={{ color: 'var(--occ-accent)' }}
              >
                {authStatus?.needsFirstRunSetup ? 'First-Run Setup' : 'Protected Access'}
              </p>
              <h3 className="mt-1 text-xl font-bold text-neutral-900">
                {authStatus?.needsFirstRunSetup
                  ? 'Set your dashboard password'
                  : 'Unlock Developer Dashboard'}
              </h3>
              <p className="mt-1.5 text-xs text-neutral-600 leading-relaxed">
                {authStatus?.needsFirstRunSetup
                  ? 'Create an admin password (min. 8 characters). You can override this later via the ADMIN_PASSWORD secret.'
                  : 'Enter your dashboard password to edit content, attach photos, manage themes, and configure ads & maps.'}
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="p-3 bg-red-50 border border-red-200 text-xs text-red-700 rounded-sm"
              >
                {authError}
              </div>
            )}

            <label className="block">
              <span className="text-xs font-semibold text-neutral-700">Password</span>
              <input
                autoFocus
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
              />
            </label>

            {authStatus?.needsFirstRunSetup && (
              <label className="block">
                <span className="text-xs font-semibold text-neutral-700">
                  Confirm Password
                </span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
                />
              </label>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 px-4 text-xs font-semibold text-white rounded-sm hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
              style={{ backgroundColor: 'var(--occ-accent)' }}
            >
              {authLoading
                ? 'Verifying...'
                : authStatus?.needsFirstRunSetup
                ? 'Save Password & Unlock'
                : 'Unlock Dashboard'}
            </button>

            <p className="text-[11px] text-neutral-500 text-center pt-1">
              Shortcut: Ctrl + Alt + Shift + D (any press order)
            </p>
          </form>
        ) : (
          <>
            {/* Dashboard Tabs */}
            <div className="px-5 py-2.5 border-b border-neutral-200 bg-white flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    { id: 'theme', label: 'Themes' },
                    { id: 'hero', label: 'Logo & Hero' },
                    { id: 'lists', label: 'Sections & Photos' },
                    { id: 'donation', label: 'Donations & QR' },
                    { id: 'map', label: 'Map & Contact' },
                    { id: 'verseAds', label: 'Verse & Ads' },
                    { id: 'kv', label: 'Raw KV' },
                  ] as { id: DashTab; label: string }[]
                ).map((t) => {
                  const active = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTab(t.id)}
                      className="px-2.5 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer"
                      style={
                        active
                          ? { backgroundColor: 'var(--occ-accent)', color: '#FFFFFF' }
                          : { color: '#4B5563' }
                      }
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inlineEditEnabled}
                  onChange={(e) => onToggleInlineEdit(e.target.checked)}
                  style={{ accentColor: 'var(--occ-accent)' }}
                />
                Click-to-Edit
              </label>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
              {saveMessage && (
                <div
                  className="p-3 border text-xs rounded-sm flex items-center gap-2"
                  style={{
                    backgroundColor: 'var(--occ-soft-bg)',
                    borderColor: 'var(--occ-soft-border)',
                    color: 'var(--occ-sidebar-heading)',
                  }}
                >
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {saveMessage}
                </div>
              )}
              {saveError && (
                <div
                  role="alert"
                  className="p-3 bg-red-50 border border-red-200 text-xs text-red-700 rounded-sm"
                >
                  {saveError}
                </div>
              )}

              {/* TAB 1: OCCASION THEMES */}
              {tab === 'theme' && (
                <div>
                  <p className="text-sm font-bold text-neutral-900">
                    Choose Church Occasion Theme
                  </p>
                  <p className="text-xs text-neutral-600 mt-1">
                    Updates both the left navigation menu and main page colors, plus matching animated particles globally.
                  </p>
                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(Object.keys(OCCASION_THEMES) as OccasionThemeId[]).map((id) => {
                      const info = OCCASION_THEMES[id];
                      const active = draft.theme === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => saveThemeImmediately(id)}
                          className="text-left p-4 rounded-sm border transition-all cursor-pointer bg-white"
                          style={
                            active
                              ? {
                                  borderColor: info.accentHex,
                                  boxShadow: `0 0 0 1px ${info.accentHex}`,
                                  backgroundColor: info.softBgHex,
                                }
                              : { borderColor: '#E5E7EB' }
                          }
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="w-5 h-5 rounded-full shrink-0"
                              style={{ backgroundColor: info.swatch }}
                            />
                            {active && (
                              <span
                                className="text-[11px] font-semibold"
                                style={{ color: info.accentHex }}
                              >
                                Active
                              </span>
                            )}
                          </div>
                          <p className="mt-3 text-sm font-bold text-neutral-900">
                            {info.name}
                          </p>
                          <p className="mt-1 text-xs text-neutral-600 leading-relaxed">
                            {info.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 2: LOGO, BRAND & HERO */}
              {tab === 'hero' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <ImageUploader
                      label="Church Logo (Sidebar, Mobile Header & Map Pinpoint)"
                      value={draft.brand.logoUrl || ''}
                      token={token}
                      square
                      onChange={(url) =>
                        setDraft({ ...draft, brand: { ...draft.brand, logoUrl: url } })
                      }
                    />
                    <ImageUploader
                      label="Hero Banner Photo"
                      value={draft.hero.image}
                      token={token}
                      onChange={(url) =>
                        setDraft({ ...draft, hero: { ...draft.hero, image: url } })
                      }
                    />
                  </div>

                  {/* Translucent Blurred Backdrop Photos */}
                  <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-sm space-y-3">
                    <p className="text-xs font-bold text-neutral-800">
                      Translucent Blurred Background Photos
                    </p>
                    <p className="text-[11px] text-neutral-600">
                      Attach photos below so the left menu bar, Elderly Pastors band, and Footer show soft translucent imagery instead of flat solid color.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <ImageUploader
                        label="Left Menu Bar Backdrop"
                        compact
                        value={draft.brand.sidebarBgImage || ''}
                        token={token}
                        onChange={(url) =>
                          setDraft({
                            ...draft,
                            brand: { ...draft.brand, sidebarBgImage: url },
                          })
                        }
                      />
                      <ImageUploader
                        label="Elderly Pastors Backdrop"
                        compact
                        value={draft.pastors.bgImage || ''}
                        token={token}
                        onChange={(url) =>
                          setDraft({
                            ...draft,
                            pastors: { ...draft.pastors, bgImage: url },
                          })
                        }
                      />
                      <ImageUploader
                        label="Footer Backdrop"
                        compact
                        value={draft.footer.bgImage || ''}
                        token={token}
                        onChange={(url) =>
                          setDraft({
                            ...draft,
                            footer: { ...draft.footer, bgImage: url },
                          })
                        }
                      />
                    </div>
                  </div>

                  <label className="block">
                    <span className="text-xs font-semibold text-neutral-700">
                      Church Name
                    </span>
                    <input
                      type="text"
                      value={draft.brand.name}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          brand: { ...draft.brand, name: e.target.value },
                        })
                      }
                      className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
                    />
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="text-xs font-semibold text-neutral-700">
                        Hero Eyebrow
                      </span>
                      <input
                        type="text"
                        value={draft.hero.eyebrow}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            hero: { ...draft.hero, eyebrow: e.target.value },
                          })
                        }
                        className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-neutral-700">
                        Hero Heading
                      </span>
                      <input
                        type="text"
                        value={draft.hero.title}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            hero: { ...draft.hero, title: e.target.value },
                          })
                        }
                        className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-xs font-semibold text-neutral-700">
                      Hero Subtitle
                    </span>
                    <textarea
                      rows={2}
                      value={draft.hero.subtitle}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          hero: { ...draft.hero, subtitle: e.target.value },
                        })
                      }
                      className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-neutral-700">
                      Hero Scripture Line
                    </span>
                    <input
                      type="text"
                      value={draft.hero.scripture}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          hero: { ...draft.hero, scripture: e.target.value },
                        })
                      }
                      className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
                    />
                  </label>
                </div>
              )}

              {/* TAB 3: FULL ADD / REMOVE / PHOTO EDITORS FOR ALL SECTIONS */}
              {tab === 'lists' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap gap-1.5 pb-3 border-b border-neutral-200">
                    {LIST_LABELS.map((sec) => {
                      const active = listSection === sec.id;
                      return (
                        <button
                          key={sec.id}
                          type="button"
                          onClick={() => setListSection(sec.id)}
                          className="px-2.5 py-1 text-[11px] font-semibold rounded-sm border cursor-pointer transition-colors"
                          style={
                            active
                              ? {
                                  backgroundColor: 'var(--occ-accent)',
                                  borderColor: 'var(--occ-accent)',
                                  color: '#FFFFFF',
                                }
                              : { borderColor: '#D1D5DB', color: '#374151', backgroundColor: '#FFFFFF' }
                          }
                        >
                          {sec.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Vision & Mission */}
                  {listSection === 'background' && (
                    <div className="space-y-4">
                      <label className="block">
                        <span className="text-xs font-semibold text-neutral-700">Section Heading</span>
                        <input
                          type="text"
                          value={draft.background.sectionTitle}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              background: { ...draft.background, sectionTitle: e.target.value },
                            })
                          }
                          className="mt-1 w-full px-3 py-1.5 text-sm border border-neutral-300 rounded-sm"
                        />
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-neutral-50 border border-neutral-200 rounded-sm">
                        <div className="space-y-3">
                          <label className="block">
                            <span className="text-[11px] font-semibold text-neutral-700">Vision Heading</span>
                            <input
                              type="text"
                              value={draft.background.visionTitle}
                              onChange={(e) =>
                                setDraft({
                                  ...draft,
                                  background: { ...draft.background, visionTitle: e.target.value },
                                })
                              }
                              className="mt-1 w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                            />
                          </label>
                          <textarea
                            rows={2}
                            value={draft.background.visionParagraph1}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                background: { ...draft.background, visionParagraph1: e.target.value },
                              })
                            }
                            className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                          />
                          <textarea
                            rows={2}
                            value={draft.background.visionParagraph2}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                background: { ...draft.background, visionParagraph2: e.target.value },
                              })
                            }
                            className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                          />
                          <ImageUploader
                            label="Vision Photo"
                            value={draft.background.visionImage}
                            token={token}
                            onChange={(url) =>
                              setDraft({
                                ...draft,
                                background: { ...draft.background, visionImage: url },
                              })
                            }
                          />
                        </div>
                        <div className="space-y-3">
                          <label className="block">
                            <span className="text-[11px] font-semibold text-neutral-700">Mission Heading</span>
                            <input
                              type="text"
                              value={draft.background.missionTitle}
                              onChange={(e) =>
                                setDraft({
                                  ...draft,
                                  background: { ...draft.background, missionTitle: e.target.value },
                                })
                              }
                              className="mt-1 w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                            />
                          </label>
                          <input
                            type="text"
                            value={draft.background.missionIntro}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                background: { ...draft.background, missionIntro: e.target.value },
                              })
                            }
                            className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                          />
                          <ImageUploader
                            label="Mission Photo"
                            value={draft.background.missionImage}
                            token={token}
                            onChange={(url) =>
                              setDraft({
                                ...draft,
                                background: { ...draft.background, missionImage: url },
                              })
                            }
                          />
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-semibold text-neutral-700">
                                Mission Bullet Points ({draft.background.missionItems.length})
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft({
                                    ...draft,
                                    background: {
                                      ...draft.background,
                                      missionItems: [...draft.background.missionItems, 'New mission point'],
                                    },
                                  })
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                                style={{ color: 'var(--occ-accent)' }}
                              >
                                <Plus className="w-3 h-3" /> Add Bullet
                              </button>
                            </div>
                            {draft.background.missionItems.map((m, idx) => (
                              <div key={idx} className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={m}
                                  onChange={(e) => {
                                    const next = [...draft.background.missionItems];
                                    next[idx] = e.target.value;
                                    setDraft({
                                      ...draft,
                                      background: { ...draft.background, missionItems: next },
                                    });
                                  }}
                                  className="flex-1 px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                                />
                                <button
                                  type="button"
                                  aria-label="Remove bullet"
                                  onClick={() =>
                                    setDraft({
                                      ...draft,
                                      background: {
                                        ...draft.background,
                                        missionItems: draft.background.missionItems.filter(
                                          (_, i) => i !== idx
                                        ),
                                      },
                                    })
                                  }
                                  className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* What's Special */}
                  {listSection === 'special' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={draft.special.sectionTitle}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              special: { ...draft.special, sectionTitle: e.target.value },
                            })
                          }
                          placeholder="Section Heading"
                          className="px-3 py-1.5 text-sm border border-neutral-300 rounded-sm"
                        />
                        <input
                          type="text"
                          value={draft.special.sectionSubtitle}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              special: { ...draft.special, sectionSubtitle: e.target.value },
                            })
                          }
                          placeholder="Subtitle"
                          className="px-3 py-1.5 text-sm border border-neutral-300 rounded-sm"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            special: {
                              ...draft.special,
                              items: [
                                ...draft.special.items,
                                {
                                  id: makeId('sp'),
                                  title: 'New Highlight',
                                  description: 'Describe what makes our congregation special.',
                                  image: '',
                                },
                              ],
                            },
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white rounded-sm cursor-pointer"
                        style={{ backgroundColor: 'var(--occ-accent)' }}
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Highlight
                      </button>
                      <div className="space-y-3">
                        {draft.special.items.map((item, idx) => (
                          <div key={item.id} className="p-3 bg-neutral-50 border border-neutral-200 rounded-sm space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <input
                                type="text"
                                value={item.title}
                                onChange={(e) => {
                                  const next = [...draft.special.items];
                                  next[idx] = { ...item, title: e.target.value };
                                  setDraft({ ...draft, special: { ...draft.special, items: next } });
                                }}
                                className="flex-1 px-2.5 py-1.5 text-xs font-semibold border border-neutral-300 rounded-sm bg-white"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft({
                                    ...draft,
                                    special: {
                                      ...draft.special,
                                      items: draft.special.items.filter((_, i) => i !== idx),
                                    },
                                  })
                                }
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <textarea
                              rows={2}
                              value={item.description}
                              onChange={(e) => {
                                const next = [...draft.special.items];
                                next[idx] = { ...item, description: e.target.value };
                                setDraft({ ...draft, special: { ...draft.special, items: next } });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                            />
                            <ImageUploader
                              label="Optional Photo"
                              compact
                              value={item.image || ''}
                              token={token}
                              onChange={(url) => {
                                const next = [...draft.special.items];
                                next[idx] = { ...item, image: url };
                                setDraft({ ...draft, special: { ...draft.special, items: next } });
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Services */}
                  {listSection === 'services' && (
                    <div className="space-y-4">
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            services: {
                              ...draft.services,
                              items: [
                                ...draft.services.items,
                                {
                                  id: makeId('srv'),
                                  title: 'New Church Service',
                                  description: 'Describe this ministry or service.',
                                  image: '',
                                },
                              ],
                            },
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white rounded-sm cursor-pointer"
                        style={{ backgroundColor: 'var(--occ-accent)' }}
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Service
                      </button>
                      <div className="space-y-3">
                        {draft.services.items.map((item, idx) => (
                          <div key={item.id} className="p-3 bg-neutral-50 border border-neutral-200 rounded-sm space-y-2.5">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={item.title}
                                onChange={(e) => {
                                  const next = [...draft.services.items];
                                  next[idx] = { ...item, title: e.target.value };
                                  setDraft({ ...draft, services: { ...draft.services, items: next } });
                                }}
                                className="flex-1 px-2.5 py-1.5 text-xs font-semibold border border-neutral-300 rounded-sm bg-white"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft({
                                    ...draft,
                                    services: {
                                      ...draft.services,
                                      items: draft.services.items.filter((_, i) => i !== idx),
                                    },
                                  })
                                }
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <textarea
                              rows={2}
                              value={item.description}
                              onChange={(e) => {
                                const next = [...draft.services.items];
                                next[idx] = { ...item, description: e.target.value };
                                setDraft({ ...draft, services: { ...draft.services, items: next } });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                            />
                            <ImageUploader
                              label="Service Photo"
                              compact
                              value={item.image || ''}
                              token={token}
                              onChange={(url) => {
                                const next = [...draft.services.items];
                                next[idx] = { ...item, image: url };
                                setDraft({ ...draft, services: { ...draft.services, items: next } });
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Regular Program Schedule */}
                  {listSection === 'regularProgram' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <input
                          type="text"
                          value={draft.regularProgram.sectionTitle}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              regularProgram: {
                                ...draft.regularProgram,
                                sectionTitle: e.target.value,
                              },
                            })
                          }
                          className="flex-1 min-w-[200px] px-3 py-1.5 text-sm border border-neutral-300 rounded-sm"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              regularProgram: {
                                ...draft.regularProgram,
                                steps: [
                                  ...draft.regularProgram.steps,
                                  {
                                    id: makeId('step'),
                                    time: '11:00 AM',
                                    title: 'New Schedule Item',
                                    detail: 'Describe what happens during this part.',
                                  },
                                ],
                              },
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white rounded-sm cursor-pointer"
                          style={{ backgroundColor: 'var(--occ-accent)' }}
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Schedule
                        </button>
                      </div>
                      <div className="space-y-2.5">
                        {draft.regularProgram.steps.map((step, idx) => (
                          <div
                            key={step.id}
                            className="p-3 bg-neutral-50 border border-neutral-200 rounded-sm grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                          >
                            <input
                              type="text"
                              value={step.time}
                              placeholder="Time"
                              onChange={(e) => {
                                const next = [...draft.regularProgram.steps];
                                next[idx] = { ...step, time: e.target.value };
                                setDraft({
                                  ...draft,
                                  regularProgram: { ...draft.regularProgram, steps: next },
                                });
                              }}
                              className="sm:col-span-2 px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                            />
                            <input
                              type="text"
                              value={step.title}
                              placeholder="Title"
                              onChange={(e) => {
                                const next = [...draft.regularProgram.steps];
                                next[idx] = { ...step, title: e.target.value };
                                setDraft({
                                  ...draft,
                                  regularProgram: { ...draft.regularProgram, steps: next },
                                });
                              }}
                              className="sm:col-span-4 px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                            />
                            <input
                              type="text"
                              value={step.detail}
                              placeholder="Details"
                              onChange={(e) => {
                                const next = [...draft.regularProgram.steps];
                                next[idx] = { ...step, detail: e.target.value };
                                setDraft({
                                  ...draft,
                                  regularProgram: { ...draft.regularProgram, steps: next },
                                });
                              }}
                              className="sm:col-span-5 px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                            />
                            <button
                              type="button"
                              aria-label="Delete schedule item"
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  regularProgram: {
                                    ...draft.regularProgram,
                                    steps: draft.regularProgram.steps.filter((_, i) => i !== idx),
                                  },
                                })
                              }
                              className="sm:col-span-1 p-1.5 text-red-600 hover:bg-red-50 rounded justify-self-end cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Beloved Elderly Pastors */}
                  {listSection === 'pastors' && (
                    <div className="space-y-4">
                      <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-sm">
                        <ImageUploader
                          label="Pastors Section Translucent Backdrop Photo"
                          compact
                          value={draft.pastors.bgImage || ''}
                          token={token}
                          onChange={(url) =>
                            setDraft({
                              ...draft,
                              pastors: { ...draft.pastors, bgImage: url },
                            })
                          }
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            pastors: {
                              ...draft.pastors,
                              items: [
                                ...draft.pastors.items,
                                {
                                  id: makeId('pastor'),
                                  name: 'Pastor Name',
                                  role: 'Elder & Shepherd',
                                  years: 'Serving faithfully',
                                  bio: 'Short biography and words of appreciation.',
                                  image: '',
                                },
                              ],
                            },
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white rounded-sm cursor-pointer"
                        style={{ backgroundColor: 'var(--occ-accent)' }}
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Pastor
                      </button>
                      <div className="space-y-3">
                        {draft.pastors.items.map((p, idx) => (
                          <div key={p.id} className="p-3 bg-neutral-50 border border-neutral-200 rounded-sm space-y-2.5">
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                              <input
                                type="text"
                                value={p.name}
                                placeholder="Name"
                                onChange={(e) => {
                                  const next = [...draft.pastors.items];
                                  next[idx] = { ...p, name: e.target.value };
                                  setDraft({ ...draft, pastors: { ...draft.pastors, items: next } });
                                }}
                                className="sm:col-span-4 px-2.5 py-1.5 text-xs font-semibold border border-neutral-300 rounded-sm bg-white"
                              />
                              <input
                                type="text"
                                value={p.role}
                                placeholder="Role"
                                onChange={(e) => {
                                  const next = [...draft.pastors.items];
                                  next[idx] = { ...p, role: e.target.value };
                                  setDraft({ ...draft, pastors: { ...draft.pastors, items: next } });
                                }}
                                className="sm:col-span-4 px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                              />
                              <input
                                type="text"
                                value={p.years}
                                placeholder="Years serving"
                                onChange={(e) => {
                                  const next = [...draft.pastors.items];
                                  next[idx] = { ...p, years: e.target.value };
                                  setDraft({ ...draft, pastors: { ...draft.pastors, items: next } });
                                }}
                                className="sm:col-span-3 px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                              />
                              <button
                                type="button"
                                aria-label="Remove pastor"
                                onClick={() =>
                                  setDraft({
                                    ...draft,
                                    pastors: {
                                      ...draft.pastors,
                                      items: draft.pastors.items.filter((_, i) => i !== idx),
                                    },
                                  })
                                }
                                className="sm:col-span-1 p-1.5 text-red-600 hover:bg-red-50 rounded justify-self-end cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <textarea
                              rows={2}
                              value={p.bio}
                              onChange={(e) => {
                                const next = [...draft.pastors.items];
                                next[idx] = { ...p, bio: e.target.value };
                                setDraft({ ...draft, pastors: { ...draft.pastors, items: next } });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                            />
                            <ImageUploader
                              label="Pastor Photo"
                              compact
                              value={p.image || ''}
                              token={token}
                              onChange={(url) => {
                                const next = [...draft.pastors.items];
                                next[idx] = { ...p, image: url };
                                setDraft({ ...draft, pastors: { ...draft.pastors, items: next } });
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Past Events & Upcoming Events */}
                  {(listSection === 'pastEvents' || listSection === 'upcomingEvents') && (
                    <div className="space-y-4">
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            [listSection]: {
                              ...draft[listSection],
                              items: [
                                ...draft[listSection].items,
                                {
                                  id: makeId(listSection === 'pastEvents' ? 'pe' : 'ue'),
                                  title: 'New Event Title',
                                  date: 'Date TBD',
                                  location: 'Main Sanctuary',
                                  description: 'Event details and invitation.',
                                  image: '',
                                },
                              ],
                            },
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white rounded-sm cursor-pointer"
                        style={{ backgroundColor: 'var(--occ-accent)' }}
                      >
                        <Plus className="w-3.5 h-3.5" /> Add{' '}
                        {listSection === 'pastEvents' ? 'Past Event' : 'Upcoming Event'}
                      </button>
                      <div className="space-y-3">
                        {draft[listSection].items.map((ev, idx) => (
                          <div key={ev.id} className="p-3 bg-neutral-50 border border-neutral-200 rounded-sm space-y-2.5">
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                              <input
                                type="text"
                                value={ev.title}
                                placeholder="Event Title"
                                onChange={(e) => {
                                  const next = [...draft[listSection].items];
                                  next[idx] = { ...ev, title: e.target.value };
                                  setDraft({
                                    ...draft,
                                    [listSection]: { ...draft[listSection], items: next },
                                  });
                                }}
                                className="sm:col-span-5 px-2.5 py-1.5 text-xs font-semibold border border-neutral-300 rounded-sm bg-white"
                              />
                              <input
                                type="text"
                                value={ev.date || ''}
                                placeholder="Date"
                                onChange={(e) => {
                                  const next = [...draft[listSection].items];
                                  next[idx] = { ...ev, date: e.target.value };
                                  setDraft({
                                    ...draft,
                                    [listSection]: { ...draft[listSection], items: next },
                                  });
                                }}
                                className="sm:col-span-3 px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                              />
                              <input
                                type="text"
                                value={ev.location || ''}
                                placeholder="Location"
                                onChange={(e) => {
                                  const next = [...draft[listSection].items];
                                  next[idx] = { ...ev, location: e.target.value };
                                  setDraft({
                                    ...draft,
                                    [listSection]: { ...draft[listSection], items: next },
                                  });
                                }}
                                className="sm:col-span-3 px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                              />
                              <button
                                type="button"
                                aria-label="Remove event"
                                onClick={() =>
                                  setDraft({
                                    ...draft,
                                    [listSection]: {
                                      ...draft[listSection],
                                      items: draft[listSection].items.filter((_, i) => i !== idx),
                                    },
                                  })
                                }
                                className="sm:col-span-1 p-1.5 text-red-600 hover:bg-red-50 rounded justify-self-end cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <textarea
                              rows={2}
                              value={ev.description}
                              onChange={(e) => {
                                const next = [...draft[listSection].items];
                                next[idx] = { ...ev, description: e.target.value };
                                setDraft({
                                  ...draft,
                                  [listSection]: { ...draft[listSection], items: next },
                                });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                            />
                            <ImageUploader
                              label="Event Photo"
                              compact
                              value={ev.image || ''}
                              token={token}
                              onChange={(url) => {
                                const next = [...draft[listSection].items];
                                next[idx] = { ...ev, image: url };
                                setDraft({
                                  ...draft,
                                  [listSection]: { ...draft[listSection], items: next },
                                });
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Other Church of Christ Subordinates */}
                  {listSection === 'subordinates' && (
                    <div className="space-y-4">
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            subordinates: {
                              ...draft.subordinates,
                              items: [
                                ...draft.subordinates.items,
                                {
                                  id: makeId('sub'),
                                  title: 'Sister Church Name',
                                  subtitle: 'Sister Congregation',
                                  location: 'Cavite',
                                  description: 'Short description of fellowship partnership.',
                                  image: '',
                                },
                              ],
                            },
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white rounded-sm cursor-pointer"
                        style={{ backgroundColor: 'var(--occ-accent)' }}
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Sister Church
                      </button>
                      <div className="space-y-3">
                        {draft.subordinates.items.map((sub, idx) => (
                          <div key={sub.id} className="p-3 bg-neutral-50 border border-neutral-200 rounded-sm space-y-2.5">
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                              <input
                                type="text"
                                value={sub.title}
                                placeholder="Church Name"
                                onChange={(e) => {
                                  const next = [...draft.subordinates.items];
                                  next[idx] = { ...sub, title: e.target.value };
                                  setDraft({
                                    ...draft,
                                    subordinates: { ...draft.subordinates, items: next },
                                  });
                                }}
                                className="sm:col-span-5 px-2.5 py-1.5 text-xs font-semibold border border-neutral-300 rounded-sm bg-white"
                              />
                              <input
                                type="text"
                                value={sub.subtitle || ''}
                                placeholder="Label"
                                onChange={(e) => {
                                  const next = [...draft.subordinates.items];
                                  next[idx] = { ...sub, subtitle: e.target.value };
                                  setDraft({
                                    ...draft,
                                    subordinates: { ...draft.subordinates, items: next },
                                  });
                                }}
                                className="sm:col-span-3 px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                              />
                              <input
                                type="text"
                                value={sub.location || ''}
                                placeholder="Location"
                                onChange={(e) => {
                                  const next = [...draft.subordinates.items];
                                  next[idx] = { ...sub, location: e.target.value };
                                  setDraft({
                                    ...draft,
                                    subordinates: { ...draft.subordinates, items: next },
                                  });
                                }}
                                className="sm:col-span-3 px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                              />
                              <button
                                type="button"
                                aria-label="Remove sister church"
                                onClick={() =>
                                  setDraft({
                                    ...draft,
                                    subordinates: {
                                      ...draft.subordinates,
                                      items: draft.subordinates.items.filter((_, i) => i !== idx),
                                    },
                                  })
                                }
                                className="sm:col-span-1 p-1.5 text-red-600 hover:bg-red-50 rounded justify-self-end cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <textarea
                              rows={2}
                              value={sub.description}
                              onChange={(e) => {
                                const next = [...draft.subordinates.items];
                                next[idx] = { ...sub, description: e.target.value };
                                setDraft({
                                  ...draft,
                                  subordinates: { ...draft.subordinates, items: next },
                                });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                            />
                            <ImageUploader
                              label="Optional Church Photo"
                              compact
                              value={sub.image || ''}
                              token={token}
                              onChange={(url) => {
                                const next = [...draft.subordinates.items];
                                next[idx] = { ...sub, image: url };
                                setDraft({
                                  ...draft,
                                  subordinates: { ...draft.subordinates, items: next },
                                });
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Photos Gallery */}
                  {listSection === 'photos' && (
                    <div className="space-y-4">
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            photos: {
                              ...draft.photos,
                              items: [
                                ...draft.photos.items,
                                { id: makeId('ph'), src: '', caption: 'New Gallery Photo' },
                              ],
                            },
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white rounded-sm cursor-pointer"
                        style={{ backgroundColor: 'var(--occ-accent)' }}
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Photo
                      </button>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {draft.photos.items.map((photo, idx) => (
                          <div key={photo.id} className="p-3 bg-neutral-50 border border-neutral-200 rounded-sm space-y-2.5">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={photo.caption}
                                placeholder="Caption"
                                onChange={(e) => {
                                  const next = [...draft.photos.items];
                                  next[idx] = { ...photo, caption: e.target.value };
                                  setDraft({ ...draft, photos: { ...draft.photos, items: next } });
                                }}
                                className="flex-1 px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                              />
                              <button
                                type="button"
                                aria-label="Remove photo"
                                onClick={() =>
                                  setDraft({
                                    ...draft,
                                    photos: {
                                      ...draft.photos,
                                      items: draft.photos.items.filter((_, i) => i !== idx),
                                    },
                                  })
                                }
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <ImageUploader
                              label="Gallery Photo"
                              compact
                              value={photo.src}
                              token={token}
                              onChange={(url) => {
                                const next = [...draft.photos.items];
                                next[idx] = { ...photo, src: url };
                                setDraft({ ...draft, photos: { ...draft.photos, items: next } });
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: DONATION BUTTON, GCASH QR CODES & FACEBOOK LINK */}
              {tab === 'donation' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="text-xs font-semibold text-neutral-700">
                        Button Text
                      </span>
                      <input
                        type="text"
                        value={draft.donation.buttonLabel}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            donation: { ...draft.donation, buttonLabel: e.target.value },
                          })
                        }
                        className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-neutral-700">
                        Popup Modal Title
                      </span>
                      <input
                        type="text"
                        value={draft.donation.modalTitle}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            donation: { ...draft.donation, modalTitle: e.target.value },
                          })
                        }
                        className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-xs font-semibold text-neutral-700">
                      Popup Intro Message
                    </span>
                    <textarea
                      rows={2}
                      value={draft.donation.modalIntro}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          donation: { ...draft.donation, modalIntro: e.target.value },
                        })
                      }
                      className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
                    />
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="text-xs font-semibold text-neutral-700">
                        Facebook Link URL (press-only button)
                      </span>
                      <input
                        type="url"
                        value={draft.donation.facebookUrl}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            donation: { ...draft.donation, facebookUrl: e.target.value },
                          })
                        }
                        placeholder="https://www.facebook.com/..."
                        className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-neutral-700">
                        Facebook Button Label
                      </span>
                      <input
                        type="text"
                        value={draft.donation.facebookLabel}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            donation: { ...draft.donation, facebookLabel: e.target.value },
                          })
                        }
                        className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
                      />
                    </label>
                  </div>

                  {/* GCash, Maya & InstaPay QR Codes */}
                  <div className="space-y-3 pt-2 border-t border-neutral-200">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold text-neutral-800">
                        GCash / Maya / InstaPay QR Codes ({draft.donation.qrCodes.length})
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(['GCash', 'Maya', 'InstaPay'] as const).map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                donation: {
                                  ...draft.donation,
                                  qrCodes: [
                                    ...draft.donation.qrCodes,
                                    {
                                      id: makeId('qr'),
                                      label: preset,
                                      accountName: 'Noveleta Church Of Christ',
                                      accountNumber: '',
                                      qrImage: '',
                                    },
                                  ],
                                },
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white rounded-sm cursor-pointer hover:opacity-90"
                            style={{ backgroundColor: 'var(--occ-accent)' }}
                          >
                            <Plus className="w-3 h-3" /> {preset}
                          </button>
                        ))}
                      </div>
                    </div>

                    {draft.donation.qrCodes.length === 0 && (
                      <p className="text-xs text-neutral-500 p-4 border border-dashed border-neutral-300 rounded-sm text-center bg-neutral-50">
                        No QR codes added yet. Use the buttons above to add GCash, Maya, or InstaPay.
                      </p>
                    )}

                    {draft.donation.qrCodes.map((qr, idx) => (
                      <div
                        key={qr.id}
                        className="p-3.5 bg-neutral-50 border border-neutral-200 rounded-sm space-y-3"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                          <input
                            type="text"
                            value={qr.label}
                            placeholder="Label (e.g. GCash, Maya, InstaPay)"
                            onChange={(e) => {
                              const next = [...draft.donation.qrCodes];
                              next[idx] = { ...qr, label: e.target.value };
                              setDraft({
                                ...draft,
                                donation: { ...draft.donation, qrCodes: next },
                              });
                            }}
                            className="sm:col-span-3 px-2.5 py-1.5 text-xs font-semibold border border-neutral-300 rounded-sm bg-white"
                          />
                          <input
                            type="text"
                            value={qr.accountName}
                            placeholder="Account Name"
                            onChange={(e) => {
                              const next = [...draft.donation.qrCodes];
                              next[idx] = { ...qr, accountName: e.target.value };
                              setDraft({
                                ...draft,
                                donation: { ...draft.donation, qrCodes: next },
                              });
                            }}
                            className="sm:col-span-4 px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                          />
                          <input
                            type="text"
                            value={qr.accountNumber}
                            placeholder="Mobile / Account Number"
                            onChange={(e) => {
                              const next = [...draft.donation.qrCodes];
                              next[idx] = { ...qr, accountNumber: e.target.value };
                              setDraft({
                                ...draft,
                                donation: { ...draft.donation, qrCodes: next },
                              });
                            }}
                            className="sm:col-span-4 px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                          />
                          <button
                            type="button"
                            aria-label="Remove QR code"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                donation: {
                                  ...draft.donation,
                                  qrCodes: draft.donation.qrCodes.filter((_, i) => i !== idx),
                                },
                              })
                            }
                            className="sm:col-span-1 p-1.5 text-red-600 hover:bg-red-50 rounded justify-self-end cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <ImageUploader
                          label="Attach GCash / Maya / InstaPay QR Image"
                          square
                          value={qr.qrImage}
                          token={token}
                          onChange={(url) => {
                            const next = [...draft.donation.qrCodes];
                            next[idx] = { ...qr, qrImage: url };
                            setDraft({
                              ...draft,
                              donation: { ...draft.donation, qrCodes: next },
                            });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: GOOGLE MAPS & CONTACT */}
              {tab === 'map' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="text-xs font-semibold text-neutral-700">Address</span>
                      <input
                        type="text"
                        value={draft.location.address}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            location: { ...draft.location, address: e.target.value },
                          })
                        }
                        className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-neutral-700">Landmark Note</span>
                      <input
                        type="text"
                        value={draft.location.landmark}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            location: { ...draft.location, landmark: e.target.value },
                          })
                        }
                        className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <label className="block">
                      <span className="text-xs font-semibold text-neutral-700">
                        Latitude (Pinpoint)
                      </span>
                      <input
                        type="number"
                        step="0.00001"
                        value={draft.location.lat}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            location: {
                              ...draft.location,
                              lat: Number(e.target.value) || 0,
                            },
                          })
                        }
                        className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm tabular-nums"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-neutral-700">
                        Longitude (Pinpoint)
                      </span>
                      <input
                        type="number"
                        step="0.00001"
                        value={draft.location.lng}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            location: {
                              ...draft.location,
                              lng: Number(e.target.value) || 0,
                            },
                          })
                        }
                        className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm tabular-nums"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-neutral-700">Map Zoom (10–20)</span>
                      <input
                        type="number"
                        min={10}
                        max={20}
                        value={draft.location.zoom}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            location: {
                              ...draft.location,
                              zoom: Math.min(20, Math.max(10, Number(e.target.value) || 16)),
                            },
                          })
                        }
                        className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm tabular-nums"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-xs font-semibold text-neutral-700">
                      Google Maps Directions URL (leave default or paste exact share link)
                    </span>
                    <input
                      type="url"
                      value={draft.location.googleMapsUrl}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          location: { ...draft.location, googleMapsUrl: e.target.value },
                        })
                      }
                      placeholder="https://www.google.com/maps/dir/?api=1&destination=..."
                      className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
                    />
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <label className="block">
                      <span className="text-xs font-semibold text-neutral-700">Schedule Hours</span>
                      <input
                        type="text"
                        value={draft.location.hours}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            location: { ...draft.location, hours: e.target.value },
                          })
                        }
                        className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-neutral-700">Phone</span>
                      <input
                        type="text"
                        value={draft.location.phone}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            location: { ...draft.location, phone: e.target.value },
                          })
                        }
                        className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-neutral-700">Email</span>
                      <input
                        type="email"
                        value={draft.location.email}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            location: { ...draft.location, email: e.target.value },
                          })
                        }
                        className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="text-xs font-semibold text-neutral-700">
                        Contact Facebook Page URL
                      </span>
                      <input
                        type="url"
                        value={draft.location.facebookUrl}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            location: { ...draft.location, facebookUrl: e.target.value },
                          })
                        }
                        className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-neutral-700">
                        Facebook Button Label
                      </span>
                      <input
                        type="text"
                        value={draft.location.facebookLabel}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            location: { ...draft.location, facebookLabel: e.target.value },
                          })
                        }
                        className="mt-1 w-full px-3 py-2 text-sm border border-neutral-300 rounded-sm"
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* TAB 6: PERMANENT FOOTER VERSE, DAILY VERSE CRON & GOOGLE ADSENSE */}
              {tab === 'verseAds' && (
                <div className="space-y-6">
                  {/* Footer Permanent Verse */}
                  <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-sm space-y-3">
                    <p className="text-xs font-bold text-neutral-900">
                      Permanent Footer Bible Verse
                    </p>
                    <input
                      type="text"
                      value={draft.footer.copyright}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          footer: { ...draft.footer, copyright: e.target.value },
                        })
                      }
                      placeholder="Copyright line"
                      className="w-full px-3 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <input
                        type="text"
                        value={draft.footer.permanentVerse}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            footer: { ...draft.footer, permanentVerse: e.target.value },
                          })
                        }
                        placeholder="Permanent Bible verse"
                        className="sm:col-span-9 px-3 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                      />
                      <input
                        type="text"
                        value={draft.footer.permanentVerseRef}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            footer: { ...draft.footer, permanentVerseRef: e.target.value },
                          })
                        }
                        placeholder="Reference (e.g. Matthew 18:20)"
                        className="sm:col-span-3 px-3 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                      />
                    </div>
                    <ImageUploader
                      label="Footer Translucent Backdrop Photo"
                      compact
                      value={draft.footer.bgImage || ''}
                      token={token}
                      onChange={(url) =>
                        setDraft({
                          ...draft,
                          footer: { ...draft.footer, bgImage: url },
                        })
                      }
                    />
                  </div>

                  {/* Google AdSense */}
                  <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-sm space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold text-neutral-900">
                        Google AdSense Banners
                      </p>
                      <div className="flex items-center gap-4 text-xs">
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={draft.adsense.enabled}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                adsense: { ...draft.adsense, enabled: e.target.checked },
                              })
                            }
                            style={{ accentColor: 'var(--occ-accent)' }}
                          />
                          Enabled
                        </label>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={draft.adsense.showPlaceholder}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                adsense: {
                                  ...draft.adsense,
                                  showPlaceholder: e.target.checked,
                                },
                              })
                            }
                            style={{ accentColor: 'var(--occ-accent)' }}
                          />
                          Show preview slots
                        </label>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label className="block">
                        <span className="text-[11px] font-medium text-neutral-600">
                          Publisher ID (ca-pub-...)
                        </span>
                        <input
                          type="text"
                          value={draft.adsense.publisherId}
                          placeholder="ca-pub-0000000000000000"
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              adsense: { ...draft.adsense, publisherId: e.target.value },
                            })
                          }
                          className="mt-1 w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] font-medium text-neutral-600">
                          Mid-Page Slot ID
                        </span>
                        <input
                          type="text"
                          value={draft.adsense.midSlot}
                          placeholder="1234567890"
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              adsense: { ...draft.adsense, midSlot: e.target.value },
                            })
                          }
                          className="mt-1 w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] font-medium text-neutral-600">
                          Lower-Page Slot ID
                        </span>
                        <input
                          type="text"
                          value={draft.adsense.lowerSlot}
                          placeholder="9876543210"
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              adsense: { ...draft.adsense, lowerSlot: e.target.value },
                            })
                          }
                          className="mt-1 w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded-sm bg-white"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Daily Bible Verse of the Day Pool */}
                  <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-sm space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold text-neutral-900">
                        Daily Bible Verse of the Day (Auto-rotates daily)
                      </p>
                      <div className="flex items-center gap-4 text-xs">
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={draft.dailyVerse.enabled}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                dailyVerse: { ...draft.dailyVerse, enabled: e.target.checked },
                              })
                            }
                            style={{ accentColor: 'var(--occ-accent)' }}
                          />
                          Show banner
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              dailyVerse: {
                                ...draft.dailyVerse,
                                pool: [
                                  ...draft.dailyVerse.pool,
                                  { id: makeId('dv'), text: 'Enter verse text...', reference: 'Book Ch:V' },
                                ],
                              },
                            })
                          }
                          className="inline-flex items-center gap-1 font-semibold cursor-pointer"
                          style={{ color: 'var(--occ-accent)' }}
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Verse
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {draft.dailyVerse.pool.map((v, idx) => (
                        <div key={v.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                          <input
                            type="text"
                            value={v.text}
                            onChange={(e) => {
                              const next = [...draft.dailyVerse.pool];
                              next[idx] = { ...v, text: e.target.value };
                              setDraft({
                                ...draft,
                                dailyVerse: { ...draft.dailyVerse, pool: next },
                              });
                            }}
                            className="sm:col-span-8 px-2.5 py-1 text-xs border border-neutral-300 rounded-sm bg-white"
                          />
                          <input
                            type="text"
                            value={v.reference}
                            placeholder="Reference (e.g. Psalm 23:1)"
                            onChange={(e) => {
                              const next = [...draft.dailyVerse.pool];
                              next[idx] = { ...v, reference: e.target.value };
                              setDraft({
                                ...draft,
                                dailyVerse: { ...draft.dailyVerse, pool: next },
                              });
                            }}
                            className="sm:col-span-3 px-2.5 py-1 text-xs border border-neutral-300 rounded-sm bg-white"
                          />
                          <button
                            type="button"
                            aria-label="Remove daily verse"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                dailyVerse: {
                                  ...draft.dailyVerse,
                                  pool: draft.dailyVerse.pool.filter((_, i) => i !== idx),
                                },
                              })
                            }
                            className="sm:col-span-1 p-1 text-red-600 hover:bg-red-50 rounded justify-self-end cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 7: RAW KV JSON */}
              {tab === 'kv' && (
                <div className="space-y-3">
                  <p className="text-xs text-neutral-600">
                    Full global KV namespace JSON. Edit any key, heading, photo URL, pastor,
                    event, verse, ad slot, or sister congregation directly.
                  </p>
                  <textarea
                    rows={16}
                    value={rawJson}
                    onChange={(e) => setRawJson(e.target.value)}
                    spellCheck={false}
                    className="w-full p-3 font-mono text-xs bg-[#FAFBF9] border border-neutral-300 rounded-sm leading-relaxed"
                  />
                </div>
              )}
            </div>

            {/* Footer Controls */}
            <div
              className="px-5 py-3.5 border-t flex flex-wrap items-center justify-between gap-3"
              style={{
                backgroundColor: 'var(--occ-sidebar-bg)',
                borderColor: 'var(--occ-sidebar-border)',
              }}
            >
              <button
                type="button"
                onClick={handleResetAll}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-neutral-600 hover:text-neutral-900 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset Defaults
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium text-neutral-700 border border-neutral-300 bg-white rounded-sm hover:bg-neutral-50 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => (tab === 'kv' ? handleSaveRawJson() : saveBulk(draft))}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white rounded-sm hover:opacity-90 disabled:opacity-60 cursor-pointer"
                  style={{ backgroundColor: 'var(--occ-accent)' }}
                >
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                  {saving ? 'Saving...' : 'Save Globally'}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
