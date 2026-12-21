'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Search,
  Play,
  Send,
  Shield,
  LogIn,
  X,
  ChevronRight,
  LogOut,
  BookOpen,
  Trophy,
  Sparkles,
  Zap,
} from 'lucide-react';
import { MudraBrandLogo } from '@/components/brand/MudraBrandLogo';

interface MobileBottomNavProps {
  mode: 'public' | 'protected' | 'admin';
  userRole?: 'reader' | 'admin';
  userDisplayName?: string;
  userLoginId?: string;
}

const QUICK_CATEGORIES = [
  { slug: 'mudra-publications-books', nameEn: 'Mudra Publications & Books', nameMl: 'മുദ്ര പുസ്തകങ്ങളും പ്രമാണവും' },
  { slug: 'deed-templates-board-of-revenue', nameEn: 'Deed Templates & BoR Rulings', nameMl: 'ആധാര മാതൃകകളും LRC വിധികളും' },
  { slug: 'deeds-conveyance-sale', nameEn: 'Deeds → Sale & Conveyance', nameMl: 'തീറാധാരം & കൈമാറ്റം' },
  { slug: 'deeds-family-settlement-partition', nameEn: 'Deeds → Settlement, Partition & Gift', nameMl: 'ധനനിശ്ചയം, ഭാഗപത്രം & ഒഴിമുറി' },
  { slug: 'deeds-mortgage-lease-rectification', nameEn: 'Deeds → Mortgage, Lease & Rectification', nameMl: 'പണയം, പാട്ടം & പിഴതിരുത്തൽ' },
  { slug: 'high-court-judgments-case-law', nameEn: 'High Court Judgments (93 Rulings)', nameMl: 'ഹൈക്കോടതി വിധിന്യായങ്ങൾ' },
  { slug: 'acts-rules-orders-circulars', nameEn: 'Acts, Rules, Orders & Circulars', nameMl: 'നിയമങ്ങളും സർക്കാർ ഉത്തരവുകളും' },
  { slug: 'chitty-act-rules-forms', nameEn: 'Chitty Act & KCFR 2012 Forms', nameMl: 'ചിട്ടി നിയമവും KCFR 2012 ഫോമുകളും' },
  { slug: 'departmental-tests-study-material', nameEn: 'Departmental Tests & KSR Notes', nameMl: 'വകുപ്പുതല പരീക്ഷകളും KSR നോട്ടുകളും' },
  { slug: 'pagemaker-pmd-converted-editions', nameEn: 'PageMaker (.pmd) Converted PDFs', nameMl: 'പേജ്‌മേക്കർ (.pmd) PDF പതിപ്പുകൾ' },
];

/**
 * Floating 3D Capsule Mobile Bottom Navigation Dock
 * Modeled directly on the floating 3D rounded pill bar with sculpted active pill & live avatar badge.
 */
