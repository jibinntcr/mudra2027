'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import model100Questions from '@/features/quiz/document-writer-model-100.json';
import paper022Questions from '@/features/quiz/paper-022-registration-act-100.json';
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Sparkles,
  Trophy,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Search,
  Eye,
  GraduationCap,
  Layers,
  Users,
} from 'lucide-react';

interface OptionItem {
  optionId: string;
  textEn: string;
  textMl: string;
}

interface QuestionItem {
  questionId: string;
  order: number;
  partCode: string;
  sectionEn: string;
  sectionMl: string;
  reference: string;
  promptEn: string;
  promptMl: string;
  options: OptionItem[];
  correctOptionId: string;
  explanationEn: string;
  explanationMl: string;
  laymanTipEn: string;
  laymanTipMl: string;
}

const PART_FILTERS = [
  {
    code: 'ALL',
    labelEn: 'All 100 Questions (Q1–Q100)',
    labelMl: 'എല്ലാ 100 ചോദ്യങ്ങളും (Q1–Q100)',
    descEn: 'Complete Model Question Bank (Parts A to H)',
    descMl: 'ഭാഗം A മുതൽ H വരെയുള്ള മുഴുവൻ ചോദ്യങ്ങളും',
  },
  {
    code: 'Part A',
    labelEn: 'Part A: Basics & Deeds (Q1–Q20)',
    labelMl: 'ഭാഗം A: അടിസ്ഥാന വിവരങ്ങൾ (Q1–Q20)',
    descEn: 'Registration Act, Sub-Registrar, EC, BTR, FMB, POA, Sale, Gift, Mortgage, Lease, Will',
    descMl: 'രജിസ്ട്രേഷൻ നിയമം, സബ് രജിസ്ട്രാർ, EC, BTR, FMB, മുക്ത്യാർ, വിൽപത്രം',
  },
  {
    code: 'Part B',
    labelEn: 'Part B: Terms, Years & Records (Q21–Q40)',
    labelMl: 'ഭാഗം B: പ്രധാന പദങ്ങളും വർഷങ്ങളും (Q21–Q40)',
    descEn: 'Executant, Claimant, Act enactment years (1872–1959), Consideration, Mutation, Thandaper, Survey No.',
    descMl: 'എക്സിക്യൂട്ടന്റ്, നിയമങ്ങൾ നിലവിൽ വന്ന വർഷങ്ങൾ, പ്രതിഫലം, പോക്കുവരവ്, തണ്ടപ്പേർ',
  },
  {
    code: 'Part C',
    labelEn: 'Part C: Types of Deeds Explained (Q41–Q50)',
    labelMl: 'ഭാഗം C: വിവിധ ആധാരങ്ങൾ (Q41–Q50)',
    descEn: 'What is a Sale Deed, Gift, Settlement, Partition, Release, Mortgage, Lease, POA, EC & Certified Copy',
    descMl: 'തീറാധാരം, ദാനാധാരം, ധനനിശ്ചയം, ഭാഗപത്രം, ഒഴിമുറി, പണയം, പാട്ടം, EC, പകർപ്പ്',
  },
  {
    code: 'Part D',
    labelEn: 'Part D: Inside a Deed (Q51–Q60)',
    labelMl: 'ഭാഗം D: ആധാരത്തിലെ വിവരങ്ങൾ (Q51–Q60)',
    descEn: 'Sale Deed particulars, 4 Boundaries, Extent, Prior Title Deeds, Schedule, Attestation & Recitals',
    descMl: 'തീറാധാരത്തിലെ വിവരങ്ങൾ, 4 അതിരുകൾ, വിസ്തീർണ്ണം, മുന്നാധാരം, പട്ടിക, സാക്ഷ്യപ്പെടുത്തൽ',
  },
  {
    code: 'Part E',
    labelEn: 'Part E: Comparing Deeds & Succession (Q61–Q70)',
    labelMl: 'ഭാഗം E: ആധാരങ്ങളുടെ താരതമ്യം (Q61–Q70)',
    descEn: 'Sale vs Gift/Settlement/Release/Lease/Mortgage, POA vs Ownership, Intestate & Testamentary Succession',
    descMl: 'തീറാധാരവും മറ്റ് ആധാരങ്ങളും തമ്മിലുള്ള വ്യത്യാസം, പിന്തുടർച്ചാവകാശ നിയമങ്ങൾ',
  },
  {
    code: 'Part F',
    labelEn: 'Part F: Document Writer Duties & Stamp Law (Q71–Q80)',
    labelMl: 'ഭാഗം F: ആധാരമെഴുത്തുകാരന്റെ ചുമതലകൾ (Q71–Q80)',
    descEn: 'Duties of a Document Writer, SRO Jurisdiction, Registration Fee, Stamp Duty & Impounded Documents',
    descMl: 'ആധാരമെഴുത്തുകാരന്റെ ചുമതലകൾ, അധികാരപരിധി, മുദ്രവില, രജിസ്ട്രേഷൻ ഫീസ്',
  },
  {
    code: 'Part G',
    labelEn: 'Part G: Practical Deed Drafting Clauses (Q81–Q90)',
    labelMl: 'ഭാഗം G: പ്രായോഗിക ആധാരരചന (Q81–Q90)',
    descEn: 'Opening paragraph, Property Schedule, Title Recital, Possession, Indemnity, Redemption, Renewal & Default clauses',
    descMl: 'ആധാരത്തിന്റെ തുടക്കം, വസ്തു പട്ടിക, മുന്നാധാര വിവരണം, കൈവശം, നഷ്ടപരിഹാര വ്യവസ്ഥകൾ',
  },
  {
    code: 'Part H',
    labelEn: 'Part H: Title Verification & 15-Point Checklist (Q91–Q100)',
    labelMl: 'ഭാഗം H: മുന്നാധാര പരിശോധന & ചെക്ക്‌ലിസ്റ്റ് (Q91–Q100)',
    descEn: 'Previous Document No., Year, Sub-Division No., Encumbrance, Purpose of Registration & Final 15-Point Checklist',
    descMl: 'മുന്നാധാര നമ്പർ, സബ്-ഡിവിഷൻ നമ്പർ, ബാധ്യത, 15 ഇന അവസാന ചെക്ക്‌ലിസ്റ്റ്',
  },
];

