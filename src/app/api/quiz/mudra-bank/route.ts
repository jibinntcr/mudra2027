import { NextRequest, NextResponse } from 'next/server';
import mudraPdfBank from '@/features/quiz/mudra-pdf-quiz-bank.json';

interface BankOption {
  optionId: string;
  textEn: string;
  textMl: string;
}

interface BankQuestion {
  questionId: string;
  order: number;
  type: string;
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

interface BankData {
  generatedFrom: string;
  totalRawPdfs: number;
  distinctExamPapers: number;
  totalUniqueQuestions: number;
  highYieldRepeatQuestions: number;
  papers: Array<{
    code: string;
    nameEn: string;
    nameMl: string;
    shortEn: string;
    questionCount: number;
  }>;
  topics: Array<{
    slug: string;
    titleEn: string;
    titleMl: string;
    icon: string;
    color: string;
    descEn: string;
    descMl: string;
    questionCount: number;
  }>;
  questions: BankQuestion[];
}

const BANK = mudraPdfBank as unknown as BankData;

const CACHED_EXAM_SESSIONS = (() => {
  const sessionMap = new Map<
    string,
    { key: string; paperCode: string; paperNameEn: string; examDate: string; count: number }
  >();
  for (const q of BANK.questions) {
    const k = `${q.paperCode}:${q.examDate}`;
    const existing = sessionMap.get(k);
    if (existing) {
      existing.count++;
    } else {
      sessionMap.set(k, {
        key: k,
        paperCode: q.paperCode,
        paperNameEn: q.paperNameEn,
        examDate: q.examDate,
        count: 1,
      });
    }
  }
  return Array.from(sessionMap.values()).sort((a, b) =>
    a.paperCode === b.paperCode
      ? b.examDate.localeCompare(a.examDate)
      : a.paperCode.localeCompare(b.paperCode)
  );
})();

const CACHED_META_PAYLOAD = {
  summary: {
    generatedFrom: BANK.generatedFrom,
    totalRawPdfs: BANK.totalRawPdfs,
    distinctExamPapers: BANK.distinctExamPapers,
    totalUniqueQuestions: BANK.totalUniqueQuestions,
    highYieldRepeatQuestions: BANK.highYieldRepeatQuestions,
  },
  topics: BANK.topics,
  papers: BANK.papers,
  examSessions: CACHED_EXAM_SESSIONS,
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * GET /api/quiz/mudra-bank
 * - Without `play=1`: Returns bank summary, all 13 topics, 5 official PSC papers, and 29 distinct exam sessions.
 * - With `play=1`: Filters questions by `topic`, `paper`, `examSession` (`<code>:<date>`), `highYield=1`, or `search`,
 *   shuffles (or orders deterministically), and returns `count` timed gamified questions!
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const isPlay = searchParams.get('play') === '1';

  if (!isPlay) {
    return NextResponse.json(CACHED_META_PAYLOAD, {
      status: 200,
      headers: { 'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400' },
    });
  }

  const topic = (searchParams.get('topic') || '').trim();
  const paper = (searchParams.get('paper') || '').trim();
  const examSession = (searchParams.get('examSession') || '').trim();
  const highYield = searchParams.get('highYield') === '1';
  const search = (searchParams.get('search') || '').trim().toLowerCase();
  const requestedCount = parseInt(searchParams.get('count') || '20', 10);
  const shuffle = searchParams.get('shuffle') !== '0';
  const seedParam = searchParams.get('seed');

  let pool = BANK.questions;

  if (topic && topic !== 'all') {
    pool = pool.filter((q) => q.topicSlug === topic);
  }
  if (paper && paper !== 'all') {
    pool = pool.filter((q) => q.paperCode === paper);
  }
  if (examSession) {
    const [pCode, eDate] = examSession.split(':');
    if (pCode && eDate) {
      pool = pool.filter((q) => q.paperCode === pCode && q.examDate === eDate);
    }
  }
  if (highYield) {
    pool = pool.filter((q) => q.appearancesCount >= 2);
  }
  if (search) {
    pool = pool.filter(
      (q) =>
        q.promptEn.toLowerCase().includes(search) ||
        (q.promptMl || '').toLowerCase().includes(search) ||
        q.sectionEn.toLowerCase().includes(search) ||
        (q.sectionMl || '').toLowerCase().includes(search) ||
        q.options.some(
          (o) =>
            o.textEn.toLowerCase().includes(search) ||
            (o.textMl || '').toLowerCase().includes(search)
        )
    );
  }

  const ordered = [...pool];
  if (shuffle && ordered.length > 1) {
    const seed = seedParam ? parseInt(seedParam, 10) || Date.now() : Date.now();
    const rand = mulberry32(seed);
    for (let i = ordered.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = ordered[i];
      ordered[i] = ordered[j];
      ordered[j] = tmp;
    }
  } else {
    // Prioritize high-yield repeat questions first when unshuffled
    ordered.sort((a, b) => b.appearancesCount - a.appearancesCount || a.order - b.order);
  }

  const safeLimit =
    requestedCount <= 0 ? Math.min(ordered.length, 200) : Math.min(ordered.length, Math.max(1, requestedCount));
  const selected = ordered.slice(0, safeLimit);

  return NextResponse.json(
    {
      totalMatching: pool.length,
      returnedCount: selected.length,
      questions: selected,
    },
    {
      status: 200,
      headers: { 'Cache-Control': 'private, no-store' },
    }
  );
}
