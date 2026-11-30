'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Download,
  Hash,
  Layers,
  Lightbulb,
  Scale,
  FileText,
} from 'lucide-react';

interface DocumentHeaderAndDualGuideProps {
  docId: string;
  documentNumber: string;
  documentDateText?: string;
  titleEn: string;
  titleMl: string;
  summaryEn: string;
  summaryMl: string;
  categories: Array<{ slug: string; pathLabel: string }>;
  sourceId?: string;
  pageCount: number;
}

export function DocumentHeaderAndDualGuide({
  docId,
  documentNumber,
  documentDateText,
  titleEn,
  titleMl,
  summaryEn,
  summaryMl,
  categories,
  sourceId,
  pageCount,
}: DocumentHeaderAndDualGuideProps) {
  const [lang, setLang] = useState<'both' | 'ml' | 'en'>('both');

  const enParts = (summaryEn || '').split(' | ');
  const mlParts = (summaryMl || '').split(' | ');

  const laymanEn = enParts[0] || summaryEn;
  const expertEn = enParts[1] || '';
  const laymanMl = mlParts[0] || summaryMl;
  const expertMl = mlParts[1] || '';

  return (
    <div className="rounded-3xl border border-mudra-200 bg-white p-5 sm:p-7 shadow-xs mb-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
        <div className="space-y-3 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-xl bg-[#0b192c] px-3 py-1 font-mono text-xs font-bold text-amber-300">
                <Hash className="h-3.5 w-3.5" />
                {documentNumber}
              </span>
              {documentDateText && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-mudra-700">
                  <Calendar className="h-3.5 w-3.5" />
                  {documentDateText}
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-lg bg-parchment-100 border border-mudra-200 px-2.5 py-0.5 text-xs font-mono text-mudra-800">
                <FileText className="h-3.5 w-3.5" />
                {pageCount} {pageCount === 1 ? 'Page' : 'Pages'} PDF
              </span>
              {sourceId?.toLowerCase().endsWith('.pmd') && (
                <span className="rounded-lg bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-[11px] font-black text-mudra-950">
                  PageMaker (.pmd) Converted PDF
                </span>
              )}
            </div>

            {/* Bilingual Language Toggle */}
            <div className="inline-flex items-center rounded-xl bg-parchment-100 p-1 border border-mudra-200 text-xs">
              <button
                type="button"
                onClick={() => setLang('both')}
                className={`rounded-lg px-3 py-1 font-bold transition ${
                  lang === 'both' ? 'bg-[#0b192c] text-amber-300' : 'text-mudra-800'
                }`}
              >
                മലയാളം + English
              </button>
              <button
                type="button"
                onClick={() => setLang('ml')}
                className={`rounded-lg px-3 py-1 font-bold transition ${
                  lang === 'ml' ? 'bg-[#0b192c] text-amber-300' : 'text-mudra-800'
                }`}
              >
                മലയാളം
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-lg px-3 py-1 font-bold transition ${
                  lang === 'en' ? 'bg-[#0b192c] text-amber-300' : 'text-mudra-800'
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* Bilingual Titles */}
          <div className="space-y-1.5">
            {(lang === 'both' || lang === 'ml') && titleMl && (
              <h1 className="font-serif text-lg sm:text-2xl font-bold text-mudra-950 leading-snug">
                {titleMl}
              </h1>
            )}
            {(lang === 'both' || lang === 'en') && titleEn && (
              <p
                className={`${
                  lang === 'en'
                    ? 'font-serif text-lg sm:text-2xl font-bold text-mudra-950'
                    : 'text-sm sm:text-base font-semibold text-mudra-800'
                } leading-snug`}
              >
                {titleEn}
              </p>
            )}
          </div>

          {/* Assigned Categories */}
          <div className="pt-1 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-mudra-700">
              <Layers className="h-3.5 w-3.5" /> Categories:
            </span>
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/library/categories/${cat.slug}`}
                className="rounded-lg bg-parchment-100 border border-mudra-200 px-2.5 py-1 text-xs font-medium text-mudra-900 hover:bg-mudra-100"
              >
                {cat.pathLabel}
              </Link>
            ))}
          </div>
        </div>

        {/* Right Download Action */}
        <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-2 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-mudra-100">
          <a
            href={`/api/documents/${encodeURIComponent(docId)}/download`}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0b192c] px-5 py-3 text-xs font-bold text-amber-300 hover:bg-mudra-900 transition shadow"
          >
            <Download className="h-4 w-4" />
            <span>Download Official PDF</span>
          </a>
        </div>
      </div>

      {/* DUAL AUDIENCE KNOWLEDGE PANELS: 1) COMMON MAN / LAYMAN  2) LAWYER / SCRIBE / EXPERT */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-mudra-100">
        {/* Panel 1: Common Man / Layman Guide */}
        <div className="rounded-2xl border-2 border-amber-300/80 bg-amber-50/75 p-4 space-y-2">
          <div className="flex items-center gap-2 font-black text-xs sm:text-sm text-amber-950">
            <Lightbulb className="h-4 w-4 text-amber-600 shrink-0" />
            <span>Common Man &amp; Citizen Guide (സാധാരണക്കാർക്ക് ലളിതമായ വിവരണം)</span>
          </div>
          {(lang === 'both' || lang === 'ml') && laymanMl && (
            <p className="text-xs sm:text-sm font-medium text-mudra-950 leading-relaxed">
              {laymanMl}
            </p>
          )}
          {(lang === 'both' || lang === 'en') && laymanEn && (
            <p className="text-xs sm:text-sm text-mudra-800 leading-relaxed">
              {laymanEn}
            </p>
          )}
        </div>

        {/* Panel 2: Lawyer, Document Writer & Domain Expert Reference */}
        <div className="rounded-2xl border-2 border-mudra-300 bg-parchment-50 p-4 space-y-2">
          <div className="flex items-center gap-2 font-black text-xs sm:text-sm text-[#0b192c]">
            <Scale className="h-4 w-4 text-mudra-800 shrink-0" />
            <span>Lawyer, Document Writer &amp; Expert Reference (നിയമ വിദഗ്ദ്ധർക്ക്)</span>
          </div>
          {(lang === 'both' || lang === 'ml') && (expertMl || laymanMl) && (
            <p className="text-xs sm:text-sm font-medium text-mudra-950 leading-relaxed">
              {expertMl || laymanMl}
            </p>
          )}
          {(lang === 'both' || lang === 'en') && (expertEn || laymanEn) && (
            <p className="text-xs sm:text-sm text-mudra-800 leading-relaxed">
              {expertEn || laymanEn}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
