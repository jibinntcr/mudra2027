'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import {
  Trophy,
  Flame,
  Clock,
  Zap,
  Heart,
  Sparkles,
  Play,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Volume2,
  VolumeX,
  Scissors,
  Snowflake,
  Crown,
  Star,
  Layers,
  FileCheck2,
  Calendar,
  Search,
  Award,
  Shield,
  Users,
  Loader2,
  Target,
} from 'lucide-react';
import {
  isQuizSoundMuted,
  setQuizSoundMuted,
  playQuizSound,
} from '@/features/quiz/sound';

interface TopicMeta {
  slug: string;
  titleEn: string;
  titleMl: string;
  icon: string;
  color: string;
  descEn: string;
  descMl: string;
  questionCount: number;
}

interface PaperMeta {
  code: string;
  nameEn: string;
  nameMl: string;
  shortEn: string;
  questionCount: number;
}

interface ExamSessionMeta {
  key: string;
  paperCode: string;
  paperNameEn: string;
  examDate: string;
  count: number;
}

interface BankOption {
  optionId: string;
  textEn: string;
  textMl: string;
}

interface ArenaQuestion {
  questionId: string;
  order: number;
  paperCode: string;
  paperNameEn: string;
  paperNameMl: string;
  examDate: string;
  appearancesCount: number;
  appearances: string[];
  topicSlug: string;
  sectionEn: string;
  sectionMl: string;
  reference: string;
  promptEn: string;
  promptMl: string;
  options: BankOption[];
  correctOptionId: string;
  explanationEn: string;
  explanationMl: string;
  timeLimitSeconds: number;
}

type GameModeKey = 'blitz' | 'championship' | 'survival' | 'full_mock';

interface GameModeConfig {
  key: GameModeKey;
  titleEn: string;
  titleMl: string;
  subtitle: string;
  questionCount: number;
  secondsPerQ: number;
  lives: number | null;
  speedMultiplier: number;
  badge: string;
  accent: string;
}

const GAME_MODES: GameModeConfig[] = [
  {
    key: 'blitz',
    titleEn: 'Blitz Sprint',
    titleMl: 'ബ്ലിറ്റ്സ് സ്പ്രിന്റ് (വേഗപ്പോരാട്ടം)',
    subtitle: '10 Qs • 15s Timer • 2x Speed Bonus',
    questionCount: 10,
    secondsPerQ: 15,
    lives: null,
    speedMultiplier: 2,
    badge: '⚡ FAST 15s',
    accent: 'from-amber-500 to-orange-600 border-amber-300',
  },
  {
    key: 'championship',
    titleEn: 'Topic Championship',
    titleMl: 'ടോപ്പിക് ചാമ്പ്യൻഷിപ്പ്',
    subtitle: '20 Qs • 25s Timer • Classic Ranked',
    questionCount: 20,
    secondsPerQ: 25,
    lives: null,
    speedMultiplier: 1,
    badge: '🏆 20 MCQs',
    accent: 'from-emerald-600 to-teal-700 border-emerald-300',
  },
  {
    key: 'survival',
    titleEn: '3-Heart Survival',
    titleMl: 'സർവൈവൽ മോഡ് (3 ലൈഫ്)',
    subtitle: 'Up to 40 Qs • 20s Timer • 3 Lives ❤️❤️❤️',
    questionCount: 40,
    secondsPerQ: 20,
    lives: 3,
    speedMultiplier: 1.5,
    badge: '❤️ 3 LIVES',
    accent: 'from-rose-600 to-pink-700 border-rose-300',
  },
  {
    key: 'full_mock',
    titleEn: 'Full PSC Exam Sim',
    titleMl: 'പി.എസ്.സി മാതൃകാ പരീക്ഷ (50 Qs)',
    subtitle: '50 Qs • 30s Timer • Deep Endurance',
    questionCount: 50,
    secondsPerQ: 30,
    lives: null,
    speedMultiplier: 1,
    badge: '📜 50 MCQs',
    accent: 'from-indigo-600 to-blue-800 border-indigo-300',
  },
];

const OFFICER_RANKS = [
  { minXp: 0, titleEn: 'Trainee Scribe', titleMl: 'ട്രെയിനി സ്ക്രൈബ്', tier: 1 },
  { minXp: 2500, titleEn: 'Licensed Document Writer', titleMl: 'ആധാരമെഴുത്ത് ലൈസൻസി', tier: 2 },
  { minXp: 7500, titleEn: 'Junior Superintendent', titleMl: 'ജൂനിയർ സൂപ്രണ്ട്', tier: 3 },
  { minXp: 15000, titleEn: 'Sub-Registrar', titleMl: 'സബ് രജിസ്ട്രാർ', tier: 4 },
  { minXp: 30000, titleEn: 'District Registrar', titleMl: 'ജില്ലാ രജിസ്ട്രാർ', tier: 5 },
  { minXp: 60000, titleEn: 'Deputy Inspector General', titleMl: 'ഡെപ്യൂട്ടി ഐ.ജി.ആർ', tier: 6 },
  { minXp: 100000, titleEn: 'Inspector General of Registration (IGR)', titleMl: 'രജിസ്ട്രേഷൻ ഇൻസ്പെക്ടർ ജനറൽ', tier: 7 },
];

const ARCADE_OPTION_TILES = [
  {
    idle: 'from-rose-600 to-red-700 hover:from-rose-500 hover:to-red-600 border-rose-400/70 text-white shadow-lg shadow-rose-950/20',
    shape: '▲',
  },
  {
    idle: 'from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 border-blue-400/70 text-white shadow-lg shadow-indigo-950/20',
    shape: '◆',
  },
  {
    idle: 'from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 border-amber-300/80 text-white shadow-lg shadow-orange-950/20',
    shape: '●',
  },
  {
    idle: 'from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 border-emerald-400/70 text-white shadow-lg shadow-emerald-950/20',
    shape: '■',
  },
];

const TOPIC_COLOR_BADGES: Record<string, string> = {
  amber: 'from-amber-500/20 to-orange-500/10 border-amber-400/40 text-amber-300',
  rose: 'from-rose-500/20 to-pink-500/10 border-rose-400/40 text-rose-300',
  indigo: 'from-indigo-500/20 to-blue-500/10 border-indigo-400/40 text-indigo-300',
  emerald: 'from-emerald-500/20 to-teal-500/10 border-emerald-400/40 text-emerald-300',
  purple: 'from-purple-500/20 to-fuchsia-500/10 border-purple-400/40 text-purple-300',
  cyan: 'from-cyan-500/20 to-sky-500/10 border-cyan-400/40 text-cyan-300',
  orange: 'from-orange-500/20 to-amber-500/10 border-orange-400/40 text-orange-300',
  teal: 'from-teal-500/20 to-emerald-500/10 border-teal-400/40 text-teal-300',
  blue: 'from-blue-500/20 to-cyan-500/10 border-blue-400/40 text-blue-300',
  yellow: 'from-yellow-500/20 to-amber-500/10 border-yellow-400/40 text-yellow-300',
  sky: 'from-sky-500/20 to-indigo-500/10 border-sky-400/40 text-sky-300',
  violet: 'from-violet-500/20 to-purple-500/10 border-violet-400/40 text-violet-300',
};

