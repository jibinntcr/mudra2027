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
  shortTitleEn: string;
  shortTitleMl: string;
  subtitleEn: string;
  subtitleMl: string;
  questionCount: number;
  secondsPerQ: number;
  lives: number | null;
  speedMultiplier: number;
  badge: string;
  tileClass: string;
}

const GAME_MODES: GameModeConfig[] = [
  {
    key: 'blitz',
    titleEn: 'Blitz Sprint',
    titleMl: 'ബ്ലിറ്റ്സ് സ്പ്രിന്റ്',
    shortTitleEn: 'Blitz 15s',
    shortTitleMl: 'ബ്ലിറ്റ്സ് 15s',
    subtitleEn: '10 Qs • 15s • 2x Speed',
    subtitleMl: '10 Qs • 15 സെ. • 2x സ്പീഡ്',
    questionCount: 10,
    secondsPerQ: 15,
    lives: null,
    speedMultiplier: 2,
    badge: '⚡ 15s',
    tileClass: 'tile-3d-amber text-white',
  },
  {
    key: 'championship',
    titleEn: 'Topic Classic',
    titleMl: 'ടോപ്പിക് ക്ലാസിക്',
    shortTitleEn: 'Classic 20',
    shortTitleMl: 'ക്ലാസിക് 20',
    subtitleEn: '20 Qs • 25s • Ranked',
    subtitleMl: '20 Qs • 25 സെ. • റാങ്ക്ഡ്',
    questionCount: 20,
    secondsPerQ: 25,
    lives: null,
    speedMultiplier: 1,
    badge: '🏆 20 Qs',
    tileClass: 'tile-3d-emerald text-white',
  },
  {
    key: 'survival',
    titleEn: '3-Life Survival',
    titleMl: '3-ലൈഫ് സർവൈവൽ',
    shortTitleEn: 'Survival ❤️',
    shortTitleMl: 'സർവൈവൽ ❤️',
    subtitleEn: '40 Qs • 20s • 3 Hearts',
    subtitleMl: '40 Qs • 20 സെ. • 3 ലൈഫ്',
    questionCount: 40,
    secondsPerQ: 20,
    lives: 3,
    speedMultiplier: 1.5,
    badge: '❤️ ×3',
    tileClass: 'tile-3d-rose text-white',
  },
  {
    key: 'full_mock',
    titleEn: 'Full Mastery 50',
    titleMl: 'സമ്പൂർണ്ണ 50 Qs',
    shortTitleEn: 'Mastery 50',
    shortTitleMl: 'മാസ്റ്ററി 50',
    subtitleEn: '50 Qs • 30s • Deep Sim',
    subtitleMl: '50 Qs • 30 സെ. • സമഗ്രം',
    questionCount: 50,
    secondsPerQ: 30,
    lives: null,
    speedMultiplier: 1,
    badge: '📜 50 Qs',
    tileClass: 'tile-3d-blue text-white',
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
    labelEn: 'Registration Act & Fees',
    labelMl: 'രജിസ്ട്രേഷൻ & ഫീസ്',
    slugs: [
      'registration-act-principles',
      'registration-books-office-manual',
      'registration-fees-ec-searches',
    ],
  },
  {
    key: 'stamp',
    labelEn: 'Stamp Act & Fair Value',
    labelMl: 'മുദ്രപത്ര നിയമം & ന്യായവില',
    slugs: [
      'kerala-stamp-act-principles',
      'fair-value-undervaluation-impounding',
      'stamp-vendors-estamp-refunds',
    ],
  },
  {
    key: 'deeds_wills',
    labelEn: 'Deeds, Wills & POA',
    labelMl: 'ആധാരങ്ങൾ & വിൽപത്രം',
    slugs: ['deeds-and-stamp-duty-schedule', 'wills-poa-and-adoption'],
  },
  {
    key: 'special_acts',
    labelEn: 'Chitty, Marriage & Scribes',
    labelMl: 'ചിട്ടി, വിവാഹം & ആധാരമെഴുത്ത്',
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
  { minXp: 100000, titleEn: 'Inspector General (IGR)', titleMl: 'രജിസ്ട്രേഷൻ ഐ.ജി', tier: 7 },
];

const ARCADE_OPTION_TILES = [
  { cls: 'tile-3d-rose text-white', shape: '▲' },
  { cls: 'tile-3d-blue text-white', shape: '◆' },
  { cls: 'tile-3d-amber text-white', shape: '●' },
  { cls: 'tile-3d-emerald text-white', shape: '■' },
];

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

/**
 * Compact 3D Segmented Language Switcher (`മ+EN` | `മല` | `EN` on mobile, full labels on desktop)
 */
function LanguageToggle3D({
  lang,
  onChange,
  dark = true,
}: {
  lang: LangMode;
  onChange: (next: LangMode) => void;
  dark?: boolean;
}) {
  const options: Array<{ id: LangMode; short: string; full: string }> = [
    { id: 'both', short: 'മ+EN', full: 'മലയാളം + EN' },
    { id: 'ml', short: 'മല', full: 'മലയാളം' },
    { id: 'en', short: 'EN', full: 'English' },
  ];

  return (
    <div
      className={`inline-flex items-center gap-0.5 rounded-full p-1 text-[11px] sm:text-xs ${
        dark ? 'seg-3d-dark text-white' : 'seg-3d-light text-mudra-900'
      }`}
    >
      {options.map((opt) => {
        const active = lang === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`rounded-full px-2 sm:px-3 py-1 font-black transition ${
              active
                ? 'btn-3d-amber !shadow-[0_2px_0_0_#b46900]'
                : dark
                ? 'text-parchment-200 hover:bg-white/10'
                : 'text-mudra-700 hover:bg-white/60'
            }`}
          >
            <span className="sm:hidden">{opt.short}</span>
            <span className="hidden sm:inline">{opt.full}</span>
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

  const [loadingMeta, setLoadingMeta] = useState(true);
  const [bankSummary, setBankSummary] = useState<{
    totalRawPdfs: number;
    distinctExamPapers: number;
    totalUniqueQuestions: number;
    highYieldRepeatQuestions: number;
  } | null>(null);
  const [topics, setTopics] = useState<TopicMeta[]>([]);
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

  // Tactical 3D Power-ups per match
  const [power5050Left, setPower5050Left] = useState(2);
  const [powerFreezeLeft, setPowerFreezeLeft] = useState(2);
  const [powerDoubleLeft, setPowerDoubleLeft] = useState(1);
  const [eliminatedOptionIds, setEliminatedOptionIds] = useState<string[]>([]);
  const [doubleActiveThisQ, setDoubleActiveThisQ] = useState(false);
  const [timeFrozenThisQ, setTimeFrozenThisQ] = useState(false);

  const qStartTimestampRef = useRef<number>(Date.now());
  const revealCardRef = useRef<HTMLDivElement | null>(null);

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
        // ignore storage error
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
          // ignore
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
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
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
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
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

      setTimeout(() => {
        revealCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 80);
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

  // Countdown Timer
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

  // Keyboard shortcuts on desktop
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
    <div className="mx-auto w-full min-w-0 max-w-7xl px-3 sm:px-6 lg:px-8 py-3.5 sm:py-8 space-y-4 sm:space-y-6">
      {/* ===================================================================== */}
      {/* SCREEN 1: MOBILE-FIRST 3D TOPIC LAUNCHPAD HUB                         */}
      {/* ===================================================================== */}
      {screen === 'hub' && (
        <>
          {/* Compact 3D Mobile Hero + Officer XP Bar */}
          <div className="w-full min-w-0 rounded-[26px] bg-gradient-to-br from-[#07111f] via-[#102341] to-[#1a1333] p-4 sm:p-8 text-white shadow-2xl border border-amber-400/30 space-y-3.5 sm:space-y-5">
            {/* Row 1: Badge + 3D Language Switcher + Sound */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 border border-amber-400/40 px-2.5 sm:px-3.5 py-1 text-[11px] sm:text-xs font-black text-amber-300">
                <Zap className="h-3.5 w-3.5 fill-current text-amber-400 shrink-0" />
                <span className="sm:hidden">13 Topics • 2,526 Qs</span>
                <span className="hidden sm:inline">
                  {bankSummary?.totalUniqueQuestions?.toLocaleString() || '2,526'} MCQs • 13 Topics
                </span>
              </span>

              <div className="flex items-center gap-1.5">
                <LanguageToggle3D lang={lang} onChange={handleChangeLang} dark />
                <button
                  type="button"
                  onClick={() => {
                    const next = !muted;
                    setMuted(next);
                    setQuizSoundMuted(next);
                  }}
                  className="rounded-full bg-white/10 border border-white/15 p-2 text-amber-300 active:scale-90 transition"
                  aria-label="Toggle Sound"
                >
                  {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            {/* Row 2: Title & High-Yield 3D Action */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-center">
              <div className="lg:col-span-7 space-y-2">
                {(lang === 'both' || lang === 'ml') && (
                  <h1 className="font-serif text-xl sm:text-3xl font-bold leading-snug text-white">
                    മുദ്ര വിഷയാധിഷ്ഠിത ടൈംഡ് ക്വിസ്
                  </h1>
                )}
                {(lang === 'both' || lang === 'en') && (
                  <h2
                    className={`font-serif font-bold leading-snug ${
                      lang === 'en'
                        ? 'text-xl sm:text-3xl text-white'
                        : 'text-sm sm:text-xl text-amber-300'
                    }`}
                  >
                    Mudra Topic-Wise Timed Quiz Arena
                  </h2>
                )}

                <p className="text-xs text-parchment-200 leading-relaxed hidden sm:block max-w-2xl">
                  {lang === 'ml'
                    ? '13 നിയമ വിഷയങ്ങളിലായി തരംതിരിച്ച 2,526 ചോദ്യങ്ങൾ മലയാളത്തിലും ഇംഗ്ലീഷിലും 3D പവർ-അപ്പുകളോടെ കളിച്ചു പഠിക്കാം.'
                    : 'Master 2,526 questions classified across 13 legal topics in Malayalam & English with 3D controls, countdown timers, and tactical power-ups.'}
                </p>

                <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <button
                    type="button"
                    disabled={startingGame}
                    onClick={() =>
                      launchArenaGame({
                        trackKey: 'high-yield-repeats',
                        titleEn: 'Most-Repeated High-Yield Questions',
                        titleMl: 'ആവർത്തിച്ച് ചോദിച്ച പ്രധാന ചോദ്യങ്ങൾ',
                        query: { highYield: '1' },
                      })
                    }
                    className="btn-3d-amber rounded-2xl px-4 py-3 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2"
                  >
                    <Flame className="h-4 w-4 fill-current text-orange-800 shrink-0" />
                    <span>
                      {lang === 'ml'
                        ? `ആവർത്തിച്ച പ്രധാന ചോദ്യങ്ങൾ (${bankSummary?.highYieldRepeatQuestions || 280} Qs)`
                        : `Play Most-Repeated Questions (${bankSummary?.highYieldRepeatQuestions || 280} Qs)`}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </button>

                  <Link
                    href="/quiz"
                    className="hidden sm:inline-flex items-center justify-center gap-2 rounded-2xl bg-white/10 border border-white/20 px-4 py-3 text-xs font-bold text-white hover:bg-white/20"
                  >
                    <Users className="h-4 w-4 text-amber-300" />
                    <span>Live Rooms (REGACT / CHITTY)</span>
                  </Link>
                </div>
              </div>

              {/* Compact Mobile / Full Desktop Officer Career XP Card */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl bg-black/30 border border-white/15 p-3 sm:p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-amber-300 to-orange-500 text-[#0b192c] shadow-md">
                        <Crown className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                          Tier {currentRank.current.tier} • {profile.xp.toLocaleString()} XP
                        </div>
                        <div className="font-serif text-sm sm:text-base font-bold text-white truncate">
                          {lang === 'ml'
                            ? currentRank.current.titleMl
                            : currentRank.current.titleEn}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-mono shrink-0">
                      <span className="rounded-xl bg-white/10 px-2.5 py-1 font-black text-emerald-300">
                        ✓ {profile.totalCorrect}
                      </span>
                      <span className="rounded-xl bg-white/10 px-2.5 py-1 font-black text-orange-300">
                        {profile.bestStreak}🔥
                      </span>
                    </div>
                  </div>

                  <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 transition-all duration-500"
                      style={{ width: `${currentRank.progressPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* COMPACT 2x2 3D TIMED GAME MODE SELECTOR (Fits right above the fold on phones!) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-mudra-800">
                {lang === 'ml' ? '1. ടൈംഡ് മോഡ് തിരഞ്ഞെടുക്കുക' : '1. Tap a 3D Timed Mode'}
              </span>
              <span className="text-[11px] font-bold text-mudra-600">
                50:50 • Freeze • 2x Pts
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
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
                    className={`text-left rounded-2xl p-3 sm:p-4 transition ${
                      isSelected
                        ? `${m.tileClass} ring-2 ring-offset-2 ring-[#0b192c]`
                        : 'btn-3d-white text-mudra-950'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span
                        className={`rounded-lg px-2 py-0.5 font-mono text-[10px] font-black ${
                          isSelected
                            ? 'bg-black/25 text-white'
                            : 'bg-[#0b192c] text-amber-300'
                        }`}
                      >
                        {m.badge}
                      </span>
                      {isSelected && <CheckCircle2 className="h-4 w-4 text-white shrink-0" />}
                    </div>
                    <div className="font-serif text-xs sm:text-base font-bold leading-tight truncate">
                      {lang === 'ml' ? m.titleMl : m.titleEn}
                    </div>
                    <div
                      className={`mt-1 text-[10px] sm:text-xs font-bold truncate ${
                        isSelected ? 'text-white/90' : 'text-mudra-600'
                      }`}
                    >
                      {lang === 'ml' ? m.subtitleMl : m.subtitleEn}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 2: HORIZONTAL SWIPEABLE 3D TOPIC CHIPS + SEARCH + 13 3D TOPIC CARDS */}
          <div className="space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <h2 className="font-serif text-base sm:text-2xl font-bold text-mudra-950 px-1">
                {lang === 'ml'
                  ? '2. വിഷയം തിരഞ്ഞെടുക്കുക (13 വിഷയങ്ങൾ)'
                  : '2. Select a Legal Topic (13 Topics)'}
              </h2>

              <div className="relative w-full sm:w-72">
                <Search className="h-4 w-4 text-mudra-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder={
                    lang === 'ml'
                      ? 'വിഷയം തിരയുക (ചിട്ടി, ഭാഗപത്രം, EC)…'
                      : 'Search topic (Chitty, Partition, EC)…'
                  }
                  className="w-full rounded-2xl border border-mudra-300 bg-white pl-9 pr-3.5 py-2.5 text-base sm:text-xs font-semibold text-mudra-950 shadow-inner focus:border-[#0b192c] focus:outline-none"
                />
              </div>
            </div>

            {/* Smooth Horizontal Swipeable 3D Pill Strip (Zero ugly multi-row wrapping on phones!) */}
            <div className="w-full max-w-full overflow-x-auto no-scrollbar pb-1.5">
              <div className="inline-flex items-center gap-2 pr-2">
                {TOPIC_DOMAIN_GROUPS.map((grp) => {
                  const active = selectedDomainGroup === grp.key;
                  return (
                    <button
                      key={grp.key}
                      type="button"
                      onClick={() => {
                        setSelectedDomainGroup(grp.key);
                        playQuizSound('select');
                      }}
                      className={`shrink-0 rounded-full px-4 py-2 text-xs font-black transition ${
                        active ? 'btn-3d-dark' : 'btn-3d-white'
                      }`}
                    >
                      {lang === 'ml' ? grp.labelMl : grp.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {loadingMeta ? (
              <div className="card-3d rounded-3xl p-10 text-center text-sm text-mudra-700">
                <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                Loading 13 Bilingual Topics…
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
                {filteredTopics.map((t, idx) => {
                  const stats = profile.topicBestScores[t.slug];
                  const masteryPct = stats
                    ? Math.min(
                        100,
                        Math.round((stats.masteredCount / Math.max(1, t.questionCount)) * 100)
                      )
                    : 0;
                  const liveRoomCode = TOPIC_LIVE_ROOM_MAP[t.slug];

                  return (
                    <div
                      key={t.slug}
                      className="card-3d rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3.5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-[11px] font-black text-mudra-950">
                            <Layers className="h-3 w-3 text-amber-700" />
                            <span>
                              {lang === 'ml' ? `വിഷയം ${idx + 1}` : `Topic ${idx + 1}`}
                            </span>
                          </span>
                          <span className="rounded-full bg-[#0b192c] px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-300">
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

                        <p className="text-xs text-mudra-600 mt-2 leading-relaxed line-clamp-2">
                          {lang === 'en' ? t.descEn : t.descMl}
                        </p>
                      </div>

                      <div className="space-y-2.5 pt-2.5 border-t border-mudra-100">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-mudra-700">
                            <span>
                              {lang === 'ml' ? 'പുരോഗതി' : 'Mastery'}: <strong>{masteryPct}%</strong>
                            </span>
                            {stats?.bestScore ? (
                              <span className="font-mono font-bold text-emerald-700">
                                ★ {stats.bestScore.toLocaleString()} ({stats.bestAccuracy}%)
                              </span>
                            ) : (
                              <span className="text-mudra-500">
                                {modeConfig.secondsPerQ}s / Q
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

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={startingGame}
                            onClick={() =>
                              launchArenaGame({
                                trackKey: t.slug,
                                titleEn: t.shortEn || t.titleEn,
                                titleMl: t.shortMl || t.titleMl,
                                query: { topic: t.slug },
                              })
                            }
                            className="btn-3d-amber flex-1 rounded-2xl px-4 py-3 text-xs font-black inline-flex items-center justify-center gap-1.5"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" />
                            <span>
                              {lang === 'ml'
                                ? `കളിക്കാം (${Math.min(modeConfig.questionCount, t.questionCount)} Qs)`
                                : `Play ${modeConfig.shortTitleEn} (${Math.min(modeConfig.questionCount, t.questionCount)})`}
                            </span>
                          </button>

                          {liveRoomCode && (
                            <Link
                              href={`/quiz?code=${liveRoomCode}`}
                              className="btn-3d-white shrink-0 rounded-2xl px-3 py-3 text-[11px] font-black inline-flex items-center gap-1"
                              title={`Multiplayer Live Room: ${liveRoomCode}`}
                            >
                              <Users className="h-3.5 w-3.5 text-mudra-800" />
                              <span className="font-mono">{liveRoomCode}</span>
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
      {/* SCREEN 2: THUMB-OPTIMIZED 3D MOBILE GAMEPLAY ARENA                    */}
      {/* ===================================================================== */}
      {screen === 'playing' && currentQ && (
        <div className="mx-auto max-w-3xl space-y-3 sm:space-y-4">
          {/* Compact 2-Row 3D HUD (Never pushes options off-screen on phones!) */}
          <div className="rounded-[24px] bg-gradient-to-r from-[#07111f] via-[#0f223d] to-[#07111f] p-3.5 sm:p-5 text-white shadow-xl border border-amber-400/30 space-y-2.5">
            {/* HUD Row 1: Back + Q Counter + Hearts/Streak/Score + Language Switch */}
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setScreen('hub')}
                  className="btn-3d-white !py-1.5 !px-2.5 rounded-xl text-xs font-black inline-flex items-center gap-1 shrink-0"
                  aria-label="Back to Topics"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{lang === 'ml' ? 'വിഷയങ്ങൾ' : 'Topics'}</span>
                </button>

                <span className="rounded-xl bg-white/10 border border-white/15 px-2.5 py-1 font-mono text-xs font-black text-parchment-100 shrink-0">
                  {qIndex + 1}/{questions.length}
                </span>

                {livesLeft !== null && (
                  <div className="inline-flex items-center gap-0.5 rounded-xl bg-rose-500/20 border border-rose-400/40 px-2 py-1 shrink-0">
                    {[0, 1, 2].map((i) => (
                      <Heart
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < livesLeft ? 'text-rose-400 fill-rose-400' : 'text-white/20'
                        }`}
                      />
                    ))}
                  </div>
                )}

                {streak >= 2 && (
                  <span className="inline-flex items-center gap-0.5 rounded-xl bg-orange-500/25 border border-orange-400/60 px-2 py-1 text-[11px] font-black text-orange-300 shrink-0">
                    <Flame className="h-3.5 w-3.5 text-orange-400 fill-current" />
                    {streak}x
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="rounded-xl bg-amber-400 px-2.5 py-1 font-mono text-xs sm:text-sm font-black text-[#0b192c] shadow">
                  {score.toLocaleString()}
                </span>
                <LanguageToggle3D lang={lang} onChange={handleChangeLang} dark />
              </div>
            </div>

            {/* HUD Row 2: Topic Pill + Live Countdown Bar & Clock */}
            <div className="flex items-center gap-2.5">
              <div className="flex-1 space-y-1 min-w-0">
                <div className="flex items-center justify-between text-[11px] text-amber-200 font-bold truncate">
                  <span className="truncate">
                    {lang === 'ml' ? currentQ.sectionMl : currentQ.sectionEn}
                  </span>
                  {currentQ.appearancesCount >= 2 && (
                    <span className="text-orange-300 font-black shrink-0 ml-2">
                      🔥 {currentQ.appearancesCount}x Exam Repeat
                    </span>
                  )}
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden p-0.5">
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

              <span
                className={`inline-flex items-center gap-1 rounded-2xl px-3 py-1.5 font-mono text-xs sm:text-sm font-black shrink-0 shadow ${
                  timeFrozenThisQ
                    ? 'bg-cyan-400 text-slate-950'
                    : remainingSec <= 5 && !revealedChoice
                    ? 'bg-red-500 text-white animate-bounce'
                    : 'bg-white/15 text-amber-300 border border-white/15'
                }`}
              >
                {timeFrozenThisQ ? (
                  <Snowflake className="h-3.5 w-3.5" />
                ) : (
                  <Clock className="h-3.5 w-3.5" />
                )}
                <span>{remainingSec}s</span>
              </span>
            </div>
          </div>

          {/* Question Card + 4 Raised 3D Arcade Push-Buttons */}
          <div className="card-3d rounded-[28px] p-4 sm:p-7 space-y-4 sm:space-y-5">
            {/* Bilingual Question Prompt */}
            <div className="space-y-2">
              {(lang === 'both' || lang === 'ml') && (
                <h2 className="font-serif text-base sm:text-2xl font-bold text-mudra-950 leading-relaxed">
                  {currentQ.promptMl || currentQ.promptEn}
                </h2>
              )}

              {(lang === 'both' || lang === 'en') && (
                <p
                  className={`${
                    lang === 'en'
                      ? 'font-serif text-base sm:text-2xl font-bold text-mudra-950'
                      : 'text-xs sm:text-base font-semibold text-mudra-700 pt-1.5 border-t border-mudra-100'
                  } leading-snug`}
                >
                  {currentQ.promptEn}
                </p>
              )}
            </div>

            {/* 4 Physical 3D Option Push-Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQ.options.map((opt, idx) => {
                const tile = ARCADE_OPTION_TILES[idx % ARCADE_OPTION_TILES.length];
                const isEliminated = eliminatedOptionIds.includes(opt.optionId);
                const isPicked = revealedChoice?.selectedOptionId === opt.optionId;
                const isRight = opt.optionId === currentQ.correctOptionId;
                const sameText = (opt.textMl || '').trim() === (opt.textEn || '').trim();

                let cls = tile.cls;
                if (isEliminated && !revealedChoice) {
                  cls =
                    'border border-gray-200 bg-gray-100 text-gray-400 opacity-35 pointer-events-none';
                } else if (revealedChoice) {
                  if (isRight) {
                    cls = 'tile-3d-correct text-white scale-[1.01]';
                  } else if (isPicked && !isRight) {
                    cls = 'tile-3d-wrong text-white';
                  } else {
                    cls = 'border border-gray-200 bg-gray-100 text-gray-400 opacity-55';
                  }
                }

                return (
                  <button
                    key={opt.optionId}
                    type="button"
                    disabled={Boolean(revealedChoice) || isEliminated}
                    onClick={() => handleSelectAnswer(opt.optionId)}
                    className={`w-full text-left rounded-2xl p-3.5 sm:p-4 flex items-start gap-3 ${cls}`}
                  >
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-black/25 border border-white/20 font-mono text-xs font-black">
                      {opt.optionId}
                    </span>

                    <div className="flex-1 min-w-0 space-y-0.5 pt-0.5">
                      {isEliminated && !revealedChoice ? (
                        <div className="text-xs font-bold">— 50:50 Eliminated —</div>
                      ) : (
                        <>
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
                        </>
                      )}
                    </div>

                    {revealedChoice && isRight && (
                      <CheckCircle2 className="h-5 w-5 text-white shrink-0 mt-1" />
                    )}
                    {revealedChoice && isPicked && !isRight && (
                      <XCircle className="h-5 w-5 text-white shrink-0 mt-1" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Thumb-Zone 3D Tactical Power-Ups Dock (Visible before answering) */}
            {!revealedChoice && (
              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  disabled={power5050Left <= 0 || eliminatedOptionIds.length > 0}
                  onClick={activate5050}
                  className="btn-3d-white rounded-2xl py-2.5 px-2 text-xs font-black inline-flex items-center justify-center gap-1.5 disabled:opacity-40"
                >
                  <Scissors className="h-3.5 w-3.5 text-purple-600 shrink-0" />
                  <span>50:50 ({power5050Left})</span>
                </button>

                <button
                  type="button"
                  disabled={powerFreezeLeft <= 0 || timeFrozenThisQ}
                  onClick={activateTimeFreeze}
                  className="btn-3d-white rounded-2xl py-2.5 px-2 text-xs font-black inline-flex items-center justify-center gap-1.5 disabled:opacity-40"
                >
                  <Snowflake className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                  <span>+15s ({powerFreezeLeft})</span>
                </button>

                <button
                  type="button"
                  disabled={powerDoubleLeft <= 0 || doubleActiveThisQ}
                  onClick={activateDoublePoints}
                  className={`rounded-2xl py-2.5 px-2 text-xs font-black inline-flex items-center justify-center gap-1.5 disabled:opacity-40 ${
                    doubleActiveThisQ ? 'btn-3d-amber' : 'btn-3d-white'
                  }`}
                >
                  <Zap className="h-3.5 w-3.5 text-amber-600 fill-current shrink-0" />
                  <span>{doubleActiveThisQ ? '2x ON!' : `2x (${powerDoubleLeft})`}</span>
                </button>
              </div>
            )}

            {/* Instant 3D Reveal Panel + Full-Width Thumb Next Button */}
            {revealedChoice && (
              <div
                ref={revealCardRef}
                className={`rounded-2xl border-2 p-4 space-y-3 animate-in fade-in duration-150 ${
                  revealedChoice.isCorrect
                    ? 'border-emerald-400 bg-emerald-50/95'
                    : 'border-red-300 bg-red-50/95'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    {revealedChoice.isCorrect ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-serif text-base sm:text-lg font-black text-emerald-950">
                          ✓ {lang === 'ml' ? 'ശരിയുത്തരം!' : 'Spot On!'} +
                          {revealedChoice.pointsEarned.toLocaleString()} pts
                        </span>
                        <span className="rounded-lg bg-emerald-200/80 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-950">
                          +{revealedChoice.speedPts} speed
                          {revealedChoice.streakPts > 0 ? ` +${revealedChoice.streakPts} streak` : ''}
                          {revealedChoice.doubled ? ' ×2!' : ''}
                        </span>
                      </div>
                    ) : (
                      <div className="font-serif text-base font-black text-red-900">
                        {revealedChoice.selectedOptionId === 'TIMEOUT'
                          ? lang === 'ml'
                            ? `⏰ സമയം കഴിഞ്ഞു! ഉത്തരം: ഓപ്ഷൻ ${currentQ.correctOptionId}`
                            : `⏰ Time's Up! Answer: Option ${currentQ.correctOptionId}`
                          : lang === 'ml'
                          ? `✗ തെറ്റായ ഉത്തരം! ശരി: ഓപ്ഷൻ ${currentQ.correctOptionId}`
                          : `✗ Missed! Correct Answer: Option ${currentQ.correctOptionId}`}
                      </div>
                    )}
                  </div>

                  {/* Full-width on mobile for effortless 1-thumb tap! */}
                  <button
                    type="button"
                    onClick={handleAdvanceNext}
                    className="btn-3d-dark w-full sm:w-auto rounded-2xl px-6 py-3.5 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2"
                  >
                    <span>
                      {(livesLeft !== null && livesLeft <= 0) || qIndex + 1 >= questions.length
                        ? lang === 'ml'
                          ? 'ഫലം കാണുക'
                          : 'View Trophy Summary'
                        : lang === 'ml'
                        ? 'അടുത്ത ചോദ്യം'
                        : 'Next Question'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-1 text-xs text-mudra-900 leading-relaxed">
                  {(lang === 'both' || lang === 'ml') && (
                    <p>
                      <strong>വിശദീകരണം:</strong> {currentQ.explanationMl}
                    </p>
                  )}
                  {(lang === 'both' || lang === 'en') && (
                    <p className={lang === 'both' ? 'text-mudra-700' : ''}>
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
      {/* SCREEN 3: 3D TROPHY PODIUM & FULL TOPIC REVIEW                        */}
      {/* ===================================================================== */}
      {screen === 'summary' && (
        <div className="mx-auto max-w-3xl space-y-5">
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
                <div className="rounded-[28px] bg-gradient-to-br from-[#07111f] via-[#122849] to-[#1d1438] p-5 sm:p-9 text-center text-white shadow-2xl border border-amber-400/40 space-y-5">
                  <div className="flex justify-end">
                    <LanguageToggle3D lang={lang} onChange={handleChangeLang} dark />
                  </div>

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
                    <h2 className="mt-1 font-serif text-2xl sm:text-4xl font-bold">
                      {accuracy >= 85
                        ? lang === 'ml'
                          ? 'മികച്ച വിജയം! (Champion!)'
                          : 'Distinction Champion!'
                        : accuracy >= 60
                        ? lang === 'ml'
                          ? 'നല്ല മുന്നേറ്റം!'
                          : 'Strong Topic Pass!'
                        : lang === 'ml'
                        ? 'ക്വിസ് പൂർത്തിയായി!'
                        : 'Topic Run Complete!'}
                    </h2>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
                      <div className="font-mono text-lg sm:text-xl font-black text-amber-300">
                        {score.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-parchment-300 uppercase">
                        {lang === 'ml' ? 'പോയിന്റ്' : 'Score'}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
                      <div className="font-mono text-lg sm:text-xl font-black text-emerald-300">
                        {correctCount}/{totalAnswered} ({accuracy}%)
                      </div>
                      <div className="text-[10px] text-parchment-300 uppercase">
                        {lang === 'ml' ? 'കൃത്യത' : 'Accuracy'}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
                      <div className="font-mono text-lg sm:text-xl font-black text-orange-300">
                        {maxRunStreak}🔥
                      </div>
                      <div className="text-[10px] text-parchment-300 uppercase">
                        {lang === 'ml' ? 'സ്ട്രീക്ക്' : 'Streak'}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
                      <div className="font-mono text-lg sm:text-xl font-black text-cyan-300">
                        {avgTime}s
                      </div>
                      <div className="text-[10px] text-parchment-300 uppercase">
                        {lang === 'ml' ? 'വേഗത' : 'Avg Time'}
                      </div>
                    </div>
                  </div>

                  <div className="pt-1 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-2.5">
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
                      className="btn-3d-amber rounded-2xl px-5 py-3.5 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>
                        {lang === 'ml' ? 'പുതിയ ചോദ്യങ്ങൾ കളിക്കുക' : 'Play Fresh Shuffled Round'}
                      </span>
                    </button>

                    {missedQuestions.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          launchArenaGame({
                            trackKey: activeTrackKey,
                            titleEn: `${activeArenaTitleEn} (Retry)`,
                            titleMl: `${activeArenaTitleMl} (തെറ്റിയവ)`,
                            query: {},
                            customQuestions: missedQuestions,
                          })
                        }
                        className="tile-3d-rose text-white rounded-2xl px-5 py-3.5 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2"
                      >
                        <Target className="h-4 w-4" />
                        <span>
                          {lang === 'ml'
                            ? `തെറ്റിയ ${missedQuestions.length} ചോദ്യങ്ങൾ വീണ്ടും കളിക്കുക`
                            : `Retry ${missedQuestions.length} Missed Questions`}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setScreen('hub')}
                      className="btn-3d-white rounded-2xl px-5 py-3.5 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2"
                    >
                      <Layers className="h-4 w-4" />
                      <span>{lang === 'ml' ? 'മറ്റൊരു വിഷയം' : 'All 13 Topics'}</span>
                    </button>
                  </div>
                </div>

                {/* Bilingual Question Review */}
                <div className="card-3d rounded-3xl p-4 sm:p-6 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-base sm:text-xl font-bold text-mudra-950">
                      {lang === 'ml'
                        ? `ഉത്തര അവലോകനം (${history.length})`
                        : `Answer Review (${history.length} Questions)`}
                    </h3>
                    <Award className="h-5 w-5 text-amber-600" />
                  </div>

                  <div className="space-y-3">
                    {history.map((item, idx) => {
                      const rightOpt = item.question.options.find(
                        (o) => o.optionId === item.question.correctOptionId
                      );
                      return (
                        <div
                          key={`${item.question.questionId}-${idx}`}
                          className={`rounded-2xl border p-3.5 text-xs space-y-1.5 ${
                            item.isCorrect
                              ? 'border-emerald-300 bg-emerald-50/50'
                              : 'border-red-200 bg-red-50/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 font-bold">
                            <span className="text-mudra-800 truncate">
                              Q{idx + 1} •{' '}
                              {lang === 'ml' ? item.question.sectionMl : item.question.sectionEn}
                            </span>
                            <span
                              className={`shrink-0 ${
                                item.isCorrect ? 'text-emerald-800' : 'text-red-800'
                              }`}
                            >
                              {item.isCorrect ? `✓ +${item.pointsEarned}` : `✗ (${item.selectedOptionId})`}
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
                            ✓ {item.question.correctOptionId}:{' '}
                            {lang === 'ml'
                              ? rightOpt?.textMl
                              : lang === 'en'
                              ? rightOpt?.textEn
                              : `${rightOpt?.textMl} (${rightOpt?.textEn})`}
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
