'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  ArrowUpRight,
  CheckCircle2,
  Lightbulb,
  Scale,
  Globe,
} from 'lucide-react';
import type { SearchLibraryResultItem } from '@/features/search/service';

const CATEGORY_LABELS: Record<string, string> = {
  'mudra-publications-books': 'Mudra Books',
  'mudra-books-pramanam': 'Pramanam & Handbooks',
  'mudra-licence-welfare-rules': 'Licence & Welfare Rules',
  'deed-templates-board-of-revenue': 'Deed Templates & BoR',
  'deeds-conveyance-sale': 'Sale & Conveyance',
  'deeds-family-settlement-partition': 'Settlement, Partition & Gift',
  'deeds-mortgage-lease-rectification': 'Mortgage, Lease & Rectification',
  'high-court-judgments-case-law': 'High Court Judgments',
  'hc-stamp-duty-rectification-partition': 'HC: Stamp Duty & Partition',
  'hc-attachments-sarfaesi-cancellation': 'HC: Attachments & SARFAESI',
  'hc-societies-marriage-cooperatives': 'HC: Societies & Marriage',
  'acts-rules-orders-circulars': 'Acts, Orders & Circulars',
  'acts-registration-stamp-circulars': 'Registration & Stamp Circulars',
  'general-govt-orders-rti': 'Govt Orders & RTI',
  'chitty-act-rules-forms': 'Chitty Act & Forms',
  'chitty-act-guides-fees': 'Chitty Act & Fee Tables',
  'kcfr-2012-statutory-forms': 'KCFR 2012 Forms (I–XXVII)',
  'departmental-tests-study-material': 'Departmental Tests & KSR',
  'kerala-registration-test-papers': 'Registration Test Papers',
  'ksr-service-rules-study-notes': 'KSR & Service Rules',
  'pagemaker-pmd-converted-editions': 'PageMaker (.pmd) PDFs',
  'aadharam-ezhuthu-exam': 'Aadharam Ezhuthu Exam',
};

