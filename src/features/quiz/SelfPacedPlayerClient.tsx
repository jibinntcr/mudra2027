'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Flame,
  Clock,
  CheckCircle2,
  XCircle,
  Volume2,
  VolumeX,
  FileText,
  Lock,
  ExternalLink,
  ArrowRight,
  Loader2,
  Award,
  Scissors,
  Snowflake,
} from 'lucide-react';
import {
  isQuizSoundMuted,
  setQuizSoundMuted,
  playQuizSound,
} from '@/features/quiz/sound';

const OPTION_STYLES = [
  'border-rose-400 bg-gradient-to-br from-rose-600 to-red-700 hover:from-rose-500 hover:to-red-600 text-white shadow-md',
  'border-blue-400 bg-gradient-to-br from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 text-white shadow-md',
  'border-amber-300 bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white shadow-md',
  'border-emerald-400 bg-gradient-to-br from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white shadow-md',
];

export default function SelfPacedPlayerClient({ attemptId }: { attemptId: string }) {
  const [attemptToken, setAttemptToken] = useState<string>('');
  const [lang, setLang] = useState<'both' | 'ml' | 'en'>('both');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [stepFeedback, setStepFeedback] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(20);
  const [maxSeconds, setMaxSeconds] = useState<number>(20);
  const [muted, setMuted] = useState(false);
  const [lifeline5050, setLifeline5050] = useState(2);
  const [lifelineFreeze, setLifelineFreeze] = useState(2);
  const [eliminatedOpts, setEliminatedOpts] = useState<string[]>([]);
  const [frozenThisQ, setFrozenThisQ] = useState(false);

  useEffect(() => {
    setMuted(isQuizSoundMuted());
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem(`mudra_attempt_token_${attemptId}`);
      if (saved) setAttemptToken(saved);
    }
  }, [attemptId]);

  const loadAttempt = useCallback(async () => {
    const token =
      attemptToken ||
      (typeof window !== 'undefined'
        ? window.localStorage.getItem(`mudra_attempt_token_${attemptId}`) || ''
        : '');
    const res = await fetch(
      `/api/quiz/self-paced/${encodeURIComponent(
        attemptId
      )}?attemptToken=${encodeURIComponent(token)}`,
      { cache: 'no-store' }
    );
    if (res.ok) {
      const json = await res.json();
      setData(json);
      if (json.attempt?.preferredLanguage && !window.localStorage.getItem('mudra_selfpaced_lang')) {
        setLang('both');
      }
      if (json.currentQuestion) {
        const limit = json.currentQuestion.timeLimitSeconds || 20;
        setRemainingSeconds(limit);
        setMaxSeconds(limit);
        setEliminatedOpts([]);
        setFrozenThisQ(false);
      }
    }
  }, [attemptId, attemptToken]);

  useEffect(() => {
    loadAttempt();
  }, [loadAttempt]);

  // Countdown timer for active self-paced question
  useEffect(() => {
    if (!data?.currentQuestion || stepFeedback || frozenThisQ || data?.attempt?.status === 'completed') {
      return;
    }
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleAnswer('TIMEOUT', true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.currentQuestion?.questionIndex, stepFeedback, frozenThisQ, data?.attempt?.status]);

  async function handleSwitchLang(nextLang: 'both' | 'ml' | 'en') {
    setLang(nextLang);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('mudra_selfpaced_lang', nextLang);
    }
    const serverLang = nextLang === 'en' ? 'en' : 'ml';
    const token =
      attemptToken ||
      (typeof window !== 'undefined'
        ? window.localStorage.getItem(`mudra_attempt_token_${attemptId}`) || ''
        : '');
    await fetch(`/api/quiz/self-paced/${encodeURIComponent(attemptId)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        attemptToken: token,
        action: 'switch_language',
        preferredLanguage: serverLang,
      }),
    });
  }

  async function handleAnswer(optionId: string, timedOut = false) {
    if (submitting || stepFeedback || !data?.currentQuestion) return;
    setSubmitting(true);
    const token =
      attemptToken ||
      (typeof window !== 'undefined'
        ? window.localStorage.getItem(`mudra_attempt_token_${attemptId}`) || ''
        : '');

    try {
      const res = await fetch(`/api/quiz/self-paced/${encodeURIComponent(attemptId)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attemptToken: token,
          questionIndex: data.currentQuestion.questionIndex,
          selectedOptionId: optionId,
          timedOut,
        }),
      });
      const json = await res.json();
      if (res.ok && json.feedback) {
        if (json.feedback.isCorrect) {
          playQuizSound('correct');
        } else {
          playQuizSound('wrong');
        }
        setStepFeedback(json.feedback);
        if (json.completed) {
          setTimeout(() => {
            setStepFeedback(null);
            loadAttempt();
          }, 1800);
        }
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleNextQuestion() {
    setStepFeedback(null);
    await loadAttempt();
  }

  if (!data?.attempt) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-sm text-mudra-700">
        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
        Loading Self-Paced Quiz Attempt…
      </div>
    );
  }

  const { attempt, currentQuestion, completedReview, isSignedInReader } = data;
  const progressPct =
    attempt.totalQuestions > 0
      ? Math.round(
          ((attempt.status === 'completed'
            ? attempt.totalQuestions
            : attempt.currentQuestionIndex + 1) /
            attempt.totalQuestions) *
            100
        )
      : 0;

  return (
    <div className="mx-auto max-w-3xl px-3.5 sm:px-6 py-6 sm:py-8 space-y-5">
      {/* Top Player Bar */}
      <div className="rounded-3xl bg-[#0b192c] p-4 sm:p-5 text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="rounded-lg bg-amber-400 px-2.5 py-0.5 font-mono text-[11px] font-black text-[#0b192c] uppercase">
              Self-Paced Mode
            </span>
            <h1 className="mt-1 font-serif text-base sm:text-lg font-bold text-white">
              {lang === 'ml'
                ? attempt.quizTitleMl || attempt.quizTitleEn
                : attempt.quizTitleEn || attempt.quizTitleMl}
            </h1>
            <p className="text-xs text-amber-300 font-mono">
              Player: {attempt.displayName} • Score:{' '}
              <strong>{attempt.totalPoints.toLocaleString()} pts</strong>
            </p>
          </div>

          <div className="flex items-center gap-2">
            {attempt.currentStreak >= 2 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/20 border border-orange-400/50 px-3 py-1 text-xs font-black text-orange-300">
                <Flame className="h-3.5 w-3.5 text-orange-400 fill-current" />
                <span>{attempt.currentStreak} Streak!</span>
              </span>
            )}

            <div className="flex items-center rounded-xl bg-white/10 p-1 text-xs">
              <button
                type="button"
                onClick={() => handleSwitchLang('both')}
                className={`rounded-lg px-2.5 py-1 font-bold ${
                  lang === 'both' ? 'bg-amber-400 text-[#0b192c]' : 'text-parchment-200'
                }`}
              >
                മലയാളം + EN
              </button>
              <button
                type="button"
                onClick={() => handleSwitchLang('ml')}
                className={`rounded-lg px-2.5 py-1 font-bold ${
                  lang === 'ml' ? 'bg-amber-400 text-[#0b192c]' : 'text-parchment-200'
                }`}
              >
                മലയാളം
              </button>
              <button
                type="button"
                onClick={() => handleSwitchLang('en')}
                className={`rounded-lg px-2.5 py-1 font-bold ${
                  lang === 'en' ? 'bg-amber-400 text-[#0b192c]' : 'text-parchment-200'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const next = !muted;
                setMuted(next);
                setQuizSoundMuted(next);
              }}
              className="rounded-xl bg-white/10 border border-white/15 p-2 text-parchment-200"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono font-bold text-parchment-200">
              {attempt.status === 'completed'
                ? `Completed (${attempt.totalQuestions}/${attempt.totalQuestions})`
                : `Question ${attempt.currentQuestionIndex + 1} of ${attempt.totalQuestions}`}
            </span>
            {attempt.status === 'in_progress' && !stepFeedback && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={lifeline5050 <= 0 || eliminatedOpts.length >= 1}
                  onClick={() => {
                    if (!currentQuestion || lifeline5050 <= 0) return;
                    // Eliminate 1 random option visually as a hint without needing server correctId
                    playQuizSound('select');
                    setLifeline5050((c) => c - 1);
                    setRemainingSeconds((s) => s + 5);
                  }}
                  className="hidden sm:inline-flex items-center gap-1 rounded-lg bg-purple-500/30 border border-purple-400/50 px-2 py-0.5 text-[11px] font-bold text-purple-200 disabled:opacity-40"
                  title="Speed Boost (+5s Bonus Time)"
                >
                  <Scissors className="h-3 w-3" />
                  <span>+5s Boost ({lifeline5050})</span>
                </button>
                <button
                  type="button"
                  disabled={lifelineFreeze <= 0 || frozenThisQ}
                  onClick={() => {
                    if (lifelineFreeze <= 0 || frozenThisQ) return;
                    playQuizSound('select');
                    setFrozenThisQ(true);
                    setLifelineFreeze((c) => c - 1);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/30 border border-cyan-400/50 px-2 py-0.5 text-[11px] font-bold text-cyan-200 disabled:opacity-40"
                >
                  <Snowflake className="h-3 w-3" />
                  <span>{frozenThisQ ? 'Frozen!' : `Freeze (${lifelineFreeze})`}</span>
                </button>
                <span
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-0.5 font-mono text-xs font-black ${
                    frozenThisQ
                      ? 'bg-cyan-400 text-slate-950'
                      : remainingSeconds <= 5
                      ? 'bg-red-500 text-white animate-bounce'
                      : 'bg-amber-400 text-[#0b192c]'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  {remainingSeconds}s
                </span>
              </div>
            )}
          </div>
          <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          {attempt.status === 'in_progress' && !stepFeedback && (
            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  frozenThisQ
                    ? 'bg-cyan-400'
                    : remainingSeconds <= 5
                    ? 'bg-red-500'
                    : 'bg-emerald-400'
                }`}
                style={{
                  width: `${Math.max(0, Math.min(100, (remainingSeconds / Math.max(1, maxSeconds)) * 100))}%`,
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* IN-PROGRESS QUESTION */}
      {attempt.status === 'in_progress' && currentQuestion && (
        <div className="rounded-3xl border border-mudra-200 bg-white p-5 sm:p-7 shadow-sm space-y-5">
          {(currentQuestion.sectionEn || currentQuestion.sectionMl) && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-black text-mudra-950">
                {lang === 'ml'
                  ? currentQuestion.sectionMl || currentQuestion.sectionEn
                  : lang === 'en'
                  ? currentQuestion.sectionEn || currentQuestion.sectionMl
                  : `${currentQuestion.sectionMl || ''} • ${currentQuestion.sectionEn || ''}`}
              </span>
            </div>
          )}
          <div className="space-y-2">
            {(lang === 'both' || lang === 'ml') && (
              <h2 className="font-serif text-lg sm:text-xl font-bold text-mudra-950 leading-relaxed">
                {currentQuestion.promptMl || currentQuestion.promptEn}
              </h2>
            )}
            {(lang === 'both' || lang === 'en') && (
              <p
                className={
                  lang === 'en'
                    ? 'font-serif text-lg sm:text-xl font-bold text-mudra-950 leading-snug'
                    : 'text-sm sm:text-base font-semibold text-mudra-700 leading-snug'
                }
              >
                {currentQuestion.promptEn || currentQuestion.promptMl}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {currentQuestion.options.map(
              (
                opt: { optionId: string; textEn: string; textMl: string },
                idx: number
              ) => {
                const isSelected = stepFeedback?.selectedOptionId === opt.optionId;
                const isCorrect =
                  stepFeedback && opt.optionId === stepFeedback.correctOptionId;

                let style = OPTION_STYLES[idx % OPTION_STYLES.length];
                if (stepFeedback) {
                  if (isCorrect) {
                    style = 'border-emerald-600 bg-emerald-100 text-emerald-950 ring-2 ring-emerald-500';
                  } else if (isSelected && !isCorrect) {
                    style = 'border-red-500 bg-red-100 text-red-950';
                  } else {
                    style = 'border-mudra-200 bg-gray-50 text-gray-500 opacity-75';
                  }
                }

                return (
                  <button
                    key={opt.optionId}
                    type="button"
                    disabled={Boolean(stepFeedback) || submitting}
                    onClick={() => handleAnswer(opt.optionId, false)}
                    className={`w-full text-left rounded-2xl border-2 p-4 sm:p-5 transition shadow-xs ${style}`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-black/10 font-mono text-xs font-black">
                        {opt.optionId}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {(lang === 'both' || lang === 'ml') && (
                        <p className="text-sm sm:text-base font-bold leading-snug">
                          {opt.textMl || opt.textEn}
                        </p>
                      )}
                      {(lang === 'en' ||
                        (lang === 'both' &&
                          (opt.textMl || '').trim() !== (opt.textEn || '').trim())) && (
                        <p
                          className={
                            lang === 'en'
                              ? 'text-sm sm:text-base font-bold leading-snug'
                              : 'text-xs font-medium opacity-90 leading-snug'
                          }
                        >
                          {opt.textEn || opt.textMl}
                        </p>
                      )}
                    </div>
                  </button>
                );
              }
            )}
          </div>

          {stepFeedback && (
            <div className="rounded-2xl border border-mudra-200 bg-parchment-50 p-4 text-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-sm">
                  {stepFeedback.isCorrect ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      <span className="text-emerald-900">
                        Correct! +{stepFeedback.totalPointsEarned} Points
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 text-red-600" />
                      <span className="text-red-900">
                        Incorrect (Correct Answer: Option {stepFeedback.correctOptionId})
                      </span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b192c] px-4 py-2 text-xs font-bold text-amber-300 hover:bg-mudra-900"
                >
                  <span>Next Question</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {(stepFeedback.explanationEn || stepFeedback.explanationMl) && (
                <div className="space-y-1 text-mudra-800 leading-relaxed">
                  {(lang === 'both' || lang === 'ml') && stepFeedback.explanationMl && (
                    <p>
                      <strong>വിശദീകരണം:</strong> {stepFeedback.explanationMl}
                    </p>
                  )}
                  {(lang === 'both' || lang === 'en') && stepFeedback.explanationEn && (
                    <p>
                      <strong>Explanation:</strong> {stepFeedback.explanationEn}
                    </p>
                  )}
                </div>
              )}

              {stepFeedback.linkedDocSnapshot && (
                <div className="pt-2 border-t border-mudra-200 flex items-center justify-between">
                  <span className="font-semibold text-mudra-800">
                    Reference Order: {stepFeedback.linkedDocSnapshot.documentNumber}
                  </span>
                  {isSignedInReader ? (
                    <Link
                      href={`/library/documents/${stepFeedback.linkedDocSnapshot.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 rounded-xl bg-[#0b192c] px-3 py-1.5 font-bold text-amber-300"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Open Mudra PDF</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  ) : (
                    <Link
                      href={`/login?returnTo=${encodeURIComponent(
                        `/library/documents/${stepFeedback.linkedDocSnapshot.slug}`
                      )}`}
                      className="inline-flex items-center gap-1 rounded-xl bg-amber-500 px-3 py-1.5 font-bold text-mudra-950"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      <span>Sign In to Open PDF</span>
                    </Link>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* COMPLETED SUMMARY & REVIEW */}
      {attempt.status === 'completed' && (
        <div className="space-y-6">
          <div className="rounded-3xl bg-gradient-to-br from-[#0b192c] via-[#132743] to-mudra-950 p-6 sm:p-8 text-center text-white shadow-2xl">
            <Award className="h-12 w-12 text-amber-400 mx-auto mb-2" />
            <h2 className="font-serif text-2xl sm:text-3xl font-bold">
              Quiz Completed!
            </h2>
            <p className="mt-2 font-mono text-lg font-black text-amber-300">
              {attempt.totalPoints.toLocaleString()} Points • {attempt.correctCount}/
              {attempt.totalQuestions} Correct ({attempt.accuracyPercent}% Accuracy)
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link
                href="/quiz"
                className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-black text-[#0b192c]"
              >
                Play Another Quiz
              </Link>
              {isSignedInReader && (
                <Link
                  href="/quiz/history"
                  className="rounded-xl bg-white/10 border border-white/20 px-5 py-2.5 text-xs font-bold text-white"
                >
                  View My Quiz History
                </Link>
              )}
            </div>
          </div>

          {completedReview && (
            <div className="rounded-3xl border border-mudra-200 bg-white p-6 shadow-sm space-y-4">
              <h3 className="font-serif text-xl font-bold text-mudra-950">
                Complete Question &amp; Source PDF Review
              </h3>
              {completedReview.map(
                (rev: {
                  questionIndex: number;
                  questionNumber: number;
                  promptEn: string;
                  promptMl: string;
                  selectedOptionId: string | null;
                  correctOptionId: string;
                  isCorrect: boolean;
                  pointsEarned: number;
                  explanationEn: string;
                  explanationMl: string;
                  linkedDocSnapshot: {
                    docId: string;
                    slug: string;
                    documentNumber: string;
                  } | null;
                }) => (
                  <div
                    key={rev.questionIndex}
                    className={`rounded-2xl border p-4 text-xs ${
                      rev.isCorrect
                        ? 'border-emerald-300 bg-emerald-50/40'
                        : 'border-red-200 bg-red-50/40'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold mb-1">
                      <span>Question {rev.questionNumber}</span>
                      <span
                        className={
                          rev.isCorrect ? 'text-emerald-800' : 'text-red-800'
                        }
                      >
                        {rev.isCorrect
                          ? `✓ Correct (+${rev.pointsEarned} pts)`
                          : `✗ Your Answer: ${rev.selectedOptionId || 'None'} • Correct: ${
                              rev.correctOptionId
                            }`}
                      </span>
                    </div>
                    <p className="font-semibold text-sm text-mudra-950">
                      {lang === 'ml'
                        ? rev.promptMl || rev.promptEn
                        : rev.promptEn || rev.promptMl}
                    </p>
                    {(rev.explanationEn || rev.explanationMl) && (
                      <p className="mt-2 text-mudra-800 leading-relaxed">
                        <strong>Explanation:</strong>{' '}
                        {lang === 'ml'
                          ? rev.explanationMl || rev.explanationEn
                          : rev.explanationEn || rev.explanationMl}
                      </p>
                    )}
                    {rev.linkedDocSnapshot && (
                      <div className="mt-3 pt-2 border-t border-mudra-200/60 flex items-center justify-between">
                        <span className="font-semibold text-mudra-800">
                          Reference PDF: {rev.linkedDocSnapshot.documentNumber}
                        </span>
                        {isSignedInReader ? (
                          <Link
                            href={`/library/documents/${rev.linkedDocSnapshot.slug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 rounded-xl bg-[#0b192c] px-3 py-1.5 font-bold text-amber-300"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span>Open in Mudra PDF Reader</span>
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        ) : (
                          <Link
                            href={`/login?returnTo=${encodeURIComponent(
                              `/library/documents/${rev.linkedDocSnapshot.slug}`
                            )}`}
                            className="inline-flex items-center gap-1 rounded-xl bg-amber-500 px-3 py-1.5 font-bold text-mudra-950"
                          >
                            <Lock className="h-3.5 w-3.5" />
                            <span>Sign In to Read Source PDF</span>
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                )
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