interface AnswerRecord {
  question: ArenaQuestion;
  selectedOptionId: string;
  isCorrect: boolean;
  timeTakenSec: number;
  pointsEarned: number;
  streakAtAnswer: number;
}

interface SavedProfile {
  xp: number;
  gamesPlayed: number;
  totalCorrect: number;
  bestStreak: number;
  topicBestScores: Record<string, { bestScore: number; bestAccuracy: number; masteredCount: number }>;
}

const DEFAULT_PROFILE: SavedProfile = {
  xp: 0,
  gamesPlayed: 0,
  totalCorrect: 0,
  bestStreak: 0,
  topicBestScores: {},
};

export default function GamifiedDepartmentalTimedArenaPage() {
  const [browseTab, setBrowseTab] = useState<'topics' | 'papers' | 'sessions'>('topics');
  const [selectedMode, setSelectedMode] = useState<GameModeKey>('championship');
  const [searchFilter, setSearchFilter] = useState('');
  const [muted, setMuted] = useState(false);

  // Catalog metadata loaded from /api/quiz/mudra-bank
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [bankSummary, setBankSummary] = useState<{
    totalRawPdfs: number;
    distinctExamPapers: number;
    totalUniqueQuestions: number;
    highYieldRepeatQuestions: number;
  } | null>(null);
  const [topics, setTopics] = useState<TopicMeta[]>([]);
  const [papers, setPapers] = useState<PaperMeta[]>([]);
  const [examSessions, setExamSessions] = useState<ExamSessionMeta[]>([]);

  // Persistent Career Profile
  const [profile, setProfile] = useState<SavedProfile>(DEFAULT_PROFILE);

  // Active Game State
  const [screen, setScreen] = useState<'hub' | 'playing' | 'summary'>('hub');
  const [startingGame, setStartingGame] = useState(false);
  const [activeArenaTitle, setActiveArenaTitle] = useState('');
  const [activeArenaSubtitle, setActiveArenaSubtitle] = useState('');
  const [activeTrackKey, setActiveTrackKey] = useState('');
  const [questions, setQuestions] = useState<ArenaQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [remainingSec, setRemainingSec] = useState(25);
  const [maxSecForCurrentQ, setMaxSecForCurrentQ] = useState(25);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxRunStreak, setMaxRunStreak] = useState(0);
  const [livesLeft, setLivesLeft] = useState<number | null>(null);
  const [history, setHistory] = useState<AnswerRecord[]>([]);
  const [revealedChoice, setRevealedChoice] = useState<{
    selectedOptionId: string;
    isCorrect: boolean;
    pointsEarned: number;
    basePts: number;
    speedPts: number;
    streakPts: number;
    doubled: boolean;
  } | null>(null);

  // Power-ups per match
  const [power5050Left, setPower5050Left] = useState(2);
  const [powerFreezeLeft, setPowerFreezeLeft] = useState(2);
  const [powerDoubleLeft, setPowerDoubleLeft] = useState(1);
  const [eliminatedOptionIds, setEliminatedOptionIds] = useState<string[]>([]);
  const [doubleActiveThisQ, setDoubleActiveThisQ] = useState(false);
  const [timeFrozenThisQ, setTimeFrozenThisQ] = useState(false);

  const qStartTimestampRef = useRef<number>(Date.now());

  useEffect(() => {
    setMuted(isQuizSoundMuted());
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem('mudra_psc_arena_profile_v1');
        if (raw) {
          setProfile({ ...DEFAULT_PROFILE, ...JSON.parse(raw) });
        }
      } catch {
        // ignore storage parse error
      }
    }
  }, []);

  const saveProfile = useCallback((updater: (prev: SavedProfile) => SavedProfile) => {
    setProfile((prev) => {
      const next = updater(prev);
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem('mudra_psc_arena_profile_v1', JSON.stringify(next));
        } catch {
          // ignore quota error
        }
      }
      return next;
    });
  }, []);

  useEffect(() => {
    async function fetchBankMeta() {
      setLoadingMeta(true);
      try {
        const res = await fetch('/api/quiz/mudra-bank');
        if (res.ok) {
          const data = await res.json();
          setBankSummary(data.summary);
          setTopics(data.topics || []);
          setPapers(data.papers || []);
          setExamSessions(data.examSessions || []);
        }
      } finally {
        setLoadingMeta(false);
      }
    }
    fetchBankMeta();
  }, []);

  const modeConfig = useMemo(
    () => GAME_MODES.find((m) => m.key === selectedMode) || GAME_MODES[1],
    [selectedMode]
  );

  const currentRank = useMemo(() => {
    let rank = OFFICER_RANKS[0];
    for (const r of OFFICER_RANKS) {
      if (profile.xp >= r.minXp) rank = r;
    }
    const nextRank = OFFICER_RANKS.find((r) => r.minXp > profile.xp) || null;
    const progressPct = nextRank
      ? Math.min(
          100,
          Math.round(((profile.xp - rank.minXp) / (nextRank.minXp - rank.minXp)) * 100)
        )
      : 100;
    return { current: rank, next: nextRank, progressPct };
  }, [profile.xp]);

  const beginQuestionClock = useCallback(
    (q: ArenaQuestion | undefined, mode: GameModeConfig) => {
      const baseLimit = mode.key === 'blitz' ? 15 : mode.secondsPerQ || q?.timeLimitSeconds || 25;
      setRemainingSec(baseLimit);
      setMaxSecForCurrentQ(baseLimit);
      setEliminatedOptionIds([]);
      setDoubleActiveThisQ(false);
      setTimeFrozenThisQ(false);
      setRevealedChoice(null);
      qStartTimestampRef.current = Date.now();
    },
    []
  );

  const launchArenaGame = useCallback(
    async (params: {
      trackKey: string;
      title: string;
      subtitle: string;
      query: Record<string, string>;
      customQuestions?: ArenaQuestion[];
    }) => {
      setStartingGame(true);
      playQuizSound('select');
      try {
        let loadedQuestions: ArenaQuestion[] = [];
        if (params.customQuestions && params.customQuestions.length > 0) {
          loadedQuestions = params.customQuestions;
        } else {
          const qs = new URLSearchParams({
            play: '1',
            count: String(modeConfig.questionCount),
            shuffle: '1',
            ...params.query,
          });
          const res = await fetch(`/api/quiz/mudra-bank?${qs.toString()}`, {
            cache: 'no-store',
          });
          if (!res.ok) return;
          const data = await res.json();
          loadedQuestions = data.questions || [];
        }

        if (loadedQuestions.length === 0) return;

        setActiveTrackKey(params.trackKey);
        setActiveArenaTitle(params.title);
        setActiveArenaSubtitle(params.subtitle);
        setQuestions(loadedQuestions);
        setQIndex(0);
        setScore(0);
        setStreak(0);
        setMaxRunStreak(0);
        setLivesLeft(modeConfig.lives);
        setHistory([]);
        setPower5050Left(2);
        setPowerFreezeLeft(2);
        setPowerDoubleLeft(1);
        beginQuestionClock(loadedQuestions[0], modeConfig);
        setScreen('playing');
      } finally {
        setStartingGame(false);
      }
    },
    [beginQuestionClock, modeConfig]
  );

  const finalizeRun = useCallback(
    (finalScore: number, finalHistory: AnswerRecord[], finalMaxStreak: number) => {
      playQuizSound('podium');
      const correctCnt = finalHistory.filter((h) => h.isCorrect).length;
      const acc =
        finalHistory.length > 0 ? Math.round((correctCnt / finalHistory.length) * 100) : 0;
      const xpEarned = Math.max(150, Math.round(finalScore / 8) + correctCnt * 40);

      saveProfile((prev) => {
        const prevTopic = prev.topicBestScores[activeTrackKey] || {
          bestScore: 0,
          bestAccuracy: 0,
          masteredCount: 0,
        };
        return {
          xp: prev.xp + xpEarned,
          gamesPlayed: prev.gamesPlayed + 1,
          totalCorrect: prev.totalCorrect + correctCnt,
          bestStreak: Math.max(prev.bestStreak, finalMaxStreak),
          topicBestScores: {
            ...prev.topicBestScores,
            [activeTrackKey]: {
              bestScore: Math.max(prevTopic.bestScore, finalScore),
              bestAccuracy: Math.max(prevTopic.bestAccuracy, acc),
              masteredCount: prevTopic.masteredCount + correctCnt,
            },
          },
        };
      });

      setScreen('summary');
    },
    [activeTrackKey, saveProfile]
  );

  const handleSelectAnswer = useCallback(
    (optionId: string) => {
      if (screen !== 'playing' || revealedChoice) return;
      const currentQ = questions[qIndex];
      if (!currentQ) return;

      const elapsedSec = Math.max(
        0.3,
        Math.round(((Date.now() - qStartTimestampRef.current) / 1000) * 10) / 10
      );
      const isCorrect = optionId === currentQ.correctOptionId;

      let basePts = 0;
      let speedPts = 0;
      let streakPts = 0;
      let nextStreak = 0;
      let nextLives = livesLeft;

      if (isCorrect) {
        playQuizSound('correct');
        nextStreak = streak + 1;
        basePts = 1000;
        const speedRatio = Math.max(0, Math.min(1, remainingSec / Math.max(1, maxSecForCurrentQ)));
        speedPts = Math.round(500 * speedRatio * modeConfig.speedMultiplier);
        if (nextStreak >= 5) {
          streakPts = 300;
        } else if (nextStreak >= 3) {
          streakPts = 150;
        } else if (nextStreak === 2) {
          streakPts = 75;
        }
      } else {
        playQuizSound('wrong');
        nextStreak = 0;
        if (nextLives !== null) {
          nextLives = Math.max(0, nextLives - 1);
          setLivesLeft(nextLives);
        }
      }

      const rawTotal = basePts + speedPts + streakPts;
      const totalEarned = doubleActiveThisQ ? rawTotal * 2 : rawTotal;
      const updatedScore = score + totalEarned;
      const updatedMaxStreak = Math.max(maxRunStreak, nextStreak);

      setScore(updatedScore);
      setStreak(nextStreak);
      setMaxRunStreak(updatedMaxStreak);
      setRevealedChoice({
        selectedOptionId: optionId,
        isCorrect,
        pointsEarned: totalEarned,
        basePts,
        speedPts,
        streakPts,
        doubled: doubleActiveThisQ,
      });

      setHistory((prev) => [
        ...prev,
        {
          question: currentQ,
          selectedOptionId: optionId,
          isCorrect,
          timeTakenSec: elapsedSec,
          pointsEarned: totalEarned,
          streakAtAnswer: nextStreak,
        },
      ]);
    },
    [
      doubleActiveThisQ,
      livesLeft,
      maxRunStreak,
      maxSecForCurrentQ,
      modeConfig.speedMultiplier,
      qIndex,
      questions,
      remainingSec,
      revealedChoice,
      score,
      screen,
      streak,
    ]
  );

  const handleAdvanceNext = useCallback(() => {
    if (screen !== 'playing' || !revealedChoice) return;
    // Check if out of lives in Survival mode or reached final question
    if ((livesLeft !== null && livesLeft <= 0) || qIndex + 1 >= questions.length) {
      finalizeRun(score, history, maxRunStreak);
      return;
    }
    const nextIdx = qIndex + 1;
    setQIndex(nextIdx);
    beginQuestionClock(questions[nextIdx], modeConfig);
  }, [
    beginQuestionClock,
    finalizeRun,
    history,
    livesLeft,
    maxRunStreak,
    modeConfig,
    qIndex,
    questions,
    revealedChoice,
    score,
    screen,
  ]);

  // Active Question Countdown Timer
  useEffect(() => {
    if (screen !== 'playing' || revealedChoice || timeFrozenThisQ) return;
    const timer = setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSelectAnswer('TIMEOUT');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [screen, revealedChoice, timeFrozenThisQ, handleSelectAnswer]);

  // Keyboard shortcuts: 1-4 / A-D to answer, Enter / Space / ArrowRight to advance
  useEffect(() => {
    if (screen !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const currentQ = questions[qIndex];
      if (!currentQ) return;

      if (!revealedChoice) {
        const k = e.key.toUpperCase();
        if (['1', '2', '3', '4'].includes(k)) {
          const opt = currentQ.options[parseInt(k, 10) - 1];
          if (opt && !eliminatedOptionIds.includes(opt.optionId)) {
            handleSelectAnswer(opt.optionId);
          }
        } else if (['A', 'B', 'C', 'D'].includes(k)) {
          if (!eliminatedOptionIds.includes(k)) {
            handleSelectAnswer(k);
          }
        }
      } else if (e.key === 'Enter' || e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        handleAdvanceNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    eliminatedOptionIds,
    handleAdvanceNext,
    handleSelectAnswer,
    qIndex,
    questions,
    revealedChoice,
    screen,
  ]);

  // Power-Up Handlers
  function activate5050() {
    if (revealedChoice || power5050Left <= 0 || eliminatedOptionIds.length > 0) return;
    const currentQ = questions[qIndex];
    if (!currentQ) return;
    const wrongIds = currentQ.options
      .map((o) => o.optionId)
      .filter((id) => id !== currentQ.correctOptionId);
    // Shuffle and eliminate 2 wrong options
    const shuffled = wrongIds.sort(() => Math.random() - 0.5).slice(0, 2);
    setEliminatedOptionIds(shuffled);
    setPower5050Left((p) => p - 1);
    playQuizSound('select');
  }

  function activateTimeFreeze() {
    if (revealedChoice || powerFreezeLeft <= 0 || timeFrozenThisQ) return;
    setRemainingSec((s) => s + 15);
    setMaxSecForCurrentQ((m) => m + 15);
    setTimeFrozenThisQ(true);
    setPowerFreezeLeft((p) => p - 1);
    playQuizSound('select');
  }

  function activateDoublePoints() {
    if (revealedChoice || powerDoubleLeft <= 0 || doubleActiveThisQ) return;
    setDoubleActiveThisQ(true);
    setPowerDoubleLeft((p) => p - 1);
    playQuizSound('select');
  }

  const filteredTopics = useMemo(() => {
    if (!searchFilter.trim()) return topics;
    const q = searchFilter.trim().toLowerCase();
    return topics.filter(
      (t) =>
        t.titleEn.toLowerCase().includes(q) ||
        t.titleMl.toLowerCase().includes(q) ||
        t.descEn.toLowerCase().includes(q)
    );
  }, [topics, searchFilter]);

  const currentQ = questions[qIndex] || null;
  const timerPct =
    maxSecForCurrentQ > 0 ? Math.max(0, Math.min(100, (remainingSec / maxSecForCurrentQ) * 100)) : 0;

  return (
    <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      {/* ===================================================================== */}
      {/* SCREEN 1: GAMIFIED TOPIC & EXAM LAUNCHPAD HUB                         */}
      {/* ===================================================================== */}
      {screen === 'hub' && (
        <>
          {/* Arcade Hero & Officer Career XP Card */}
          <div className="rounded-3xl bg-gradient-to-br from-[#07111f] via-[#102341] to-[#1a1333] p-6 sm:p-9 text-white shadow-2xl border border-amber-400/30 relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-1 text-xs font-black text-[#0b192c] shadow">
                    <Zap className="h-3.5 w-3.5 fill-current" />
                    <span>GAMIFIED TIMED PSC QUIZ ARENA</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-3 py-1 text-xs font-bold text-amber-200">
                    <span>
                      {bankSummary?.totalUniqueQuestions?.toLocaleString() || '2,526'} Official MCQs •{' '}
                      {bankSummary?.distinctExamPapers || 29} PSC Exam Papers
                    </span>
                  </span>
                </div>

                <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight text-white">
                  Mudra Departmental Timed Quiz Championship
                </h1>
                <p className="text-sm sm:text-base font-semibold text-amber-300">
                  മുദ്ര ഡിപ്പാർട്ട്മെന്റൽ ടൈംഡ് ക്വിസ് അരീന — വിഷയാധിഷ്ഠിത മത്സര പരിശീലനം
                </p>
                <p className="text-xs sm:text-sm text-parchment-200 leading-relaxed max-w-2xl">
                  Built from all <strong>45 Official Kerala PSC Departmental Exam PDFs</strong>{' '}
                  (Papers 022, 040, 051, 064 &amp; 301). Choose any classified legal topic, pick your
                  timed game mode, deploy tactical power-ups (<strong>50:50</strong>,{' '}
                  <strong>Time Freeze</strong>, <strong>2x Score</strong>), build fire streaks, and
                  climb from <em>Trainee Scribe</em> to <em>Inspector General of Registration</em>!
                </p>

                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={startingGame}
                    onClick={() =>
                      launchArenaGame({
                        trackKey: 'high-yield-repeats',
                        title: 'High-Yield Repeated PSC Questions',
                        subtitle: '280 Most-Repeated MCQs across 29 Kerala PSC Exams',
                        query: { highYield: '1' },
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-400 px-5 py-3 text-xs sm:text-sm font-black text-[#0b192c] shadow-xl hover:scale-[1.02] transition active:scale-95"
                  >
                    <Flame className="h-4 w-4 fill-current text-orange-700" />
                    <span>Play High-Yield Repeat PSC Questions ({bankSummary?.highYieldRepeatQuestions || 280} Qs)</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <Link
                    href="/quiz"
                    className="inline-flex items-center gap-2 rounded-2xl bg-white/10 border border-white/20 px-4 py-3 text-xs font-bold text-white hover:bg-white/20 transition"
                  >
                    <Users className="h-4 w-4 text-amber-300" />
                    <span>Multiplayer Live Rooms (PSC022 / PSC051)</span>
                  </Link>
                </div>
              </div>

              {/* Officer Career Rank & Stats Card */}
              <div className="lg:col-span-5">
                <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-amber-400/35 p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 text-[#0b192c] shadow-lg">
                        <Crown className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                          Tier {currentRank.current.tier} Officer Rank
                        </div>
                        <div className="font-serif text-lg font-bold text-white">
                          {currentRank.current.titleEn}
                        </div>
                        <div className="text-xs text-parchment-200">
                          {currentRank.current.titleMl}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const next = !muted;
                        setMuted(next);
                        setQuizSoundMuted(next);
                      }}
                      className="rounded-xl bg-white/10 border border-white/15 p-2.5 text-amber-300 hover:bg-white/20"
                      title={muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
                    >
                      {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    </button>
                  </div>

                  {/* XP Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-amber-300">
                        {profile.xp.toLocaleString()} XP
                      </span>
                      <span className="text-parchment-300">
                        {currentRank.next
                          ? `Next: ${currentRank.next.titleEn} (${currentRank.next.minXp.toLocaleString()} XP)`
                          : 'Max IGR Rank Achieved!'}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-black/40 overflow-hidden p-0.5">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 transition-all duration-500"
                        style={{ width: `${currentRank.progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Career Mini Stats */}
                  <div className="grid grid-cols-3 gap-2.5 pt-1 text-center">
                    <div className="rounded-2xl bg-black/25 border border-white/10 p-2.5">
                      <div className="font-mono text-base font-black text-white">
                        {profile.gamesPlayed}
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-parchment-300">
                        Runs Played
                      </div>
                    </div>
                    <div className="rounded-2xl bg-black/25 border border-white/10 p-2.5">
                      <div className="font-mono text-base font-black text-emerald-300">
                        {profile.totalCorrect}
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-parchment-300">
                        MCQs Solved
                      </div>
                    </div>
                    <div className="rounded-2xl bg-black/25 border border-white/10 p-2.5">
                      <div className="font-mono text-base font-black text-orange-300">
                        {profile.bestStreak}🔥
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-parchment-300">
                        Best Streak
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* STEP 1: CHOOSE TIMED GAME MODE */}
          <div className="rounded-3xl border border-mudra-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-lg sm:text-xl font-bold text-mudra-950">
                  1. Choose Your Timed Game Mode (ടൈംഡ് ഗെയിം മോഡ് തിരഞ്ഞെടുക്കുക)
                </h2>
                <p className="text-xs text-mudra-600">
                  Every mode includes 50:50, +15s Time Freeze, and 2x Double Score tactical power-ups!
                </p>
              </div>
              <span className="rounded-xl bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-black text-mudra-950">
                Active Mode: {modeConfig.titleEn} ({modeConfig.secondsPerQ}s / Q)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {GAME_MODES.map((m) => {
                const isSelected = m.key === selectedMode;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => {
                      setSelectedMode(m.key);
                      playQuizSound('select');
                    }}
                    className={`text-left rounded-2xl p-4 transition border-2 ${
                      isSelected
                        ? `bg-gradient-to-br ${m.accent} text-white shadow-lg scale-[1.01]`
                        : 'border-mudra-200 bg-parchment-50/70 text-mudra-950 hover:border-mudra-400 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className={`rounded-lg px-2 py-0.5 font-mono text-[10px] font-black uppercase ${
                          isSelected
                            ? 'bg-black/25 text-white'
                            : 'bg-[#0b192c] text-amber-300'
                        }`}
                      >
                        {m.badge}
                      </span>
                      {isSelected && <CheckCircle2 className="h-4 w-4 text-white" />}
                    </div>
                    <div className="font-serif text-base font-bold">{m.titleEn}</div>
                    <div
                      className={`text-[11px] font-medium ${
                        isSelected ? 'text-white/90' : 'text-mudra-700'
                      }`}
                    >
                      {m.titleMl}
                    </div>
                    <div
                      className={`mt-2 text-xs font-bold ${
                        isSelected ? 'text-amber-100' : 'text-mudra-800'
                      }`}
                    >
                      {m.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 2: BROWSE BY CONTENT TOPIC / OFFICIAL PAPER / 29 EXAM DATES */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBrowseTab('topics')}
                  className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-black transition ${
                    browseTab === 'topics'
                      ? 'bg-[#0b192c] text-amber-300 shadow-md'
                      : 'bg-white border border-mudra-200 text-mudra-800 hover:border-mudra-400'
                  }`}
                >
                  <Layers className="h-4 w-4" />
                  <span>By Content Topic (13 Topics)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setBrowseTab('papers')}
                  className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-black transition ${
                    browseTab === 'papers'
                      ? 'bg-[#0b192c] text-amber-300 shadow-md'
                      : 'bg-white border border-mudra-200 text-mudra-800 hover:border-mudra-400'
                  }`}
                >
                  <FileCheck2 className="h-4 w-4" />
                  <span>By PSC Subject Paper (5 Papers)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setBrowseTab('sessions')}
                  className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-black transition ${
                    browseTab === 'sessions'
                      ? 'bg-[#0b192c] text-amber-300 shadow-md'
                      : 'bg-white border border-mudra-200 text-mudra-800 hover:border-mudra-400'
                  }`}
                >
                  <Calendar className="h-4 w-4" />
                  <span>All 29 Exam Papers (2019–2026)</span>
                </button>
              </div>

              {browseTab === 'topics' && (
                <div className="relative w-full sm:w-72">
                  <Search className="h-4 w-4 text-mudra-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    placeholder="Filter 13 legal topics…"
                    className="w-full rounded-2xl border border-mudra-300 bg-white pl-9 pr-3.5 py-2 text-xs font-semibold text-mudra-950 focus:border-[#0b192c] focus:outline-none"
                  />
                </div>
              )}
            </div>

            {loadingMeta ? (
              <div className="rounded-3xl border border-mudra-200 bg-white p-12 text-center text-sm text-mudra-700">
                <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                Loading 2,526 Classified Kerala PSC Questions…
              </div>
            ) : (
              <>
                {/* TAB A: 13 CONTENT-CLASSIFIED TOPICS */}
                {browseTab === 'topics' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredTopics.map((t, idx) => {
                      const stats = profile.topicBestScores[t.slug];
                      const masteryPct = stats
                        ? Math.min(100, Math.round((stats.masteredCount / Math.max(1, t.questionCount)) * 100))
                        : 0;
                      const badgeTone =
                        TOPIC_COLOR_BADGES[t.color] || TOPIC_COLOR_BADGES.amber;

                      return (
                        <div
                          key={t.slug}
                          className="group flex flex-col justify-between rounded-3xl border border-mudra-200 bg-white p-5 shadow-xs hover:border-[#0b192c] hover:shadow-xl transition"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-3">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r ${badgeTone} bg-[#0b192c] px-3 py-1 text-[11px] font-black`}
                              >
                                <span>Topic #{idx + 1}</span>
                              </span>
                              <span className="rounded-xl bg-[#0b192c] px-2.5 py-1 font-mono text-xs font-bold text-amber-300">
                                {t.questionCount} MCQs
                              </span>
                            </div>

                            <h3 className="font-serif text-lg font-bold text-mudra-950 leading-snug">
                              {t.titleEn}
                            </h3>
                            <p className="text-xs font-semibold text-mudra-700 mt-1">
                              {t.titleMl}
                            </p>
                            <p className="text-xs text-mudra-600 mt-2.5 leading-relaxed">
                              {t.descEn}
                            </p>
                          </div>

                          <div className="mt-5 pt-3.5 border-t border-mudra-100 space-y-3">
                            {/* Mastery Bar */}
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-[11px] font-semibold text-mudra-700">
                                <span>
                                  Topic Mastery: <strong>{masteryPct}%</strong>
                                </span>
                                {stats?.bestScore ? (
                                  <span className="font-mono font-bold text-emerald-700">
                                    Best: {stats.bestScore.toLocaleString()} pts ({stats.bestAccuracy}%)
                                  </span>
                                ) : (
                                  <span className="text-mudra-500">Not played yet</span>
                                )}
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-mudra-100 overflow-hidden">
                                <div
                                  className="h-full bg-emerald-500 transition-all"
                                  style={{ width: `${masteryPct}%` }}
                                />
                              </div>
                            </div>

                            <button
                              type="button"
                              disabled={startingGame}
                              onClick={() =>
                                launchArenaGame({
                                  trackKey: t.slug,
                                  title: t.titleEn,
                                  subtitle: `${t.titleMl} • ${modeConfig.titleEn}`,
                                  query: { topic: t.slug },
                                })
                              }
                              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0b192c] px-4 py-3 text-xs font-black text-amber-300 group-hover:bg-amber-400 group-hover:text-[#0b192c] shadow transition active:scale-95"
                            >
                              <Play className="h-4 w-4 fill-current" />
                              <span>
                                Start {modeConfig.titleEn} ({Math.min(modeConfig.questionCount, t.questionCount)} Qs)
                              </span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* TAB B: 5 OFFICIAL PSC SUBJECT PAPERS + HIGH-YIELD REPEATS */}
                {browseTab === 'papers' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {papers.map((p) => {
                      const stats = profile.topicBestScores[`paper-${p.code}`];
                      return (
                        <div
                          key={p.code}
                          className="flex flex-col justify-between rounded-3xl border-2 border-mudra-200 bg-white p-6 shadow-xs hover:border-[#0b192c] transition"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-3">
                              <span className="rounded-xl bg-amber-400 px-3 py-1 font-mono text-xs font-black text-[#0b192c]">
                                PAPER {p.code}
                              </span>
                              <span className="rounded-xl bg-[#0b192c] px-3 py-1 font-mono text-xs font-bold text-amber-300">
                                {p.questionCount} Unique MCQs
                              </span>
                            </div>

                            <h3 className="font-serif text-xl font-bold text-mudra-950">
                              {p.nameEn}
                            </h3>
                            <p className="text-xs font-semibold text-mudra-700 mt-1">
                              {p.nameMl}
                            </p>

                            {stats && (
                              <p className="mt-3 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-900">
                                Personal Best: {stats.bestScore.toLocaleString()} pts ({stats.bestAccuracy}% Accuracy)
                              </p>
                            )}
                          </div>

                          <div className="mt-5 pt-4 border-t border-mudra-100 flex flex-col gap-2">
                            <button
                              type="button"
                              disabled={startingGame}
                              onClick={() =>
                                launchArenaGame({
                                  trackKey: `paper-${p.code}`,
                                  title: p.nameEn,
                                  subtitle: `${p.nameMl} • ${modeConfig.titleEn}`,
                                  query: { paper: p.code },
                                })
                              }
                              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0b192c] px-4 py-3 text-xs font-black text-amber-300 hover:bg-mudra-900 shadow transition"
                            >
                              <Play className="h-4 w-4 fill-current" />
                              <span>Launch Timed {modeConfig.titleEn}</span>
                            </button>

                            <Link
                              href={`/quiz?code=PSC${p.code}`}
                              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-mudra-200 bg-parchment-50 px-3 py-2 text-[11px] font-bold text-mudra-800 hover:bg-mudra-100"
                            >
                              <Users className="h-3.5 w-3.5" />
                              <span>Join Live Room Code: PSC{p.code}</span>
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* TAB C: ALL 29 DISTINCT OFFICIAL PSC EXAM PAPERS (2019–2026) */}
                {browseTab === 'sessions' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {examSessions.map((ses) => (
                      <div
                        key={ses.key}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-mudra-200 bg-white p-4 shadow-2xs hover:border-[#0b192c] transition"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="rounded-md bg-[#0b192c] px-2 py-0.5 font-mono text-[11px] font-black text-amber-300">
                              Paper {ses.paperCode}
                            </span>
                            <span className="font-mono text-xs font-bold text-mudra-700">
                              Exam: {ses.examDate}
                            </span>
                          </div>
                          <div className="mt-1 text-xs font-bold text-mudra-950 truncate">
                            {ses.paperNameEn}
                          </div>
                          <div className="text-[11px] text-mudra-600">
                            {ses.count} Unique Questions from Official Key
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={startingGame}
                          onClick={() =>
                            launchArenaGame({
                              trackKey: `session-${ses.key}`,
                              title: `Paper ${ses.paperCode} (${ses.examDate} Exam)`,
                              subtitle: ses.paperNameEn,
                              query: { examSession: ses.key },
                            })
                          }
                          className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2.5 text-xs font-black text-[#0b192c] hover:bg-amber-300 shadow-xs"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                          <span>Play</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}

      {/* ===================================================================== */}
      {/* SCREEN 2: ACTIVE GAMIFIED TIMED QUIZ ARENA                            */}
      {/* ===================================================================== */}
      {screen === 'playing' && currentQ && (
        <div className="mx-auto max-w-4xl space-y-4">
          {/* Top Arcade HUD */}
          <div className="rounded-3xl bg-gradient-to-r from-[#07111f] via-[#0f223d] to-[#07111f] p-4 sm:p-6 text-white shadow-2xl border border-amber-400/30 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setScreen('hub')}
                  className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs font-bold text-parchment-200 hover:bg-white/20 inline-flex items-center gap-1"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Exit</span>
                </button>
                <div>
                  <div className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                    {activeArenaTitle}
                  </div>
                  <div className="text-[11px] text-parchment-300">
                    Question {qIndex + 1} of {questions.length} • {modeConfig.titleEn}
                  </div>
                </div>
              </div>

              {/* Right HUD: Score, Lives, Streak & Mute */}
              <div className="flex flex-wrap items-center gap-2.5">
                {livesLeft !== null && (
                  <div className="inline-flex items-center gap-1 rounded-xl bg-rose-500/20 border border-rose-400/40 px-3 py-1.5">
                    {[0, 1, 2].map((i) => (
                      <Heart
                        key={i}
                        className={`h-4 w-4 ${
                          i < livesLeft
                            ? 'text-rose-400 fill-rose-400'
                            : 'text-white/20'
                        }`}
                      />
                    ))}
                  </div>
                )}

                {streak >= 2 && (
                  <div className="inline-flex items-center gap-1 rounded-xl bg-orange-500/25 border border-orange-400/60 px-3 py-1.5 text-xs font-black text-orange-300 animate-pulse">
                    <Flame className="h-4 w-4 text-orange-400 fill-current" />
                    <span>{streak}x COMBO!</span>
                  </div>
                )}

                <div className="rounded-xl bg-amber-400 px-3.5 py-1.5 font-mono text-sm font-black text-[#0b192c] shadow">
                  {score.toLocaleString()} PTS
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const next = !muted;
                    setMuted(next);
                    setQuizSoundMuted(next);
                  }}
                  className="rounded-xl bg-white/10 border border-white/15 p-2 text-parchment-200 hover:bg-white/20"
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Visual Countdown Timer Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
                    {currentQ.sectionEn}
                  </span>
                  <span className="rounded-lg bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-parchment-200">
                    {currentQ.reference}
                  </span>
                  {currentQ.appearancesCount >= 2 && (
                    <span className="rounded-lg bg-orange-500/30 border border-orange-400/50 px-2.5 py-0.5 text-[11px] font-black text-orange-200">
                      🔥 Asked in {currentQ.appearancesCount} PSC Exams!
                    </span>
                  )}
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1 font-mono text-sm font-black ${
                    timeFrozenThisQ
                      ? 'bg-cyan-400 text-slate-950'
                      : remainingSec <= 5 && !revealedChoice
                      ? 'bg-red-500 text-white animate-bounce'
                      : 'bg-white/15 text-amber-300'
                  }`}
                >
                  {timeFrozenThisQ ? (
                    <>
                      <Snowflake className="h-4 w-4" />
                      <span>FROZEN ({remainingSec}s)</span>
                    </>
                  ) : (
                    <>
                      <Clock className="h-4 w-4" />
                      <span>{remainingSec}s</span>
                    </>
                  )}
                </span>
              </div>

              <div className="h-3 w-full rounded-full bg-white/10 overflow-hidden p-0.5">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    timeFrozenThisQ
                      ? 'bg-cyan-400'
                      : remainingSec <= 5
                      ? 'bg-red-500'
                      : remainingSec <= 10
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                  }`}
                  style={{ width: `${timerPct}%` }}
                />
              </div>
            </div>

            {/* Tactical Power-Ups Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10">
              <span className="text-[11px] font-bold uppercase tracking-wider text-parchment-300">
                Tactical Power-Ups:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={Boolean(revealedChoice) || power5050Left <= 0 || eliminatedOptionIds.length > 0}
                  onClick={activate5050}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-purple-500/25 border border-purple-400/50 px-3 py-1.5 text-xs font-black text-purple-200 hover:bg-purple-500/40 disabled:opacity-35 transition"
                >
                  <Scissors className="h-3.5 w-3.5" />
                  <span>50:50 ({power5050Left})</span>
                </button>

                <button
                  type="button"
                  disabled={Boolean(revealedChoice) || powerFreezeLeft <= 0 || timeFrozenThisQ}
                  onClick={activateTimeFreeze}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500/25 border border-cyan-400/50 px-3 py-1.5 text-xs font-black text-cyan-200 hover:bg-cyan-500/40 disabled:opacity-35 transition"
                >
                  <Snowflake className="h-3.5 w-3.5" />
                  <span>+15s Freeze ({powerFreezeLeft})</span>
                </button>

                <button
                  type="button"
                  disabled={Boolean(revealedChoice) || powerDoubleLeft <= 0 || doubleActiveThisQ}
                  onClick={activateDoublePoints}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-black transition disabled:opacity-35 ${
                    doubleActiveThisQ
                      ? 'bg-amber-400 border-amber-200 text-[#0b192c] shadow-lg'
                      : 'bg-amber-500/25 border-amber-400/50 text-amber-200 hover:bg-amber-500/40'
                  }`}
                >
                  <Zap className="h-3.5 w-3.5 fill-current" />
                  <span>{doubleActiveThisQ ? '2x ACTIVE!' : `2x Points (${powerDoubleLeft})`}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Question Prompt & 4 Arcade Tiles */}
          <div className="rounded-3xl border-2 border-mudra-200 bg-white p-5 sm:p-8 shadow-lg space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-bold text-mudra-600">
                {currentQ.sectionMl}
              </div>
              <h2 className="font-serif text-lg sm:text-2xl font-bold text-mudra-950 leading-snug">
                {currentQ.promptEn}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {currentQ.options.map((opt, idx) => {
                const tile = ARCADE_OPTION_TILES[idx % ARCADE_OPTION_TILES.length];
                const isEliminated = eliminatedOptionIds.includes(opt.optionId);
                const isPicked = revealedChoice?.selectedOptionId === opt.optionId;
                const isRight = opt.optionId === currentQ.correctOptionId;

                let cls = `bg-gradient-to-br ${tile.idle}`;
                if (isEliminated && !revealedChoice) {
                  cls = 'border-gray-200 bg-gray-100 text-gray-400 opacity-35 pointer-events-none';
                } else if (revealedChoice) {
                  if (isRight) {
                    cls =
                      'bg-gradient-to-br from-emerald-500 to-green-700 border-emerald-300 text-white ring-4 ring-emerald-400/60 scale-[1.01] shadow-xl';
                  } else if (isPicked && !isRight) {
                    cls =
                      'bg-gradient-to-br from-red-600 to-rose-800 border-red-300 text-white ring-2 ring-red-400';
                  } else {
                    cls = 'border-gray-200 bg-gray-100 text-gray-400 opacity-55';
                  }
                }

                return (
                  <button
                    key={opt.optionId}
                    type="button"
                    disabled={Boolean(revealedChoice) || isEliminated}
                    onClick={() => handleSelectAnswer(opt.optionId)}
                    className={`w-full text-left rounded-2xl border-2 p-4 sm:p-5 transition active:scale-[0.99] ${cls}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-black/25 px-2.5 py-1 font-mono text-xs font-black">
                        <span>{tile.shape}</span>
                        <span>Option {opt.optionId}</span>
                      </span>
                      {revealedChoice && isRight && (
                        <CheckCircle2 className="h-5 w-5 text-white" />
                      )}
                      {revealedChoice && isPicked && !isRight && (
                        <XCircle className="h-5 w-5 text-white" />
                      )}
                    </div>
                    <div className="text-sm sm:text-base font-bold leading-snug">
                      {isEliminated && !revealedChoice ? '— Eliminated by 50:50 —' : opt.textEn}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Instant Gamified Score Breakdown & Official PSC Answer Key Reveal */}
            {revealedChoice && (
              <div
                className={`rounded-2xl border-2 p-4 sm:p-5 space-y-3 animate-in fade-in duration-200 ${
                  revealedChoice.isCorrect
                    ? 'border-emerald-400 bg-emerald-50/90'
                    : 'border-red-300 bg-red-50/90'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    {revealedChoice.isCorrect ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-serif text-lg font-black text-emerald-950">
                          ✓ Spot On! +{revealedChoice.pointsEarned.toLocaleString()} pts
                        </span>
                        <span className="rounded-lg bg-emerald-200/80 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-950">
                          Base {revealedChoice.basePts} + Speed {revealedChoice.speedPts}
                          {revealedChoice.streakPts > 0 ? ` + Streak ${revealedChoice.streakPts}` : ''}
                          {revealedChoice.doubled ? ' (×2 DOUBLED!)' : ''}
                        </span>
                      </div>
                    ) : (
                      <div className="font-serif text-base sm:text-lg font-black text-red-900">
                        {revealedChoice.selectedOptionId === 'TIMEOUT'
                          ? `⏰ Time's Up! Official Answer: Option ${currentQ.correctOptionId}`
                          : `✗ Missed! Official Answer: Option ${currentQ.correctOptionId}`}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleAdvanceNext}
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#0b192c] px-5 py-3 text-xs sm:text-sm font-black text-amber-300 hover:bg-mudra-900 shadow-lg transition active:scale-95"
                  >
                    <span>
                      {(livesLeft !== null && livesLeft <= 0) || qIndex + 1 >= questions.length
                        ? 'View Trophy Summary'
                        : 'Next Question (Enter)'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-mudra-900 leading-relaxed">
                  <strong>Official PSC Key Note:</strong> {currentQ.explanationEn}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SCREEN 3: TROPHY PODIUM, STARS & FULL REVIEW                          */}
      {/* ===================================================================== */}
      {screen === 'summary' && (
        <div className="mx-auto max-w-4xl space-y-6">
          {(() => {
            const totalAnswered = history.length;
            const correctCount = history.filter((h) => h.isCorrect).length;
            const accuracy =
              totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;
            const stars = accuracy >= 85 ? 3 : accuracy >= 60 ? 2 : accuracy >= 35 ? 1 : 0;
            const avgTime =
              totalAnswered > 0
                ? (
                    history.reduce((acc, h) => acc + h.timeTakenSec, 0) / totalAnswered
                  ).toFixed(1)
                : '0.0';
            const missedQuestions = history
              .filter((h) => !h.isCorrect)
              .map((h) => h.question);

            return (
              <>
                <div className="rounded-3xl bg-gradient-to-br from-[#07111f] via-[#122849] to-[#1d1438] p-6 sm:p-10 text-center text-white shadow-2xl border border-amber-400/40 space-y-5">
                  {/* Stars Row */}
                  <div className="flex items-center justify-center gap-2">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-10 w-10 ${
                          s <= stars
                            ? 'text-amber-400 fill-amber-400 drop-shadow-lg'
                            : 'text-white/20'
                        }`}
                      />
                    ))}
                  </div>

                  <div>
                    <div className="text-xs font-black uppercase tracking-widest text-amber-300">
                      {activeArenaTitle} • {modeConfig.titleEn}
                    </div>
                    <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-bold">
                      {accuracy >= 85
                        ? 'Distinction Champion!'
                        : accuracy >= 60
                        ? 'Strong Departmental Pass!'
                        : ' Arena Run Complete!'}
                    </h2>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
                    <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                      <div className="font-mono text-xl font-black text-amber-300">
                        {score.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-parchment-300 uppercase">Total Score</div>
                    </div>
                    <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                      <div className="font-mono text-xl font-black text-emerald-300">
                        {correctCount}/{totalAnswered} ({accuracy}%)
                      </div>
                      <div className="text-[11px] text-parchment-300 uppercase">Accuracy</div>
                    </div>
                    <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                      <div className="font-mono text-xl font-black text-orange-300">
                        {maxRunStreak}🔥
                      </div>
                      <div className="text-[11px] text-parchment-300 uppercase">Max Streak</div>
                    </div>
                    <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                      <div className="font-mono text-xl font-black text-cyan-300">
                        {avgTime}s
                      </div>
                      <div className="text-[11px] text-parchment-300 uppercase">Avg Speed</div>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        launchArenaGame({
                          trackKey: activeTrackKey,
                          title: activeArenaTitle,
                          subtitle: activeArenaSubtitle,
                          query:
                            activeTrackKey === 'high-yield-repeats'
                              ? { highYield: '1' }
                              : activeTrackKey.startsWith('paper-')
                              ? { paper: activeTrackKey.replace('paper-', '') }
                              : activeTrackKey.startsWith('session-')
                              ? { examSession: activeTrackKey.replace('session-', '') }
                              : { topic: activeTrackKey },
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-xs sm:text-sm font-black text-[#0b192c] hover:bg-amber-300 shadow-lg"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Play Fresh Shuffled Round</span>
                    </button>

                    {missedQuestions.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          launchArenaGame({
                            trackKey: activeTrackKey,
                            title: `${activeArenaTitle} (Retry Missed)`,
                            subtitle: `Mastering ${missedQuestions.length} missed questions`,
                            query: {},
                            customQuestions: missedQuestions,
                          })
                        }
                        className="inline-flex items-center gap-2 rounded-2xl bg-rose-500 px-5 py-3 text-xs sm:text-sm font-black text-white hover:bg-rose-400 shadow-lg"
                      >
                        <Target className="h-4 w-4" />
                        <span>Retry {missedQuestions.length} Missed Questions</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setScreen('hub')}
                      className="inline-flex items-center gap-2 rounded-2xl bg-white/10 border border-white/20 px-5 py-3 text-xs sm:text-sm font-bold text-white hover:bg-white/20"
                    >
                      <Layers className="h-4 w-4" />
                      <span>Choose Another Topic</span>
                    </button>
                  </div>
                </div>

                {/* Complete Question & Official Key Review */}
                <div className="rounded-3xl border border-mudra-200 bg-white p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-xl font-bold text-mudra-950">
                      Round Answer Key &amp; Provenance Review ({history.length} Questions)
                    </h3>
                    <Award className="h-5 w-5 text-amber-600" />
                  </div>

                  <div className="space-y-3">
                    {history.map((item, idx) => {
                      const rightOpt = item.question.options.find(
                        (o) => o.optionId === item.question.correctOptionId
                      );
                      const pickedOpt = item.question.options.find(
                        (o) => o.optionId === item.selectedOptionId
                      );

                      return (
                        <div
                          key={`${item.question.questionId}-${idx}`}
                          className={`rounded-2xl border p-4 text-xs space-y-1.5 ${
                            item.isCorrect
                              ? 'border-emerald-300 bg-emerald-50/50'
                              : 'border-red-200 bg-red-50/50'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                            <span className="text-mudra-800">
                              Q{idx + 1} • {item.question.sectionEn} ({item.question.reference})
                            </span>
                            <span
                              className={
                                item.isCorrect ? 'text-emerald-800' : 'text-red-800'
                              }
                            >
                              {item.isCorrect
                                ? `✓ +${item.pointsEarned} pts (${item.timeTakenSec}s)`
                                : `✗ Picked: ${
                                    item.selectedOptionId === 'TIMEOUT'
                                      ? 'Timed Out'
                                      : `${item.selectedOptionId} (${pickedOpt?.textEn || ''})`
                                  }`}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-mudra-950">
                            {item.question.promptEn}
                          </p>
                          <p className="text-emerald-950 font-semibold">
                            Official Correct Answer: Option {item.question.correctOptionId} —{' '}
                            {rightOpt?.textEn}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}
