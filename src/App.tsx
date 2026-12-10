/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Check, Menu, Moon, Palette, Sun, X } from 'lucide-react';
import { AdminView } from './components/AdminView';
import { CustomerMobileApp } from './components/CustomerMobileApp';
import { CustomerWebsiteView } from './components/CustomerWebsiteView';
import { AndroidPhoneFrame, DesktopMonitorFrame } from './components/DeviceFrames';
import { InvoiceModal } from './components/InvoiceModal';
import { PosBillingView } from './components/PosBillingView';
import { StaffLoginGate } from './components/StaffLoginGate';
import { SuperAdminView } from './components/SuperAdminView';
import { BoutiqueProvider, useBoutique } from './context/BoutiqueContext';
import { BRAND_LOGO_URL, THEME_PRESETS } from './data/seedData';
import { AppModule } from './types/boutique';

const NAV_LINKS: Array<{ id: AppModule; label: string }> = [
  { id: 'website', label: 'Customer Website' },
  { id: 'customer', label: 'Customer App' },
  { id: 'admin', label: 'Store Admin' },
  { id: 'pos', label: 'POS Billing' },
  { id: 'superadmin', label: 'Super Admin' },
];

function BoutiqueShell() {
  const {
    boutiqueInfo,
    loggedInStaff,
    posShift,
    isOffline,
    offlineQueue,
    invoiceOrder,
    setInvoiceOrder,
    toasts,
    lang,
    toggleLang,
    theme,
    applyThemePreset,
    toggleDarkMode,
  } = useBoutique();
  const [activeModule, setActiveModule] = useState<AppModule>('website');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!themeMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [themeMenuOpen]);

  const pendingSync = offlineQueue.filter((q) => q.syncStatus !== 'synced').length;

  const primaryAction =
    activeModule === 'website'
      ? { label: 'Customer App', target: 'customer' as AppModule }
      : activeModule === 'customer'
        ? { label: 'Store Admin', target: 'admin' as AppModule }
        : activeModule === 'admin'
          ? { label: 'Open POS', target: 'pos' as AppModule }
          : { label: 'Customer Website', target: 'website' as AppModule };

  return (
    <div className="min-h-screen b360-surface-strong b360-ink flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-14 border-b b360-border b360-bg/95 backdrop-blur-xs">
        <div className="max-w-[1400px] mx-auto h-full px-5 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Brand logo + wordmark */}
          <button
            type="button"
            onClick={() => setActiveModule('website')}
            className="inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight b360-ink whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src={BRAND_LOGO_URL}
              alt="Thirupass Silks Madurai"
              className="w-8 h-8 rounded-lg object-cover border border-amber-500/35 shrink-0"
            />
            <span>{lang === 'en' ? 'Thirupass Silks' : boutiqueInfo.name}</span>
          </button>

          {/* Zone 2: 4 clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_LINKS.map((link) => {
              const active = activeModule === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => setActiveModule(link.id)}
                  className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 ${
                    active
                      ? 'b360-ink border-[var(--b360-primary)]'
                      : 'b360-muted border-transparent hover:b360-ink'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme swatch picker + Language switch + primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <div ref={themeMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setThemeMenuOpen((v) => !v)}
                aria-label="Choose app theme color"
                title="App theme colors"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border b360-border b360-surface text-xs font-medium b360-ink hover:border-[var(--b360-primary)] cursor-pointer"
              >
                <span
                  className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: theme.primary }}
                />
                <Palette className="w-3.5 h-3.5 b360-muted" />
              </button>
              {themeMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-xl border b360-border b360-bg shadow-xl p-3 z-50 space-y-2.5">
                  <div className="flex items-center justify-between pb-2 border-b b360-border">
                    <span className="text-xs font-semibold b360-ink">
                      {lang === 'ta' ? 'ஆப் தீம் நிறங்கள்' : 'App Theme Colors'} ({THEME_PRESETS.length})
                    </span>
                    <button
                      type="button"
                      onClick={toggleDarkMode}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border b360-border b360-surface text-[11px] b360-ink cursor-pointer"
                    >
                      {theme.mode === 'dark' ? (
                        <>
                          <Sun className="w-3 h-3" /> Light
                        </>
                      ) : (
                        <>
                          <Moon className="w-3 h-3" /> Dark
                        </>
                      )}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 max-h-72 overflow-y-auto pr-0.5">
                    {THEME_PRESETS.map((preset) => {
                      const active = theme.presetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            applyThemePreset(preset.id);
                          }}
                          className={`flex items-center gap-2 px-2 py-1.5 rounded-lg border text-left text-[11px] transition-colors cursor-pointer ${
                            active
                              ? 'border-[var(--b360-primary)] b360-surface font-semibold b360-ink'
                              : 'b360-border hover:b360-surface b360-ink'
                          }`}
                        >
                          <span
                            className="w-4 h-4 rounded-full border border-black/15 shrink-0 flex items-center justify-center"
                            style={{ backgroundColor: preset.primary }}
                          >
                            {active && <Check className="w-2.5 h-2.5 text-white" />}
                          </span>
                          <span className="truncate">{preset.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={toggleLang}
              aria-label="Switch language between Tamil and English"
              className="px-2.5 py-1.5 rounded-lg border b360-border b360-surface text-xs font-medium b360-ink hover:border-[var(--b360-primary)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className={lang === 'ta' ? 'b360-primary-text font-semibold' : 'b360-muted'}>தமிழ்</span>
              <span className="mx-1 b360-muted">|</span>
              <span className={lang === 'en' ? 'b360-primary-text font-semibold' : 'b360-muted'}>EN</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveModule(primaryAction.target)}
              className="px-4 py-1.5 rounded-lg b360-btn-primary text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              {primaryAction.label}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-1.5 rounded-lg border b360-border b360-ink cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-14 z-30 border-b b360-border b360-bg px-5 py-3 shadow-lg">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => {
                  setActiveModule(link.id);
                  setMobileMenuOpen(false);
                }}
                className={`text-left px-3 py-2 rounded-lg text-sm font-medium cursor-pointer ${
                  activeModule === link.id
                    ? 'b360-secondary-bg b360-ink'
                    : 'b360-muted hover:b360-ink'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* Framed Device Workspaces */}
      <main className="flex-1 flex flex-col justify-center">
        {activeModule === 'website' && (
          <DesktopMonitorFrame
            title="Customer Shopping Website — Responsive Web"
            url="https://thirupass.com"
            rightMeta={
              <span className="font-mono text-zinc-300 hidden sm:inline">
                Thirupass Silks · தமிழ் / English
              </span>
            }
          >
            <CustomerWebsiteView />
          </DesktopMonitorFrame>
        )}

        {activeModule === 'customer' && (
          <AndroidPhoneFrame caption="Android Customer App · Synced live with Website, Store Admin & POS">
            <CustomerMobileApp />
          </AndroidPhoneFrame>
        )}

        {activeModule === 'admin' && (
          <DesktopMonitorFrame
            title="Store Admin — Web App"
            url="https://admin.boutique360.in"
            rightMeta={
              loggedInStaff ? (
                <span className="font-mono text-zinc-300 hidden sm:inline">
                  {loggedInStaff.loginId} · {loggedInStaff.name}
                </span>
              ) : (
                <span className="hidden sm:inline">Staff Sign In</span>
              )
            }
          >
            {loggedInStaff ? (
              <AdminView
                activeStaff={loggedInStaff}
                onOpenPos={() => setActiveModule('pos')}
                onOpenSuperAdmin={() => setActiveModule('superadmin')}
              />
            ) : (
              <StaffLoginGate
                portalLabel="Store Admin Web App"
                subtitle="Enter the Staff Login ID and passcode generated by the Store Owner (Super Admin) to process online orders, manage stock, and approve exchanges or refunds."
                onOpenSuperAdmin={() => setActiveModule('superadmin')}
              />
            )}
          </DesktopMonitorFrame>
        )}

        {activeModule === 'pos' && (
          <DesktopMonitorFrame
            title="POS Billing Terminal — Web + Offline"
            url="https://pos.boutique360.in"
            rightMeta={
              <span className="font-mono text-zinc-300 hidden sm:inline">
                {isOffline ? 'Offline Queue' : 'Online'}
                {pendingSync > 0 ? ` · ${pendingSync} pending` : ''}
                {posShift ? ` · ${posShift.loginId} (${posShift.counterName})` : ' · Shift Locked'}
              </span>
            }
          >
            <PosBillingView onOpenSuperAdmin={() => setActiveModule('superadmin')} />
          </DesktopMonitorFrame>
        )}

        {activeModule === 'superadmin' && (
          <DesktopMonitorFrame
            title="Super Admin — Store Owner Web App"
            url="https://owner.boutique360.in"
            rightMeta={
              <span className="font-mono text-zinc-300 hidden sm:inline">
                B360-OWN-001 · Owner
              </span>
            }
          >
            <SuperAdminView />
          </DesktopMonitorFrame>
        )}
      </main>

      {/* Universal GST Invoice Modal (Print A4 / 80mm / 58mm, WhatsApp, Email ID) */}
      {invoiceOrder && (
        <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
      )}

      {/* Quiet Toast Feedback */}
      {toasts.length > 0 && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[70] flex flex-col gap-2 pointer-events-none"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className="px-4 py-2.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium shadow-lg"
            >
              {t.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <BoutiqueProvider>
      <BoutiqueShell />
    </BoutiqueProvider>
  );
}