export function DocumentCard({
  doc,
  defaultLang = 'both',
}: {
  doc: SearchLibraryResultItem;
  defaultLang?: 'both' | 'ml' | 'en';
}) {
  const [cardLang, setCardLang] = useState<'both' | 'ml' | 'en'>(defaultLang);

  const rootSlugs = new Set([
    'mudra-publications-books',
    'deed-templates-board-of-revenue',
    'high-court-judgments-case-law',
    'acts-rules-orders-circulars',
    'chitty-act-rules-forms',
    'departmental-tests-study-material',
  ]);
  const specificCategories = doc.categorySlugs
    .filter((s) => !rootSlugs.has(s))
    .slice(0, 2);
  const displayCategories =
    specificCategories.length > 0 ? specificCategories : doc.categorySlugs.slice(0, 1);

  // Split summary into Layman Guide vs Lawyer/Expert Reference
  const enParts = (doc.summaryEn || '').split(' | ');
  const mlParts = (doc.summaryMl || '').split(' | ');

  const laymanEn = enParts[0] || doc.summaryEn;
  const expertEn = enParts[1] || '';
  const laymanMl = mlParts[0] || doc.summaryMl;
  const expertMl = mlParts[1] || '';

  return (
    <div
      className="group flex flex-col sm:flex-row gap-4 rounded-2xl border border-mudra-200/90 bg-white p-4 sm:p-5 shadow-2xs hover:border-mudra-400 hover:shadow-md transition"
      data-testid="document-card"
    >
      {/* Authenticated Thumbnail Preview */}
      <Link
        href={`/library/documents/${doc.slug}`}
        className="shrink-0 self-start overflow-hidden rounded-xl border border-mudra-200 bg-parchment-100 w-24 h-32 hidden sm:block shadow-2xs"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/api/documents/${encodeURIComponent(doc.docId)}/thumbnail`}
          alt={doc.documentNumber}
          className="h-full w-full object-cover group-hover:scale-105 transition duration-200"
          loading="lazy"
          decoding="async"
        />
      </Link>

      <div className="flex-1 min-w-0 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-lg bg-[#0b192c] px-2.5 py-1 font-mono text-xs font-bold text-amber-300 shadow-2xs">
                {doc.documentNumber}
              </span>

              {doc.exactNumberMatch && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 border border-emerald-300 px-2 py-0.5 text-[11px] font-bold text-emerald-900">
                  <CheckCircle2 className="h-3 w-3 text-emerald-700" />
                  Exact ID / Order Match
                </span>
              )}

              {doc.documentDateText && (
                <span className="inline-flex items-center gap-1 text-xs text-mudra-600">
                  <Calendar className="h-3 w-3" />
                  {doc.documentDateText}
                </span>
              )}
            </div>

            {/* Instant Malayalam / English Toggle per Document Card */}
            <div className="inline-flex items-center rounded-xl bg-parchment-100 p-0.5 border border-mudra-200 text-[10px]">
              <button
                type="button"
                onClick={() => setCardLang('both')}
                className={`rounded-lg px-2 py-0.5 font-bold transition ${
                  cardLang === 'both' ? 'bg-[#0b192c] text-amber-300' : 'text-mudra-700'
                }`}
              >
                മലയാളം + EN
              </button>
              <button
                type="button"
                onClick={() => setCardLang('ml')}
                className={`rounded-lg px-2 py-0.5 font-bold transition ${
                  cardLang === 'ml' ? 'bg-[#0b192c] text-amber-300' : 'text-mudra-700'
                }`}
              >
                മലയാളം
              </button>
              <button
                type="button"
                onClick={() => setCardLang('en')}
                className={`rounded-lg px-2 py-0.5 font-bold transition ${
                  cardLang === 'en' ? 'bg-[#0b192c] text-amber-300' : 'text-mudra-700'
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* Bilingual Title */}
          <Link
            href={`/library/documents/${doc.slug}`}
            className="block space-y-1 group-hover:text-mudra-700"
          >
            {(cardLang === 'both' || cardLang === 'ml') && doc.titleMl && (
              <div className="font-semibold text-base text-mudra-950 leading-snug">
                {doc.titleMl}
              </div>
            )}
            {(cardLang === 'both' || cardLang === 'en') && doc.titleEn && (
              <div
                className={`${
                  cardLang === 'en'
                    ? 'font-semibold text-base text-mudra-950'
                    : 'font-serif text-sm font-medium text-mudra-800'
                } leading-snug`}
              >
                {doc.titleEn}
              </div>
            )}
          </Link>

          {/* Dual Audience Summary Boxes: Layman (Common Man) + Lawyer/Expert */}
          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
            {/* Common Man / Layman Box */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-2.5 space-y-1">
              <div className="flex items-center gap-1.5 font-black text-amber-950 text-[11px]">
                <Lightbulb className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                <span>For Common Man / Citizen (സാധാരണക്കാർക്ക്):</span>
              </div>
              {(cardLang === 'both' || cardLang === 'ml') && laymanMl && (
                <p className="text-mudra-900 leading-relaxed line-clamp-2">{laymanMl}</p>
              )}
              {(cardLang === 'both' || cardLang === 'en') && laymanEn && (
                <p className="text-mudra-700 leading-relaxed line-clamp-2">{laymanEn}</p>
              )}
            </div>

            {/* Lawyer / Document Writer / Expert Box */}
            {(expertEn || expertMl) && (
              <div className="rounded-xl border border-mudra-200 bg-parchment-50/90 p-2.5 space-y-1">
                <div className="flex items-center gap-1.5 font-black text-[#0b192c] text-[11px]">
                  <Scale className="h-3.5 w-3.5 text-mudra-700 shrink-0" />
                  <span>For Lawyers &amp; Scribes (നിയമ വിദഗ്ദ്ധർക്ക്):</span>
                </div>
                {(cardLang === 'both' || cardLang === 'ml') && expertMl && (
                  <p className="text-mudra-900 leading-relaxed line-clamp-2">{expertMl}</p>
                )}
                {(cardLang === 'both' || cardLang === 'en') && expertEn && (
                  <p className="text-mudra-700 leading-relaxed line-clamp-2">{expertEn}</p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="pt-2.5 border-t border-mudra-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {displayCategories.map((catSlug) => (
              <Link
                key={catSlug}
                href={`/library/categories/${catSlug}`}
                className="rounded-lg bg-parchment-100 border border-mudra-200 px-2.5 py-1 text-[11px] font-medium text-mudra-800 hover:bg-mudra-100 active:scale-95"
              >
                {CATEGORY_LABELS[catSlug] || catSlug}
              </Link>
            ))}
            <span className="inline-flex items-center gap-1 rounded-lg bg-mudra-50 px-2 py-0.5 text-[10px] font-mono text-mudra-600">
              <Globe className="h-3 w-3" />
              {doc.pageCount} {doc.pageCount === 1 ? 'Page' : 'Pages'}
            </span>
          </div>

          <Link
            href={`/library/documents/${doc.slug}`}
            className="inline-flex items-center gap-1 rounded-xl bg-[#0b192c] px-3.5 py-1.5 text-xs font-bold text-amber-300 hover:bg-mudra-900 active:scale-95"
          >
            <span>Open PDF &amp; Legal Guide</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
