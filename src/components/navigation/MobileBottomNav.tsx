'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Search,
  FolderTree,
  Shield,
  LogIn,
  Info,
  X,
  ChevronRight,
  LogOut,
  BookOpen,
  Trophy,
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
  { slug: 'aadharam-ezhuthu-exam', nameEn: 'Aadharam Ezhuthu Exam Quiz', nameMl: 'ആധാരമെഴുത്ത് ലൈസൻസ് പരീക്ഷ' },
];

export function MobileBottomNav({
  mode,
  userRole,
  userDisplayName,
  userLoginId,
}: MobileBottomNavProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isQuiz = pathname.startsWith('/quiz');

  if (mode === 'public') {
    return (
      <nav
        aria-label="Mobile App Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-mudra-200/80 bg-white/95 backdrop-blur-lg shadow-[0_-4px_20px_rgba(0,0,0,0.08)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4 h-16">
          <Link
            href="/"
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition active:scale-95 ${
              pathname === '/' ? 'text-mudra-800' : 'text-mudra-500'
            }`}
          >
            <Home className="h-5 w-5" />
            <span>Home</span>
          </Link>
          <Link
            href="/quiz"
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition active:scale-95 ${
              isQuiz ? 'text-amber-600' : 'text-mudra-700'
            }`}
          >
            <Trophy className="h-5 w-5" />
            <span>Quiz</span>
          </Link>
          <Link
            href="/about"
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition active:scale-95 ${
              pathname === '/about' ? 'text-mudra-800' : 'text-mudra-500'
            }`}
          >
            <Info className="h-5 w-5" />
            <span>About</span>
          </Link>
          <Link
            href="/login"
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition active:scale-95 ${
              pathname === '/login'
                ? 'text-amber-600'
                : 'text-mudra-900'
            }`}
          >
            <div className="flex h-7 w-12 items-center justify-center rounded-full bg-mudra-900 text-amber-300">
              <LogIn className="h-4 w-4" />
            </div>
            <span>Sign In</span>
          </Link>
        </div>
      </nav>
    );
  }

  const isLibraryHome = pathname === '/library';
  const isSearch = pathname.startsWith('/library/search');
  const isCategories = pathname.startsWith('/library/categories');
  const isAdmin = pathname.startsWith('/admin');

  return (
    <>
      {drawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-xs">
          <div className="max-h-[82vh] w-full rounded-t-3xl bg-white shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200">
            <div className="bg-[#0b192c] text-white px-5 pt-3 pb-4">
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-white/25" />
              <div className="flex items-center justify-between">
                <MudraBrandLogo
                  size="sm"
                  theme="dark"
                  subtitle={userDisplayName ? `${userDisplayName} (${userLoginId})` : 'Quick Categories'}
                />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
                  aria-label="Close Menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-1.5">
              <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-mudra-600">
                Browse Eaadharam Categories
              </p>
              {QUICK_CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/library/categories/${cat.slug}`}
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center justify-between rounded-xl border border-mudra-100 bg-parchment-50/80 px-3.5 py-3 text-xs font-semibold text-mudra-950 active:bg-mudra-100"
                >
                  <div>
                    <div className="text-sm font-bold text-mudra-950">{cat.nameEn}</div>
                    <div className="text-xs text-mudra-700">{cat.nameMl}</div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-mudra-500" />
                </Link>
              ))}
            </div>

            <div className="border-t border-mudra-100 bg-parchment-50 px-5 py-3.5 flex items-center justify-between">
              <span className="text-xs font-medium text-mudra-700">
                Role: <strong className="uppercase">{userRole || 'reader'}</strong>
              </span>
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
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="Mobile Library Bottom Tab Bar"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-mudra-800/80 bg-[#0b192c]/95 text-parchment-200 backdrop-blur-lg shadow-[0_-6px_24px_rgba(0,0,0,0.25)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className={`grid ${userRole === 'admin' ? 'grid-cols-5' : 'grid-cols-4'} h-16`}>
          <Link
            href="/library"
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition active:scale-95 ${
              isLibraryHome ? 'text-amber-400' : 'text-parchment-300'
            }`}
          >
            <BookOpen className="h-5 w-5" />
            <span>Library</span>
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition active:scale-95 ${
              isCategories || drawerOpen ? 'text-amber-400' : 'text-parchment-300'
            }`}
          >
            <FolderTree className="h-5 w-5" />
            <span>Categories</span>
          </button>

          <Link
            href="/library/search"
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition active:scale-95 ${
              isSearch ? 'text-amber-400' : 'text-parchment-300'
            }`}
          >
            <Search className="h-5 w-5" />
            <span>Search</span>
          </Link>

          <Link
            href="/quiz"
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition active:scale-95 ${
              isQuiz ? 'text-amber-400' : 'text-parchment-300'
            }`}
          >
            <Trophy className="h-5 w-5" />
            <span>Quiz</span>
          </Link>

          {userRole === 'admin' && (
            <Link
              href="/admin?tab=quizzes"
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition active:scale-95 ${
                isAdmin ? 'text-amber-400' : 'text-parchment-300'
              }`}
            >
              <Shield className="h-5 w-5" />
              <span>Admin</span>
            </Link>
          )}
        </div>
      </nav>
    </>
  );
}