export default function ExclusiveLaymanModelExamPage() {
  const [activeBank, setActiveBank] = useState<'model100' | 'paper022'>('model100');
  const [lang, setLang] = useState<'both' | 'ml' | 'en'>('both');
  const [viewMode, setViewMode] = useState<'interactive' | 'study_all'>('interactive');
  const [selectedPart, setSelectedPart] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [revealedTips, setRevealedTips] = useState<Record<string, boolean>>({});

  const allBankQuestions = useMemo<QuestionItem[]>(() => {
    return activeBank === 'model100'
      ? (model100Questions as unknown as QuestionItem[])
      : (paper022Questions as unknown as QuestionItem[]);
  }, [activeBank]);

  const filteredQuestions = useMemo(() => {
    return allBankQuestions.filter((q) => {
      if (activeBank === 'model100' && selectedPart !== 'ALL' && q.partCode !== selectedPart) {
        return false;
      }
      if (searchQuery.trim()) {
        const s = searchQuery.trim().toLowerCase();
        const matchPrompt =
          q.promptEn.toLowerCase().includes(s) ||
          q.promptMl.toLowerCase().includes(s) ||
          q.explanationEn.toLowerCase().includes(s) ||
          q.explanationMl.toLowerCase().includes(s) ||
          `q${q.order}` === s ||
          String(q.order) === s;
        if (!matchPrompt) return false;
      }
      return true;
    });
  }, [allBankQuestions, activeBank, selectedPart, searchQuery]);

  const safeCurrentIdx =
    filteredQuestions.length > 0
      ? Math.min(currentIdx, filteredQuestions.length - 1)
      : 0;
  const activeQuestion = filteredQuestions[safeCurrentIdx] || null;

  const stats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    for (const q of filteredQuestions) {
      const picked = answers[q.questionId];
      if (picked) {
        answered++;
        if (picked === q.correctOptionId) correct++;
      }
    }
    return { total: filteredQuestions.length, answered, correct };
  }, [filteredQuestions, answers]);

  function handleSelectOption(q: QuestionItem, optionId: string) {
    setAnswers((prev) => ({ ...prev, [q.questionId]: optionId }));
  }

  function handleResetProgress() {
    setAnswers({});
    setRevealedTips({});
    setCurrentIdx(0);
  }

  return (
    <div className="mx-auto max-w-6xl px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      {/* EXCLUSIVE HERO HEADER */}
      <div className="rounded-3xl bg-gradient-to-br from-[#0b192c] via-[#132743] to-mudra-950 p-5 sm:p-8 text-white shadow-2xl border border-amber-400/30">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-1 text-xs font-black text-[#0b192c]">
                <GraduationCap className="h-4 w-4" />
                <span>Exclusive Layman-Friendly Learning Quiz</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-xs font-bold text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>No Login Required • Instant Concept Builder</span>
              </span>
            </div>

            <h1 className="font-serif text-2xl sm:text-4xl font-bold text-white leading-tight">
              Kerala Document Writers’ Licence Exam — 100 Model Questions &amp; Concept Guide
            </h1>
            <p className="text-sm sm:text-base font-medium text-amber-300">
              കേരള ആധാരമെഴുത്ത് ലൈസൻസ് പരീക്ഷ — 100 മാതൃകാ ചോദ്യങ്ങളും ലളിതമായ പഠനസഹായിയും
            </p>
            <p className="text-xs sm:text-sm text-parchment-200 leading-relaxed">
              Designed so that even a beginner or layman can easily participate, test themselves,
              and learn every concept step-by-step in simple Malayalam and English (Parts A to H +
              Paper 022 Final Answer Key).
            </p>
          </div>

          {/* Quick Live Room & Lobby Switcher */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <Link
              href={`/quiz?code=${activeBank === 'model100' ? 'MOD100' : 'REG022'}`}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-3 text-xs font-black text-[#0b192c] hover:from-amber-300 hover:to-orange-400 shadow-lg transition active:scale-95"
            >
              <Users className="h-4 w-4" />
              <span>
                Play in Multiplayer Live Arena (Room: {activeBank === 'model100' ? 'MOD100' : 'REG022'})
              </span>
            </Link>
            <Link
              href="/quiz"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/10 border border-white/20 px-4 py-2.5 text-xs font-bold text-parchment-100 hover:bg-white/20 transition"
            >
              <Trophy className="h-3.5 w-3.5 text-amber-400" />
              <span>Back to Main Quiz Arena</span>
            </Link>
          </div>
        </div>

        {/* Question Bank Switcher + Language + Mode Controls */}
        <div className="mt-6 pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
          {/* Bank Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveBank('model100');
                setSelectedPart('ALL');
                setCurrentIdx(0);
              }}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black transition ${
                activeBank === 'model100'
                  ? 'bg-amber-400 text-[#0b192c] shadow-lg'
                  : 'bg-white/10 text-parchment-200 hover:bg-white/20 border border-white/15'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>100 Model Questions (Parts A–H Layman Guide)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveBank('paper022');
                setSelectedPart('ALL');
                setCurrentIdx(0);
              }}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black transition ${
                activeBank === 'paper022'
                  ? 'bg-amber-400 text-[#0b192c] shadow-lg'
                  : 'bg-white/10 text-parchment-200 hover:bg-white/20 border border-white/15'
              }`}
            >
              <Layers className="h-4 w-4" />
              <span>Paper 022 – Indian Registration Act (100 Official MCQs)</span>
            </button>
          </div>

          {/* Language & View Mode */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-xl bg-black/30 p-1 border border-white/15 text-xs">
              <button
                type="button"
                onClick={() => setLang('both')}
                className={`rounded-lg px-2.5 py-1 font-bold ${
                  lang === 'both' ? 'bg-amber-400 text-[#0b192c]' : 'text-parchment-200'
                }`}
              >
                EN + മലയാളം
              </button>
              <button
                type="button"
                onClick={() => setLang('ml')}
                className={`rounded-lg px-2.5 py-1 font-bold ${
                  lang === 'ml' ? 'bg-amber-400 text-[#0b192c]' : 'text-parchment-200'
                }`}
              >
                മലയാളം
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-lg px-2.5 py-1 font-bold ${
                  lang === 'en' ? 'bg-amber-400 text-[#0b192c]' : 'text-parchment-200'
                }`}
              >
                English
              </button>
            </div>

            <div className="flex items-center rounded-xl bg-black/30 p-1 border border-white/15 text-xs">
              <button
                type="button"
                onClick={() => setViewMode('interactive')}
                className={`rounded-lg px-3 py-1 font-bold ${
                  viewMode === 'interactive'
                    ? 'bg-emerald-400 text-[#0b192c]'
                    : 'text-parchment-200'
                }`}
              >
                Step-by-Step Quiz
              </button>
              <button
                type="button"
                onClick={() => setViewMode('study_all')}
                className={`rounded-lg px-3 py-1 font-bold ${
                  viewMode === 'study_all'
                    ? 'bg-emerald-400 text-[#0b192c]'
                    : 'text-parchment-200'
                }`}
              >
                All 100 Study View
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* TOPIC / PART PILLS (Parts A to H) + LIVE SCORE PROGRESS BAR */}
      <div className="rounded-3xl border border-mudra-200 bg-white p-4 sm:p-6 shadow-xs space-y-4">
        {activeBank === 'model100' && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-black uppercase tracking-wider text-mudra-700">
                Choose Topic Section (Parts A – H)
              </span>
              <span className="text-[11px] text-mudra-600">
                Tap any section to focus on those concepts
              </span>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1.5">
              {PART_FILTERS.map((pf) => {
                const isSelected = selectedPart === pf.code;
                return (
                  <button
                    key={pf.code}
                    type="button"
                    onClick={() => {
                      setSelectedPart(pf.code);
                      setCurrentIdx(0);
                    }}
                    className={`shrink-0 rounded-2xl px-3.5 py-2 text-xs font-bold transition ${
                      isSelected
                        ? 'bg-[#0b192c] text-amber-300 shadow-md border border-amber-400/50'
                        : 'bg-parchment-50 text-mudra-900 border border-mudra-200 hover:bg-mudra-100'
                    }`}
                  >
                    {lang === 'ml' ? pf.labelMl : pf.labelEn}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Search + Score Summary Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-mudra-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentIdx(0);
              }}
              placeholder="Search any concept (e.g. Sale Deed, BTR, EC, Thandaper, Will, Q25)…"
              className="w-full rounded-2xl border border-mudra-300 bg-parchment-50 pl-10 pr-4 py-2 text-base sm:text-xs font-semibold text-mudra-950 focus:border-[#0b192c] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 font-bold text-emerald-950">
              Learned: <strong>{stats.answered}</strong> / {stats.total} • Correct:{' '}
              <strong className="text-emerald-700">{stats.correct}</strong>
            </div>

            {stats.answered > 0 && (
              <button
                type="button"
                onClick={handleResetProgress}
                className="inline-flex items-center gap-1.5 rounded-xl border border-mudra-300 bg-white px-3 py-2 font-bold text-mudra-800 hover:bg-parchment-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Answers</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* MODE 1: STEP-BY-STEP INTERACTIVE LAYMAN LEARNING QUIZ */}
      {viewMode === 'interactive' && activeQuestion && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Quick Question Number Navigator */}
          <aside className="lg:col-span-4 order-2 lg:order-1 rounded-3xl border border-mudra-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-mudra-100 pb-3">
              <div>
                <h2 className="font-serif text-base font-bold text-mudra-950">
                  Question Navigator
                </h2>
                <p className="text-[11px] text-mudra-600">
                  Jump to any question ({filteredQuestions.length} listed)
                </p>
              </div>
              <span className="rounded-xl bg-[#0b192c] px-2.5 py-1 font-mono text-xs font-black text-amber-300">
                Q{activeQuestion.order}
              </span>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-5 gap-1.5 max-h-[380px] overflow-y-auto pr-1">
              {filteredQuestions.map((q, idx) => {
                const picked = answers[q.questionId];
                const isCurrent = idx === safeCurrentIdx;
                const isRight = picked && picked === q.correctOptionId;
                const isWrong = picked && picked !== q.correctOptionId;

                let btnClass =
                  'bg-parchment-50 text-mudra-800 border-mudra-200 hover:bg-mudra-100';
                if (isCurrent) {
                  btnClass = 'bg-[#0b192c] text-amber-300 border-[#0b192c] ring-2 ring-amber-400';
                } else if (isRight) {
                  btnClass = 'bg-emerald-600 text-white border-emerald-600';
                } else if (isWrong) {
                  btnClass = 'bg-rose-600 text-white border-rose-600';
                }

                return (
                  <button
                    key={q.questionId}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-9 rounded-xl border font-mono text-xs font-black transition ${btnClass}`}
                  >
                    {q.order}
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-mudra-100 flex items-center justify-between text-[11px] text-mudra-600">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600 inline-block" /> Correct
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-600 inline-block" /> Try Again
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0b192c] inline-block" /> Current
              </span>
            </div>
          </aside>

          {/* Right Column: Main Interactive Learning Card */}
          <main className="lg:col-span-8 order-1 lg:order-2 space-y-5">
            <div className="rounded-3xl border-2 border-mudra-200 bg-white p-5 sm:p-8 shadow-md space-y-6">
              {/* Top Question Meta */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-xl bg-[#0b192c] px-3 py-1 font-mono text-xs font-black text-amber-300">
                    Question #{activeQuestion.order} of {allBankQuestions.length}
                  </span>
                  <span className="rounded-xl bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-black text-mudra-950">
                    {lang === 'ml' ? activeQuestion.sectionMl : activeQuestion.sectionEn}
                  </span>
                </div>

                {/* Need a Hint / Show Answer Toggle for Layman Learning */}
                <button
                  type="button"
                  onClick={() =>
                    setRevealedTips((prev) => ({
                      ...prev,
                      [activeQuestion.questionId]: !prev[activeQuestion.questionId],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-300 px-3 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-100 transition"
                >
                  <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
                  <span>
                    {revealedTips[activeQuestion.questionId]
                      ? 'Hide Concept Tip'
                      : 'Show Simple Concept Tip 💡'}
                  </span>
                </button>
              </div>

              {/* Question Prompt in English & Malayalam */}
              <div className="rounded-2xl bg-parchment-50 p-5 border border-mudra-200 space-y-2">
                {(lang === 'both' || lang === 'en') && (
                  <h2 className="font-serif text-lg sm:text-2xl font-bold text-mudra-950 leading-snug">
                    {activeQuestion.promptEn}
                  </h2>
                )}
                {(lang === 'both' || lang === 'ml') && (
                  <p
                    className={`${
                      lang === 'ml'
                        ? 'font-serif text-lg sm:text-2xl font-bold text-mudra-950'
                        : 'text-base sm:text-lg font-semibold text-mudra-800'
                    } leading-snug`}
                  >
                    {activeQuestion.promptMl}
                  </p>
                )}
              </div>

              {/* Optional Pre-Answer Concept Tip */}
              {revealedTips[activeQuestion.questionId] &&
                !answers[activeQuestion.questionId] && (
                  <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/90 p-4 text-xs sm:text-sm text-amber-950 space-y-1.5">
                    <div className="flex items-center gap-2 font-black text-amber-900">
                      <Lightbulb className="h-4 w-4 text-amber-600" />
                      <span>Layman Concept Guide (ലളിതമായ വിശദീകരണം):</span>
                    </div>
                    {(lang === 'both' || lang === 'en') && (
                      <p className="font-medium">{activeQuestion.laymanTipEn}</p>
                    )}
                    {(lang === 'both' || lang === 'ml') && (
                      <p className="font-semibold text-mudra-900">{activeQuestion.laymanTipMl}</p>
                    )}
                  </div>
                )}

              {/* 4 Answer Choices */}
              <div className="grid grid-cols-1 gap-3.5">
                {activeQuestion.options.map((opt) => {
                  const pickedOptionId = answers[activeQuestion.questionId];
                  const isAnswered = Boolean(pickedOptionId);
                  const isThisPicked = pickedOptionId === opt.optionId;
                  const isCorrectOption = opt.optionId === activeQuestion.correctOptionId;

                  let cardClass =
                    'border-mudra-200 bg-white hover:border-[#0b192c] hover:bg-parchment-50 text-mudra-950';
                  let badgeClass = 'bg-[#0b192c] text-amber-300';

                  if (isAnswered) {
                    if (isCorrectOption) {
                      cardClass =
                        'border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/40';
                      badgeClass = 'bg-emerald-600 text-white';
                    } else if (isThisPicked && !isCorrectOption) {
                      cardClass = 'border-rose-500 bg-rose-50 text-rose-950';
                      badgeClass = 'bg-rose-600 text-white';
                    } else {
                      cardClass = 'border-mudra-200 bg-gray-50/70 text-gray-500 opacity-75';
                      badgeClass = 'bg-gray-300 text-gray-700';
                    }
                  }

                  return (
                    <button
                      key={opt.optionId}
                      type="button"
                      onClick={() => handleSelectOption(activeQuestion, opt.optionId)}
                      data-testid={`model-option-${opt.optionId}`}
                      className={`w-full text-left rounded-2xl border-2 p-4 sm:p-5 transition flex items-start gap-3.5 shadow-2xs active:scale-[0.99] ${cardClass}`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-black mt-0.5 ${badgeClass}`}
                      >
                        {opt.optionId}
                      </span>

                      <div className="flex-1 min-w-0 space-y-1">
                        {(lang === 'both' || lang === 'en') && (
                          <div className="text-sm sm:text-base font-bold leading-snug">
                            {opt.textEn}
                          </div>
                        )}
                        {(lang === 'both' || lang === 'ml') && (
                          <div
                            className={`${
                              lang === 'ml'
                                ? 'text-sm sm:text-base font-bold'
                                : 'text-xs sm:text-sm font-semibold opacity-90'
                            } leading-snug`}
                          >
                            {opt.textMl}
                          </div>
                        )}
                      </div>

                      {isAnswered && isCorrectOption && (
                        <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-black text-white">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Correct</span>
                        </span>
                      )}
                      {isAnswered && isThisPicked && !isCorrectOption && (
                        <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1 text-[11px] font-black text-white">
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Your Pick</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* INSTANT CONCEPT LEARNING CARD (Appears immediately when user clicks any option) */}
              {answers[activeQuestion.questionId] && (
                <div
                  data-testid="layman-concept-explanation"
                  className={`rounded-3xl border-2 p-5 sm:p-6 space-y-3 ${
                    answers[activeQuestion.questionId] === activeQuestion.correctOptionId
                      ? 'border-emerald-500 bg-emerald-50/90 text-emerald-950'
                      : 'border-amber-500 bg-amber-50/95 text-mudra-950'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-black text-base">
                      {answers[activeQuestion.questionId] === activeQuestion.correctOptionId ? (
                        <>
                          <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                          <span>Spot On! Correct Answer: Option {activeQuestion.correctOptionId}</span>
                        </>
                      ) : (
                        <>
                          <Lightbulb className="h-6 w-6 text-amber-600" />
                          <span>
                            Let’s Learn This Concept! Correct Answer is Option{' '}
                            {activeQuestion.correctOptionId}
                          </span>
                        </>
                      )}
                    </div>
                    <span className="rounded-lg bg-black/10 px-2.5 py-1 font-mono text-[11px] font-bold">
                      {activeQuestion.reference}
                    </span>
                  </div>

                  {/* Bilingual Explanation */}
                  <div className="space-y-1.5 text-xs sm:text-sm leading-relaxed">
                    {(lang === 'both' || lang === 'en') && (
                      <p className="font-semibold">{activeQuestion.explanationEn}</p>
                    )}
                    {(lang === 'both' || lang === 'ml') && (
                      <p className="font-bold text-mudra-900">{activeQuestion.explanationMl}</p>
                    )}
                  </div>

                  {/* Layman Memory Tip Box */}
                  <div className="rounded-2xl bg-white/90 border border-emerald-300/80 p-3.5 text-xs sm:text-sm space-y-1">
                    <div className="flex items-center gap-1.5 font-black text-[#0b192c]">
                      <Sparkles className="h-4 w-4 text-amber-500" />
                      <span>Simple Layman Takeaway (എളുപ്പത്തിൽ ഓർക്കാൻ):</span>
                    </div>
                    {(lang === 'both' || lang === 'en') && (
                      <p className="text-mudra-800">{activeQuestion.laymanTipEn}</p>
                    )}
                    {(lang === 'both' || lang === 'ml') && (
                      <p className="font-semibold text-mudra-950">{activeQuestion.laymanTipMl}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Bottom Previous / Next Navigation Buttons */}
              <div className="pt-3 border-t border-mudra-100 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={safeCurrentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-2 rounded-2xl border border-mudra-300 bg-white px-5 py-3 text-xs font-black text-mudra-900 hover:bg-parchment-100 disabled:opacity-40 transition"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>

                <span className="text-xs font-bold text-mudra-600">
                  {safeCurrentIdx + 1} / {filteredQuestions.length}
                </span>

                <button
                  type="button"
                  disabled={safeCurrentIdx >= filteredQuestions.length - 1}
                  onClick={() =>
                    setCurrentIdx((i) => Math.min(filteredQuestions.length - 1, i + 1))
                  }
                  data-testid="model-next-btn"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#0b192c] px-6 py-3 text-xs font-black text-amber-300 hover:bg-mudra-900 disabled:opacity-40 shadow-md transition active:scale-95"
                >
                  <span>Next Concept Question</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </main>
        </div>
      )}

      {/* MODE 2: ALL 100 QUESTIONS STUDY & FLASHCARD VIEW */}
      {viewMode === 'study_all' && (
        <div className="space-y-4">
          {filteredQuestions.map((q) => {
            const correctOpt = q.options.find((o) => o.optionId === q.correctOptionId);
            return (
              <div
                key={q.questionId}
                className="rounded-3xl border border-mudra-200 bg-white p-5 sm:p-6 shadow-2xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-xl bg-[#0b192c] px-3 py-1 font-mono text-xs font-black text-amber-300">
                    Q{q.order} • {q.partCode}
                  </span>
                  <span className="text-xs font-bold text-mudra-600">
                    {lang === 'ml' ? q.sectionMl : q.sectionEn}
                  </span>
                </div>

                <div className="space-y-1">
                  {(lang === 'both' || lang === 'en') && (
                    <h3 className="font-serif text-base sm:text-lg font-bold text-mudra-950">
                      {q.promptEn}
                    </h3>
                  )}
                  {(lang === 'both' || lang === 'ml') && (
                    <p className="text-sm sm:text-base font-semibold text-mudra-800">
                      {q.promptMl}
                    </p>
                  )}
                </div>

                {correctOpt && (
                  <div className="rounded-2xl border border-emerald-300 bg-emerald-50/80 p-3.5 text-xs sm:text-sm space-y-1">
                    <div className="font-black text-emerald-900 flex items-center gap-1.5">
                      <Eye className="h-4 w-4 text-emerald-700" />
                      <span>Answer ({q.correctOptionId}):</span>
                    </div>
                    {(lang === 'both' || lang === 'en') && (
                      <p className="font-bold text-emerald-950">{correctOpt.textEn}</p>
                    )}
                    {(lang === 'both' || lang === 'ml') && (
                      <p className="font-bold text-emerald-900">{correctOpt.textMl}</p>
                    )}
                  </div>
                )}

                <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-3.5 text-xs space-y-1">
                  <div className="font-black text-amber-950 flex items-center gap-1.5">
                    <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
                    <span>Concept Explanation:</span>
                  </div>
                  {(lang === 'both' || lang === 'en') && (
                    <p className="text-mudra-800">{q.laymanTipEn}</p>
                  )}
                  {(lang === 'both' || lang === 'ml') && (
                    <p className="font-semibold text-mudra-950">{q.laymanTipMl}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
