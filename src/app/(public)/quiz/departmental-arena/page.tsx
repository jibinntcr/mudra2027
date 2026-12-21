'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import {
  Flame,
  Clock,
  Zap,
  Heart,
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
  Search,
  Award,
  Users,
  Loader2,
  Target,
  Languages,
} from 'lucide-react';
import {
  isQuizSoundMuted,
  setQuizSoundMuted,
  playQuizSound,
} from '@/features/quiz/sound';

type LangMode = 'both' | 'ml' | 'en';

interface TopicMeta {
  slug: string;
  titleEn: string;
  titleMl: string;
  shortEn?: string;
  shortMl?: string;
  icon: string;
  color: string;
  descEn: string;
  descMl: string;
  questionCount: number;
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
  subtitleEn: string;
  subtitleMl: string;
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
    subtitleEn: '10 Qs • 15s Timer • 2x Speed Bonus',
    subtitleMl: '10 ചോദ്യങ്ങൾ • 15 സെക്കൻഡ് • 2x സ്പീഡ് ബോണസ്',
    questionCount: 10,
    secondsPerQ: 15,
    lives: null,
    speedMultiplier: 2,
    badge: '⚡ 15s BLITZ',
    accent: 'from-amber-500 to-orange-600 border-amber-300',
  },
  {
    key: 'championship',
    titleEn: 'Topic Championship',
    titleMl: 'ടോപ്പിക് ചാമ്പ്യൻഷിപ്പ്',
    subtitleEn: '20 Qs • 25s Timer • Classic Ranked',
    subtitleMl: '20 ചോദ്യങ്ങൾ • 25 സെക്കൻഡ് • റാങ്ക്ഡ് മത്സരം',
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
    subtitleEn: 'Up to 40 Qs • 20s Timer • 3 Lives ❤️❤️❤️',
    subtitleMl: '40 ചോദ്യങ്ങൾ വരെ • 20 സെക്കൻഡ് • 3 ലൈഫ് ❤️❤️❤️',
    questionCount: 40,
    secondsPerQ: 20,
    lives: 3,
    speedMultiplier: 1.5,
    badge: '❤️ 3 LIVES',
    accent: 'from-rose-600 to-pink-700 border-rose-300',
  },
  {
    key: 'full_mock',
    titleEn: 'Full Topic Mastery (50 Qs)',
    titleMl: 'സമ്പൂർണ്ണ വിഷയ പരീക്ഷ (50 ചോദ്യങ്ങൾ)',
    subtitleEn: '50 Qs • 30s Timer • Deep Topic Mastery',
    subtitleMl: '50 ചോദ്യങ്ങൾ • 30 സെക്കൻഡ് • സമഗ്ര പരിശീലനം',
    questionCount: 50,
    secondsPerQ: 30,
    lives: null,
    speedMultiplier: 1,
    badge: '📜 50 MCQs',
    accent: 'from-indigo-600 to-blue-800 border-indigo-300',
  },
];

const TOPIC_DOMAIN_GROUPS: Array<{
  key: string;
  labelEn: string;
  labelMl: string;
  slugs: string[] | null;
}> = [
  {
    key: 'all',
    labelEn: 'All 13 Topics',
    labelMl: 'എല്ലാ 13 വിഷയങ്ങളും',
    slugs: null,
  },
  {
    key: 'registration',
    labelEn: 'Registration Act, Books & Fees',
    labelMl: 'രജിസ്ട്രേഷൻ നിയമം, ബുക്കുകൾ & ഫീസ്',
    slugs: [
      'registration-act-principles',
      'registration-books-office-manual',
      'registration-fees-ec-searches',
    ],
  },
  {
    key: 'stamp',
    labelEn: 'Kerala Stamp Act & Fair Value',
    labelMl: 'മുദ്രപത്ര നിയമം & ന്യായവില',
    slugs: [
      'kerala-stamp-act-principles',
      'fair-value-undervaluation-impounding',
      'stamp-vendors-estamp-refunds',
    ],
  },
  {
    key: 'deeds_wills',
    labelEn: 'Deeds, Conveyance, Wills & POA',
    labelMl: 'ആധാരങ്ങൾ, വിൽപത്രം & മുക്ത്യാർ',
    slugs: ['deeds-and-stamp-duty-schedule', 'wills-poa-and-adoption'],
  },
  {
    key: 'special_acts',
    labelEn: 'Chitty, Marriage, Societies, Scribes & Limitation',
    labelMl: 'ചിട്ടി, വിവാഹം, സൊസൈറ്റി, ആധാരമെഴുത്ത് & ലിമിറ്റേഷൻ',
    slugs: [
      'chitty-and-kuri-laws',
      'marriage-registration-laws',
      'societies-and-charitable-acts',
      'document-writers-licence-rules',
      'indian-limitation-act',
    ],
  },
];