export function MobileBottomNav({
  mode,
  userRole,
  userDisplayName,
  userLoginId,
}: MobileBottomNavProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Always close drawer on route change and guarantee body scroll is never left locked
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  const isSignedIn = mode === 'protected' || mode === 'admin';
  const homeHref = isSignedIn ? '/library' : '/';
  const searchHref = isSignedIn ? '/library/search' : '/quiz/model-exam';

  const isHomeActive =
    pathname === '/' ||
    pathname === '/library' ||
    pathname.startsWith('/library/categories') ||
    pathname.startsWith('/library/documents');
  const isArenaActive = pathname.startsWith('/quiz/departmental-arena');
  const isLiveQuizActive =
    pathname === '/quiz' ||
    pathname.startsWith('/quiz/room') ||
    pathname.startsWith('/quiz/self-paced') ||
    pathname.startsWith('/quiz/history');
  const isSearchActive =
    pathname.startsWith('/library/search') || pathname.startsWith('/quiz/model-exam');

  return (
    <>
      {/* 3D Bottom Sheet Drawer (Categories, Quick Modes & Profile) */}
      {drawerOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-black/55 backdrop-blur-xs"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="max-h-[84vh] w-full rounded-t-[32px] bg-white shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200 border-t border-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-[#07111f] via-[#0f223d] to-[#0b192c] text-white px-5 pt-3 pb-4">
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-white/30" />
              <div className="flex items-center justify-between gap-3">
                <MudraBrandLogo
                  size="sm"
                  theme="dark"
                  subtitle={
                    userDisplayName
                      ? `${userDisplayName} (${userLoginId})`
                      : 'Mudra Quick Hub • മുദ്ര ക്വിക്ക് മെനു'
                  }
                />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-full bg-white/15 p-2 text-white active:scale-90 transition"
                  aria-label="Close Menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* 3D Quick Action Tiles */}
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/quiz/departmental-arena"
                  onClick={() => setDrawerOpen(false)}
                  className="btn-3d-amber rounded-2xl p-3.5 flex flex-col gap-1"
                >
                  <div className="flex items-center gap-1.5 text-xs font-black">
                    <Zap className="h-4 w-4 fill-current" />
                    <span>Topic Timed Quiz</span>
                  </div>
                  <span className="text-[11px] font-semibold opacity-85">
                    13 Topics • മലയാളം &amp; EN
                  </span>
                </Link>

                <Link
                  href="/quiz/model-exam"
                  onClick={() => setDrawerOpen(false)}
                  className="btn-3d-dark rounded-2xl p-3.5 flex flex-col gap-1"
                >
                  <div className="flex items-center gap-1.5 text-xs font-black">
                    <Sparkles className="h-4 w-4" />
                    <span>100 Model Exam</span>
                  </div>
                  <span className="text-[11px] text-parchment-200">
                    Layman Concept Guide
                  </span>
                </Link>

                <Link
                  href="/quiz"
                  onClick={() => setDrawerOpen(false)}
                  className="btn-3d-white rounded-2xl p-3.5 flex flex-col gap-1"
                >
                  <div className="flex items-center gap-1.5 text-xs font-black text-mudra-950">
                    <Trophy className="h-4 w-4 text-amber-600" />
                    <span>Live Multiplayer</span>
                  </div>
                  <span className="text-[11px] text-mudra-600">
                    Join Room (REGACT / CHITTY)
                  </span>
                </Link>

                <Link
                  href={isSignedIn ? '/library' : '/login'}
                  onClick={() => setDrawerOpen(false)}
                  className="btn-3d-white rounded-2xl p-3.5 flex flex-col gap-1"
                >
                  <div className="flex items-center gap-1.5 text-xs font-black text-mudra-950">
                    <BookOpen className="h-4 w-4 text-emerald-700" />
                    <span>{isSignedIn ? 'Digital Library' : 'Sign In (1-Tap)'}</span>
                  </div>
                  <span className="text-[11px] text-mudra-600">
                    272 Legal &amp; Deed PDFs
                  </span>
                </Link>
              </div>

              {/* Library Categories List */}
              <div className="space-y-1.5">
                <p className="px-1 text-[11px] font-black uppercase tracking-wider text-mudra-600">
                  {isSignedIn ? 'Browse Library Collections' : 'Library Collections (Sign In)'}
                </p>
                {QUICK_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={
                      isSignedIn
                        ? `/library/categories/${cat.slug}`
                        : `/login?returnTo=${encodeURIComponent(`/library/categories/${cat.slug}`)}`
                    }
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center justify-between rounded-2xl border border-mudra-100 bg-parchment-50/80 px-3.5 py-2.5 text-xs font-semibold text-mudra-950 active:bg-mudra-100"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="text-xs font-bold text-mudra-950 truncate">{cat.nameEn}</div>
                      <div className="text-[11px] text-mudra-700 truncate">{cat.nameMl}</div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-mudra-400 shrink-0" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Bottom Account Bar */}
            <div className="border-t border-mudra-100 bg-parchment-50 px-5 py-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] flex items-center justify-between gap-2">
              {isSignedIn ? (
                <>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-mudra-700">
                      Role: <strong className="uppercase">{userRole || 'reader'}</strong>
                    </span>
                    {userRole === 'admin' && (
                      <Link
                        href="/admin"
                        onClick={() => setDrawerOpen(false)}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#0b192c] px-3 py-1.5 text-[11px] font-bold text-amber-300"
                      >
                        <Shield className="h-3 w-3" />
                        <span>Admin</span>
                      </Link>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch('/api/auth/logout', { method: 'POST' });
                      window.location.href = '/login';
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white shadow-xs active:scale-95"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setDrawerOpen(false)}
                  className="btn-3d-dark w-full rounded-2xl py-3 text-center text-xs font-black inline-flex items-center justify-center gap-2"
                >
                  <LogIn className="h-4 w-4" />
                  <span>One-Tap Subscriber Sign In</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FLOATING 3D CAPSULE PILL DOCK (Matches Reference Screenshot) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 w-full max-w-[100vw] z-40 pointer-events-none px-3 pb-[max(0.65rem,env(safe-area-inset-bottom))]">
        <nav
          aria-label="Mobile 3D Navigation Dock"
          className="pointer-events-auto mx-auto w-full max-w-[380px] h-[60px] rounded-full dock-3d-capsule px-2.5 flex items-center justify-between"
        >
          {/* Slot 1: Home / Library */}
          <Link
            href={homeHref}
            aria-label={isSignedIn ? 'Library Home' : 'Home'}
            className={`relative flex items-center justify-center h-11 transition-all duration-150 active:scale-90 ${
              isHomeActive
                ? 'dock-3d-active-pill rounded-full px-4 text-[#0b192c]'
                : 'w-11 rounded-full text-slate-800 hover:bg-slate-100/70'
            }`}
          >
            <Home
              className="h-[22px] w-[22px]"
              strokeWidth={isHomeActive ? 2.6 : 2}
              fill={isHomeActive ? 'currentColor' : 'none'}
            />
          </Link>

          {/* Slot 2: Timed Topic Quiz Arena (Rounded Play Box Icon like Screenshot Slot 2) */}
          <Link
            href="/quiz/departmental-arena"
            aria-label="Topic Timed Quiz Arena"
            className={`relative flex items-center justify-center h-11 transition-all duration-150 active:scale-90 ${
              isArenaActive
                ? 'dock-3d-active-pill rounded-full px-4 text-[#0b192c]'
                : 'w-11 rounded-full text-slate-800 hover:bg-slate-100/70'
            }`}
          >
            <span
              className={`flex h-[23px] w-[23px] items-center justify-center rounded-[7px] border-2 ${
                isArenaActive
                  ? 'border-[#0b192c] bg-[#0b192c] text-amber-300'
                  : 'border-slate-900 text-slate-900'
              }`}
            >
              <Play className="h-3 w-3 fill-current ml-0.5" />
            </span>
          </Link>

          {/* Slot 3: Live Multiplayer & Quiz Lobby (Paper-Plane / Challenge Icon like Screenshot Slot 3) */}
          <Link
            href="/quiz"
            aria-label="Live Quiz Rooms"
            className={`relative flex items-center justify-center h-11 transition-all duration-150 active:scale-90 ${
              isLiveQuizActive
                ? 'dock-3d-active-pill rounded-full px-4 text-[#0b192c]'
                : 'w-11 rounded-full text-slate-800 hover:bg-slate-100/70'
            }`}
          >
            <Send
              className="h-[20px] w-[20px] -rotate-12"
              strokeWidth={isLiveQuizActive ? 2.5 : 2}
            />
          </Link>

          {/* Slot 4: Search / 100 Model Lookup (Magnifying Glass like Screenshot Slot 4) */}
          <Link
            href={searchHref}
            aria-label={isSignedIn ? 'Search Library' : '100 Model Exam Lookup'}
            className={`relative flex items-center justify-center h-11 transition-all duration-150 active:scale-90 ${
              isSearchActive
                ? 'dock-3d-active-pill rounded-full px-4 text-[#0b192c]'
                : 'w-11 rounded-full text-slate-800 hover:bg-slate-100/70'
            }`}
          >
            <Search
              className="h-[21px] w-[21px]"
              strokeWidth={isSearchActive ? 2.6 : 2.1}
            />
          </Link>

          {/* Slot 5: Mudra Emblem Avatar with Live Dot (Matches Screenshot Slot 5) */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open Mudra Quick Menu & Categories"
            className={`relative flex items-center justify-center h-11 transition-all duration-150 active:scale-90 ${
              drawerOpen
                ? 'dock-3d-active-pill rounded-full px-3'
                : 'w-11 rounded-full'
            }`}
          >
            <div className="relative h-8 w-8 rounded-full bg-[#0b192c] p-0.5 ring-2 ring-slate-200 shadow-md overflow-visible">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/mudrapublications_logo.jpeg"
                alt="Mudra Menu"
                className="h-full w-full rounded-full object-cover"
              />
              <span
                className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white ${
                  isSignedIn ? 'bg-emerald-500' : 'bg-[#ff4d4f]'
                }`}
              />
            </div>
          </button>
        </nav>
      </div>
    </>
  );
}