const TOPIC_LIVE_ROOM_MAP: Record<string, string> = {
  'registration-act-principles': 'REGACT',
  'kerala-stamp-act-principles': 'STAMPS',
  'deeds-and-stamp-duty-schedule': 'DEEDS1',
  'chitty-and-kuri-laws': 'CHITTY',
  'wills-poa-and-adoption': 'WILLS1',
};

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

function LanguageToggleBar({
  lang,
  onChange,
  dark = true,
}: {
  lang: LangMode;
  onChange: (next: LangMode) => void;
  dark?: boolean;
}) {
  const options: Array<{ id: LangMode; label: string }> = [
    { id: 'both', label: 'മലയാളം + EN' },
    { id: 'ml', label: 'മലയാളം' },
    { id: 'en', label: 'English' },
  ];

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-2xl p-1 border text-xs ${
        dark
          ? 'bg-black/30 border-white/15 text-white'
          : 'bg-parchment-100 border-mudra-200 text-mudra-900'
      }`}
    >
      <Languages className="h-3.5 w-3.5 ml-2 mr-0.5 text-amber-400 shrink-0" />
      {options.map((opt) => {
        const active = lang === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`rounded-xl px-2.5 py-1 font-black transition ${
              active
                ? 'bg-amber-400 text-[#0b192c] shadow-xs'
                : dark
                ? 'text-parchment-200 hover:bg-white/10'
                : 'text-mudra-700 hover:bg-white'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export default function GamifiedTopicTimedArenaPage() {
  const [lang, setLang] = useState<LangMode>('both');
  const [selectedDomainGroup, setSelectedDomainGroup] = useState<string>('all');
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

  // Persistent Career Profile
  const [profile, setProfile] = useState<SavedProfile>(DEFAULT_PROFILE);

  // Active Game State
  const [screen, setScreen] = useState<'hub' | 'playing' | 'summary'>('hub');
  const [startingGame, setStartingGame] = useState(false);
  const [activeArenaTitleEn, setActiveArenaTitleEn] = useState('');
  const [activeArenaTitleMl, setActiveArenaTitleMl] = useState('');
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
        const savedLang = window.localStorage.getItem('mudra_arena_lang_v1') as LangMode | null;
        if (savedLang && ['both', 'ml', 'en'].includes(savedLang)) {
          setLang(savedLang);
        }
        const raw = window.localStorage.getItem('mudra_psc_arena_profile_v1');
        if (raw) {
          setProfile({ ...DEFAULT_PROFILE, ...JSON.parse(raw) });
        }
      } catch {
        // ignore storage parse error
      }
    }
  }, []);

  function handleChangeLang(next: LangMode) {
    setLang(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('mudra_arena_lang_v1', next);
      } catch {
        // ignore
      }
    }
  }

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
      titleEn: string;
      titleMl: string;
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
        setActiveArenaTitleEn(params.titleEn);
        setActiveArenaTitleMl(params.titleMl);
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
    const groupObj = TOPIC_DOMAIN_GROUPS.find((g) => g.key === selectedDomainGroup);
    return topics.filter((t) => {
      if (groupObj?.slugs && !groupObj.slugs.includes(t.slug)) {
        return false;
      }
      if (searchFilter.trim()) {
        const q = searchFilter.trim().toLowerCase();
        return (
          t.titleEn.toLowerCase().includes(q) ||
          t.titleMl.toLowerCase().includes(q) ||
          t.descEn.toLowerCase().includes(q) ||
          t.descMl.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [topics, selectedDomainGroup, searchFilter]);

  const currentQ = questions[qIndex] || null;
  const timerPct =
    maxSecForCurrentQ > 0 ? Math.max(0, Math.min(100, (remainingSec / maxSecForCurrentQ) * 100)) : 0;

  return (
    <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      {/* ===================================================================== */}
      {/* SCREEN 1: BILINGUAL TOPIC-CLASSIFIED GAMIFIED QUIZ HUB                */}
      {/* ===================================================================== */}
      {screen === 'hub' && (
        <>
          {/* Top Arcade Hero + Malayalam/English Toggle + Officer Career XP Card */}
          <div className="rounded-3xl bg-gradient-to-br from-[#07111f] via-[#102341] to-[#1a1333] p-6 sm:p-9 text-white shadow-2xl border border-amber-400/30 relative overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-white/10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-1 text-xs font-black text-[#0b192c] shadow">
                  <Zap className="h-3.5 w-3.5 fill-current" />
                  <span>GAMIFIED TOPIC TIMED QUIZ</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-3 py-1 text-xs font-bold text-amber-200">
                  <span>
                    {bankSummary?.totalUniqueQuestions?.toLocaleString() || '2,526'} MCQs • 13 Legal Topics • മലയാളം &amp; English
                  </span>
                </span>
              </div>

              {/* Global Malayalam / English / Bilingual Toggle */}
              <LanguageToggleBar lang={lang} onChange={handleChangeLang} dark />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
              <div className="lg:col-span-7 space-y-4">
                {(lang === 'both' || lang === 'ml') && (
                  <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight text-white">
                    മുദ്ര വിഷയാധിഷ്ഠിത ടൈംഡ് ക്വിസ് അരീന
                  </h1>
                )}
                {(lang === 'both' || lang === 'en') && (
                  <h2
                    className={`font-serif font-bold leading-tight ${
                      lang === 'en'
                        ? 'text-2xl sm:text-4xl text-white'
                        : 'text-lg sm:text-2xl text-amber-300'
                    }`}
                  >
                    Mudra Topic-Wise Timed Quiz Championship
                  </h2>
                )}

                {lang !== 'en' && (
                  <p className="text-xs sm:text-sm text-parchment-200 leading-relaxed max-w-2xl">
                    രജിസ്ട്രേഷൻ നിയമം, മുദ്രപത്ര നിയമം, ന്യായവില (28A), ആധാരങ്ങളും മുദ്രവില പട്ടികയും,
                    വിൽപത്രം, മുക്ത്യാർ, ചിട്ടി നിയമം, വിവാഹ രജിസ്ട്രേഷൻ, സൊസൈറ്റി നിയമം,
                    ആധാരമെഴുത്ത് ചട്ടങ്ങൾ, ലിമിറ്റേഷൻ ആക്ട് എന്നിങ്ങനെ <strong>13 വിഷയങ്ങളിലായി</strong>{' '}
                    ക്രമീകരിച്ച <strong>2,526 ചോദ്യങ്ങൾ</strong> മലയാളത്തിലും ഇംഗ്ലീഷിലും കളിച്ചു പഠിക്കാം!
                  </p>
                )}
                {lang !== 'ml' && (
                  <p className="text-xs sm:text-sm text-parchment-200 leading-relaxed max-w-2xl">
                    All <strong>2,526 verified questions</strong> from the 45 Mudra Quiz PDFs are
                    classified purely by <strong>13 Legal Topics</strong> with instant{' '}
                    <strong>Malayalam &amp; English</strong> switching, countdown timers, tactical
                    power-ups (<strong>50:50</strong>, <strong>+15s Freeze</strong>,{' '}
                    <strong>2x Score</strong>), and streak multipliers.
                  </p>
                )}

                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={startingGame}
                    onClick={() =>
                      launchArenaGame({
                        trackKey: 'high-yield-repeats',
                        titleEn: 'All Topics — Most-Repeated High-Yield Questions',
                        titleMl: 'എല്ലാ വിഷയങ്ങളും — ആവർത്തിച്ച് ചോദിച്ച പ്രധാന ചോദ്യങ്ങൾ',
                        query: { highYield: '1' },
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-400 px-5 py-3 text-xs sm:text-sm font-black text-[#0b192c] shadow-xl hover:scale-[1.02] transition active:scale-95"
                  >
                    <Flame className="h-4 w-4 fill-current text-orange-700" />
                    <span>
                      {lang === 'ml'
                        ? `ആവർത്തിച്ച പ്രധാന ചോദ്യങ്ങൾ കളിക്കാം (${bankSummary?.highYieldRepeatQuestions || 280} Qs)`
                        : `Play Most-Repeated Questions Across Topics (${bankSummary?.highYieldRepeatQuestions || 280} Qs)`}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <Link
                    href="/quiz"
                    className="inline-flex items-center gap-2 rounded-2xl bg-white/10 border border-white/20 px-4 py-3 text-xs font-bold text-white hover:bg-white/20 transition"
                  >
                    <Users className="h-4 w-4 text-amber-300" />
                    <span>
                      {lang === 'ml'
                        ? 'മൾട്ടിപ്ലെയർ ലൈവ് റൂമുകൾ (REGACT / STAMPS / CHITTY)'
                        : 'Multiplayer Topic Live Rooms (REGACT / STAMPS / CHITTY)'}
                    </span>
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
                          Tier {currentRank.current.tier} Rank
                        </div>
                        <div className="font-serif text-lg font-bold text-white">
                          {lang === 'ml'
                            ? currentRank.current.titleMl
                            : currentRank.current.titleEn}
                        </div>
                        {lang === 'both' && (
                          <div className="text-xs text-parchment-200">
                            {currentRank.current.titleMl}
                          </div>
                        )}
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
                          ? `Next: ${
                              lang === 'ml'
                                ? currentRank.next.titleMl
                                : currentRank.next.titleEn
                            } (${currentRank.next.minXp.toLocaleString()} XP)`
                          : 'Max IGR Rank!'}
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
                        {lang === 'ml' ? 'മത്സരങ്ങൾ' : 'Runs Played'}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-black/25 border border-white/10 p-2.5">
                      <div className="font-mono text-base font-black text-emerald-300">
                        {profile.totalCorrect}
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-parchment-300">
                        {lang === 'ml' ? 'ശരിയുത്തരങ്ങൾ' : 'MCQs Solved'}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-black/25 border border-white/10 p-2.5">
                      <div className="font-mono text-base font-black text-orange-300">
                        {profile.bestStreak}🔥
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-parchment-300">
                        {lang === 'ml' ? 'മികച്ച സ്ട്രീക്ക്' : 'Best Streak'}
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
                  {lang === 'ml'
                    ? '1. ടൈംഡ് ഗെയിം മോഡ് തിരഞ്ഞെടുക്കുക'
                    : lang === 'en'
                    ? '1. Choose Your Timed Game Mode'
                    : '1. Choose Timed Game Mode (ടൈംഡ് ഗെയിം മോഡ് തിരഞ്ഞെടുക്കുക)'}
                </h2>
                <p className="text-xs text-mudra-600">
                  {lang === 'ml'
                    ? 'എല്ലാ മോഡുകളിലും 50:50, +15s Time Freeze, 2x Double Score പവർ-അപ്പുകൾ ലഭ്യമാണ്!'
                    : 'Every mode includes 50:50, +15s Time Freeze, and 2x Double Score tactical power-ups!'}
                </p>
              </div>
              <span className="rounded-xl bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-black text-mudra-950">
                {lang === 'ml' ? modeConfig.titleMl : modeConfig.titleEn} ({modeConfig.secondsPerQ}s / Q)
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
                    {lang !== 'ml' && (
                      <div className="font-serif text-base font-bold">{m.titleEn}</div>
                    )}
                    {lang !== 'en' && (
                      <div
                        className={`${
                          lang === 'ml'
                            ? 'font-serif text-base font-bold'
                            : 'text-[11px] font-medium'
                        } ${isSelected ? 'text-white/95' : 'text-mudra-800'}`}
                      >
                        {m.titleMl}
                      </div>
                    )}
                    <div
                      className={`mt-2 text-xs font-bold ${
                        isSelected ? 'text-amber-100' : 'text-mudra-700'
                      }`}
                    >
                      {lang === 'ml' ? m.subtitleMl : m.subtitleEn}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 2: SELECT A LEGAL TOPIC (13 PURE CONTENT TOPICS) */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-mudra-950">
                  {lang === 'ml'
                    ? '2. വിഷയം തിരഞ്ഞെടുത്ത് ക്വിസ് ആരംഭിക്കുക (13 വിഷയങ്ങൾ)'
                    : lang === 'en'
                    ? '2. Choose a Legal Topic to Start Timed Quiz (13 Topics)'
                    : '2. Choose a Legal Topic (വിഷയം തിരഞ്ഞെടുത്ത് ക്വിസ് ആരംഭിക്കുക)'}
                </h2>
                <p className="text-xs text-mudra-700">
                  {lang === 'ml'
                    ? 'ഓരോ വിഷയത്തിലും ഉള്ളടക്കമനുസരിച്ച് തരംതിരിച്ച മലയാളം-ഇംഗ്ലീഷ് ചോദ്യങ്ങൾ.'
                    : 'Classified strictly by legal content & procedure — switch freely between Malayalam and English at any point.'}
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="h-4 w-4 text-mudra-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder={
                    lang === 'ml' ? 'വിഷയം തിരയുക (ഉദാ: ചിട്ടി, ഭാഗപത്രം)…' : 'Search topics (e.g. Chitty, Partition, EC)…'
                  }
                  className="w-full rounded-2xl border border-mudra-300 bg-white pl-9 pr-3.5 py-2.5 text-xs font-semibold text-mudra-950 focus:border-[#0b192c] focus:outline-none"
                />
              </div>
            </div>

            {/* Topic Domain Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {TOPIC_DOMAIN_GROUPS.map((grp) => {
                const active = selectedDomainGroup === grp.key;
                return (
                  <button
                    key={grp.key}
                    type="button"
                    onClick={() => setSelectedDomainGroup(grp.key)}
                    className={`rounded-2xl px-4 py-2 text-xs font-black transition ${
                      active
                        ? 'bg-[#0b192c] text-amber-300 shadow-md border border-amber-400/50'
                        : 'bg-white border border-mudra-200 text-mudra-800 hover:border-mudra-400'
                    }`}
                  >
                    {lang === 'ml'
                      ? grp.labelMl
                      : lang === 'en'
                      ? grp.labelEn
                      : `${grp.labelMl} • ${grp.labelEn}`}
                  </button>
                );
              })}
            </div>

            {loadingMeta ? (
              <div className="rounded-3xl border border-mudra-200 bg-white p-12 text-center text-sm text-mudra-700">
                <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                Loading 13 Legal Topics (Malayalam &amp; English)…
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTopics.map((t, idx) => {
                  const stats = profile.topicBestScores[t.slug];
                  const masteryPct = stats
                    ? Math.min(
                        100,
                        Math.round((stats.masteredCount / Math.max(1, t.questionCount)) * 100)
                      )
                    : 0;
                  const badgeTone =
                    TOPIC_COLOR_BADGES[t.color] || TOPIC_COLOR_BADGES.amber;
                  const liveRoomCode = TOPIC_LIVE_ROOM_MAP[t.slug];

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
                            <Layers className="h-3 w-3" />
                            <span>
                              {lang === 'ml' ? `വിഷയം #${idx + 1}` : `Topic #${idx + 1}`}
                            </span>
                          </span>
                          <span className="rounded-xl bg-[#0b192c] px-2.5 py-1 font-mono text-xs font-bold text-amber-300">
                            {t.questionCount} {lang === 'ml' ? 'ചോദ്യങ്ങൾ' : 'MCQs'}
                          </span>
                        </div>

                        {(lang === 'both' || lang === 'ml') && (
                          <h3 className="font-serif text-base sm:text-lg font-bold text-mudra-950 leading-snug">
                            {t.titleMl}
                          </h3>
                        )}
                        {(lang === 'both' || lang === 'en') && (
                          <p
                            className={`${
                              lang === 'en'
                                ? 'font-serif text-base sm:text-lg font-bold text-mudra-950'
                                : 'text-xs font-bold text-mudra-700 mt-1'
                            } leading-snug`}
                          >
                            {t.titleEn}
                          </p>
                        )}

                        {lang !== 'en' && (
                          <p className="text-xs text-mudra-700 mt-2.5 leading-relaxed">
                            {t.descMl}
                          </p>
                        )}
                        {lang !== 'ml' && (
                          <p className="text-xs text-mudra-600 mt-1.5 leading-relaxed">
                            {t.descEn}
                          </p>
                        )}
                      </div>

                      <div className="mt-5 pt-3.5 border-t border-mudra-100 space-y-3">
                        {/* Mastery Bar */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-mudra-700">
                            <span>
                              {lang === 'ml' ? 'പഠന പുരോഗതി' : 'Topic Mastery'}:{' '}
                              <strong>{masteryPct}%</strong>
                            </span>
                            {stats?.bestScore ? (
                              <span className="font-mono font-bold text-emerald-700">
                                Best: {stats.bestScore.toLocaleString()} pts ({stats.bestAccuracy}%)
                              </span>
                            ) : (
                              <span className="text-mudra-500">
                                {lang === 'ml' ? 'തുടങ്ങാം' : 'Ready to play'}
                              </span>
                            )}
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-mudra-100 overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 transition-all"
                              style={{ width: `${masteryPct}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <button
                            type="button"
                            disabled={startingGame}
                            onClick={() =>
                              launchArenaGame({
                                trackKey: t.slug,
                                titleEn: t.titleEn,
                                titleMl: t.titleMl,
                                query: { topic: t.slug },
                              })
                            }
                            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0b192c] px-4 py-3 text-xs font-black text-amber-300 group-hover:bg-amber-400 group-hover:text-[#0b192c] shadow transition active:scale-95"
                          >
                            <Play className="h-4 w-4 fill-current" />
                            <span>
                              {lang === 'ml'
                                ? `ടൈംഡ് ക്വിസ് തുടങ്ങുക (${Math.min(modeConfig.questionCount, t.questionCount)} Qs)`
                                : `Start Timed Quiz (${Math.min(modeConfig.questionCount, t.questionCount)} Qs)`}
                            </span>
                          </button>

                          {liveRoomCode && (
                            <Link
                              href={`/quiz?code=${liveRoomCode}`}
                              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-mudra-200 bg-parchment-50 px-3 py-1.5 text-[11px] font-bold text-mudra-800 hover:bg-mudra-100"
                            >
                              <Users className="h-3.5 w-3.5 text-mudra-700" />
                              <span>
                                {lang === 'ml'
                                  ? `മൾട്ടിപ്ലെയർ ലൈവ് റൂം: ${liveRoomCode}`
                                  : `Multiplayer Live Room: ${liveRoomCode}`}
                              </span>
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      {/* ===================================================================== */}
      {/* SCREEN 2: ACTIVE BILINGUAL GAMIFIED TIMED QUIZ ARENA                  */}
      {/* ===================================================================== */}
      {screen === 'playing' && currentQ && (
        <div className="mx-auto max-w-4xl space-y-4">
          {/* Top Arcade HUD with Instant Malayalam/English Toggle */}
          <div className="rounded-3xl bg-gradient-to-r from-[#07111f] via-[#0f223d] to-[#07111f] p-4 sm:p-6 text-white shadow-2xl border border-amber-400/30 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setScreen('hub')}
                  className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs font-bold text-parchment-200 hover:bg-white/20 inline-flex items-center gap-1 shrink-0"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>{lang === 'ml' ? 'വിഷയങ്ങൾ' : 'Topics'}</span>
                </button>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-amber-300 truncate">
                    {lang === 'ml'
                      ? activeArenaTitleMl
                      : lang === 'en'
                      ? activeArenaTitleEn
                      : `${activeArenaTitleMl} • ${activeArenaTitleEn}`}
                  </div>
                  <div className="text-[11px] text-parchment-300">
                    {lang === 'ml'
                      ? `ചോദ്യം ${qIndex + 1} / ${questions.length} • ${modeConfig.titleMl}`
                      : `Question ${qIndex + 1} of ${questions.length} • ${modeConfig.titleEn}`}
                  </div>
                </div>
              </div>

              {/* Right HUD: Language Toggle, Score, Lives, Streak & Mute */}
              <div className="flex flex-wrap items-center gap-2">
                <LanguageToggleBar lang={lang} onChange={handleChangeLang} dark />

                {livesLeft !== null && (
                  <div className="inline-flex items-center gap-1 rounded-xl bg-rose-500/20 border border-rose-400/40 px-2.5 py-1.5">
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
                    <span>{streak}x</span>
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
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
                    {lang === 'ml' ? currentQ.sectionMl : currentQ.sectionEn}
                  </span>
                  {currentQ.appearancesCount >= 2 && (
                    <span className="rounded-lg bg-orange-500/30 border border-orange-400/50 px-2.5 py-0.5 text-[11px] font-black text-orange-200">
                      🔥 {lang === 'ml' ? `${currentQ.appearancesCount} തവണ ആവർത്തിച്ച ചോദ്യം!` : `Repeated ${currentQ.appearancesCount}x in Exams!`}
                    </span>
                  )}
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1 font-mono text-sm font-black shrink-0 ${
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
                {lang === 'ml' ? 'പവർ-അപ്പുകൾ (Lifelines):' : 'Tactical Power-Ups:'}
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

          {/* Bilingual Question Prompt & 4 Arcade Tiles */}
          <div className="rounded-3xl border-2 border-mudra-200 bg-white p-5 sm:p-8 shadow-lg space-y-6">
            <div className="space-y-2.5">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-mudra-900">
                <span>
                  {lang === 'ml'
                    ? currentQ.sectionMl
                    : lang === 'en'
                    ? currentQ.sectionEn
                    : `${currentQ.sectionMl} • ${currentQ.sectionEn}`}
                </span>
              </div>

              {(lang === 'both' || lang === 'ml') && (
                <h2 className="font-serif text-lg sm:text-2xl font-bold text-mudra-950 leading-relaxed">
                  {currentQ.promptMl || currentQ.promptEn}
                </h2>
              )}

              {(lang === 'both' || lang === 'en') && (
                <p
                  className={`${
                    lang === 'en'
                      ? 'font-serif text-lg sm:text-2xl font-bold text-mudra-950'
                      : 'text-sm sm:text-base font-semibold text-mudra-700 pt-1 border-t border-mudra-100'
                  } leading-snug`}
                >
                  {currentQ.promptEn}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {currentQ.options.map((opt, idx) => {
                const tile = ARCADE_OPTION_TILES[idx % ARCADE_OPTION_TILES.length];
                const isEliminated = eliminatedOptionIds.includes(opt.optionId);
                const isPicked = revealedChoice?.selectedOptionId === opt.optionId;
                const isRight = opt.optionId === currentQ.correctOptionId;
                const sameText = (opt.textMl || '').trim() === (opt.textEn || '').trim();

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

                    {isEliminated && !revealedChoice ? (
                      <div className="text-sm font-bold">— 50:50 Eliminated —</div>
                    ) : (
                      <div className="space-y-1">
                        {(lang === 'both' || lang === 'ml') && (
                          <div className="text-sm sm:text-base font-bold leading-snug">
                            {opt.textMl || opt.textEn}
                          </div>
                        )}
                        {(lang === 'en' || (lang === 'both' && !sameText)) && (
                          <div
                            className={
                              lang === 'en'
                                ? 'text-sm sm:text-base font-bold leading-snug'
                                : 'text-xs font-medium opacity-90 leading-snug'
                            }
                          >
                            {opt.textEn}
                          </div>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Bilingual Gamified Score Breakdown & Explanation */}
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
                          ✓ {lang === 'ml' ? 'ശരിയായ ഉത്തരം!' : 'Correct!'} +
                          {revealedChoice.pointsEarned.toLocaleString()} pts
                        </span>
                        <span className="rounded-lg bg-emerald-200/80 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-950">
                          Base {revealedChoice.basePts} + Speed {revealedChoice.speedPts}
                          {revealedChoice.streakPts > 0 ? ` + Streak ${revealedChoice.streakPts}` : ''}
                          {revealedChoice.doubled ? ' (×2!)' : ''}
                        </span>
                      </div>
                    ) : (
                      <div className="font-serif text-base sm:text-lg font-black text-red-900">
                        {revealedChoice.selectedOptionId === 'TIMEOUT'
                          ? lang === 'ml'
                            ? `⏰ സമയം കഴിഞ്ഞു! ശരിയായ ഉത്തരം: ഓപ്ഷൻ ${currentQ.correctOptionId}`
                            : `⏰ Time's Up! Correct Answer: Option ${currentQ.correctOptionId}`
                          : lang === 'ml'
                          ? `✗ തെറ്റായ ഉത്തരം! ശരിയായ ഉത്തരം: ഓപ്ഷൻ ${currentQ.correctOptionId}`
                          : `✗ Incorrect! Correct Answer: Option ${currentQ.correctOptionId}`}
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
                        ? lang === 'ml'
                          ? 'ഫലം കാണുക'
                          : 'View Trophy Summary'
                        : lang === 'ml'
                        ? 'അടുത്ത ചോദ്യം (Enter)'
                        : 'Next Question (Enter)'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-1 text-xs sm:text-sm text-mudra-900 leading-relaxed">
                  {(lang === 'both' || lang === 'ml') && (
                    <p>
                      <strong>വിശദീകരണം:</strong> {currentQ.explanationMl}
                    </p>
                  )}
                  {(lang === 'both' || lang === 'en') && (
                    <p className={lang === 'both' ? 'text-xs text-mudra-700' : ''}>
                      <strong>Explanation:</strong> {currentQ.explanationEn}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SCREEN 3: BILINGUAL TROPHY PODIUM & FULL TOPIC REVIEW                 */}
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
                  <div className="flex justify-end">
                    <LanguageToggleBar lang={lang} onChange={handleChangeLang} dark />
                  </div>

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
                      {lang === 'ml' ? activeArenaTitleMl : activeArenaTitleEn}
                    </div>
                    <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-bold">
                      {accuracy >= 85
                        ? lang === 'ml'
                          ? 'മികച്ച വിജയം! (Distinction Champion!)'
                          : 'Distinction Champion!'
                        : accuracy >= 60
                        ? lang === 'ml'
                          ? 'നല്ല മുന്നേറ്റം! (Topic Passed!)'
                          : 'Strong Topic Pass!'
                        : lang === 'ml'
                        ? 'ക്വിസ് പൂർത്തിയായി!'
                        : 'Topic Run Complete!'}
                    </h2>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
                    <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                      <div className="font-mono text-xl font-black text-amber-300">
                        {score.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-parchment-300 uppercase">
                        {lang === 'ml' ? 'ആകെ പോയിന്റ്' : 'Total Score'}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                      <div className="font-mono text-xl font-black text-emerald-300">
                        {correctCount}/{totalAnswered} ({accuracy}%)
                      </div>
                      <div className="text-[11px] text-parchment-300 uppercase">
                        {lang === 'ml' ? 'കൃത്യത' : 'Accuracy'}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                      <div className="font-mono text-xl font-black text-orange-300">
                        {maxRunStreak}🔥
                      </div>
                      <div className="text-[11px] text-parchment-300 uppercase">
                        {lang === 'ml' ? 'സ്ട്രീക്ക്' : 'Max Streak'}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                      <div className="font-mono text-xl font-black text-cyan-300">
                        {avgTime}s
                      </div>
                      <div className="text-[11px] text-parchment-300 uppercase">
                        {lang === 'ml' ? 'ശരാശരി സമയം' : 'Avg Speed'}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        launchArenaGame({
                          trackKey: activeTrackKey,
                          titleEn: activeArenaTitleEn,
                          titleMl: activeArenaTitleMl,
                          query:
                            activeTrackKey === 'high-yield-repeats'
                              ? { highYield: '1' }
                              : { topic: activeTrackKey },
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-xs sm:text-sm font-black text-[#0b192c] hover:bg-amber-300 shadow-lg"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>
                        {lang === 'ml' ? 'വീണ്ടും പുതിയ ചോദ്യങ്ങൾ കളിക്കുക' : 'Play Fresh Shuffled Round'}
                      </span>
                    </button>

                    {missedQuestions.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          launchArenaGame({
                            trackKey: activeTrackKey,
                            titleEn: `${activeArenaTitleEn} (Retry Missed)`,
                            titleMl: `${activeArenaTitleMl} (തെറ്റിയ ചോദ്യങ്ങൾ)`,
                            query: {},
                            customQuestions: missedQuestions,
                          })
                        }
                        className="inline-flex items-center gap-2 rounded-2xl bg-rose-500 px-5 py-3 text-xs sm:text-sm font-black text-white hover:bg-rose-400 shadow-lg"
                      >
                        <Target className="h-4 w-4" />
                        <span>
                          {lang === 'ml'
                            ? `തെറ്റിയ ${missedQuestions.length} ചോദ്യങ്ങൾ വീണ്ടും പരിശീലിക്കുക`
                            : `Retry ${missedQuestions.length} Missed Questions`}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setScreen('hub')}
                      className="inline-flex items-center gap-2 rounded-2xl bg-white/10 border border-white/20 px-5 py-3 text-xs sm:text-sm font-bold text-white hover:bg-white/20"
                    >
                      <Layers className="h-4 w-4" />
                      <span>{lang === 'ml' ? 'മറ്റൊരു വിഷയം തിരഞ്ഞെടുക്കുക' : 'Choose Another Topic'}</span>
                    </button>
                  </div>
                </div>

                {/* Complete Bilingual Question & Answer Key Review */}
                <div className="rounded-3xl border border-mudra-200 bg-white p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-xl font-bold text-mudra-950">
                      {lang === 'ml'
                        ? `ചോദ്യോത്തര അവലോകനം (${history.length} ചോദ്യങ്ങൾ)`
                        : `Complete Topic Answer Review (${history.length} Questions)`}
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
                              Q{idx + 1} •{' '}
                              {lang === 'ml'
                                ? item.question.sectionMl
                                : item.question.sectionEn}
                            </span>
                            <span
                              className={
                                item.isCorrect ? 'text-emerald-800' : 'text-red-800'
                              }
                            >
                              {item.isCorrect
                                ? `✓ +${item.pointsEarned} pts (${item.timeTakenSec}s)`
                                : `✗ ${
                                    item.selectedOptionId === 'TIMEOUT'
                                      ? 'Timed Out'
                                      : `${item.selectedOptionId} (${
                                          lang === 'ml'
                                            ? pickedOpt?.textMl || pickedOpt?.textEn || ''
                                            : pickedOpt?.textEn || ''
                                        })`
                                  }`}
                            </span>
                          </div>

                          {(lang === 'both' || lang === 'ml') && (
                            <p className="text-sm font-bold text-mudra-950">
                              {item.question.promptMl || item.question.promptEn}
                            </p>
                          )}
                          {(lang === 'both' || lang === 'en') && (
                            <p
                              className={
                                lang === 'en'
                                  ? 'text-sm font-bold text-mudra-950'
                                  : 'text-xs font-semibold text-mudra-700'
                              }
                            >
                              {item.question.promptEn}
                            </p>
                          )}

                          <p className="text-emerald-950 font-bold pt-0.5">
                            {lang === 'ml'
                              ? `ശരിയായ ഉത്തരം: ഓപ്ഷൻ ${item.question.correctOptionId} — ${rightOpt?.textMl}`
                              : lang === 'en'
                              ? `Correct Answer: Option ${item.question.correctOptionId} — ${rightOpt?.textEn}`
                              : `ശരിയായ ഉത്തരം / Correct: Option ${item.question.correctOptionId} — ${rightOpt?.textMl} (${rightOpt?.textEn})`}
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
