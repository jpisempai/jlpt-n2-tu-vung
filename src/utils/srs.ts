import { DailyStats, SrsEntry, SrsMap, SrsRating } from '../types';

export const SRS_STORAGE_KEY = 'jlpt-n2-srs-v1';
export const DAILY_STORAGE_KEY = 'jlpt-n2-daily-v1';
export const DAY_MS = 24 * 60 * 60 * 1000;

export function getLocalDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(now = new Date()): string {
  const prev = new Date(now.getTime() - DAY_MS);
  return getLocalDateKey(prev);
}

export function loadSrsMap(): SrsMap {
  try {
    const raw = localStorage.getItem(SRS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as SrsMap;
  } catch {
    return {};
  }
}

export function saveSrsMap(map: SrsMap): void {
  try {
    localStorage.setItem(SRS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDailyStats(): DailyStats {
  const today = getLocalDateKey();
  const yesterday = getYesterdayKey();
  try {
    const raw = localStorage.getItem(DAILY_STORAGE_KEY);
    if (!raw) return { date: today, reviewed: 0, streak: 0, goal: 20 };
    const parsed = JSON.parse(raw) as Partial<DailyStats>;
    const goal =
      typeof parsed.goal === 'number' && parsed.goal >= 5 && parsed.goal <= 200
        ? parsed.goal
        : 20;
    const savedStreak = typeof parsed.streak === 'number' ? Math.max(0, parsed.streak) : 0;
    if (parsed.date === today) {
      return {
        date: today,
        reviewed: typeof parsed.reviewed === 'number' ? Math.max(0, parsed.reviewed) : 0,
        streak: savedStreak,
        goal,
      };
    }
    // Keep streak alive only if yesterday had activity
    const keepStreak =
      parsed.date === yesterday && typeof parsed.reviewed === 'number' && parsed.reviewed > 0;
    return {
      date: today,
      reviewed: 0,
      streak: keepStreak ? savedStreak : 0,
      goal,
    };
  } catch {
    return { date: today, reviewed: 0, streak: 0, goal: 20 };
  }
}

export function saveDailyStats(stats: DailyStats): void {
  try {
    localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota errors
  }
}

export function incrementDailyReview(stats: DailyStats, count = 1): DailyStats {
  const today = getLocalDateKey();
  const yesterday = getYesterdayKey();
  const sameDay = stats.date === today;
  const baseReviewed = sameDay ? stats.reviewed : 0;
  const nextReviewed = baseReviewed + Math.max(1, count);

  let nextStreak = stats.streak;
  if (baseReviewed === 0) {
    if (stats.date === yesterday && stats.streak > 0) {
      nextStreak = stats.streak + 1;
    } else if (!sameDay || stats.streak === 0) {
      nextStreak = 1;
    }
  }

  return {
    ...stats,
    date: today,
    reviewed: nextReviewed,
    streak: nextStreak,
  };
}

export function computeNextSrs(
  prev: SrsEntry | undefined,
  rating: SrsRating,
  now = Date.now()
): SrsEntry {
  const ease = prev ? prev.ease : 2.5;
  const reps = prev ? prev.reps : 0;
  const interval = prev ? prev.interval : 0;

  if (rating === 'again') {
    return {
      interval: 0,
      ease: Math.max(1.3, Number((ease - 0.2).toFixed(2))),
      reps: 0,
      // Due again in 10 minutes
      due: now + 10 * 60 * 1000,
    };
  }

  if (rating === 'hard') {
    const nextInterval = reps === 0 ? 1 : Math.max(1, Math.round(interval * 1.2));
    return {
      interval: nextInterval,
      ease: Math.max(1.3, Number((ease - 0.12).toFixed(2))),
      reps: reps + 1,
      due: now + nextInterval * DAY_MS,
    };
  }

  if (rating === 'easy') {
    const nextInterval =
      reps === 0 ? 4 : Math.max(4, Math.round(Math.max(1, interval) * ease * 1.3));
    return {
      interval: nextInterval,
      ease: Number(Math.min(3.0, ease + 0.15).toFixed(2)),
      reps: reps + 1,
      due: now + nextInterval * DAY_MS,
    };
  }

  // 'good'
  const nextInterval =
    reps === 0 ? 1 : reps === 1 ? 3 : Math.max(4, Math.round(interval * ease));
  return {
    interval: nextInterval,
    ease: Number(ease.toFixed(2)),
    reps: reps + 1,
    due: now + nextInterval * DAY_MS,
  };
}

export function isWordDue(entry: SrsEntry | undefined, now = Date.now()): boolean {
  if (!entry) return false;
  return entry.due <= now;
}

export function formatIntervalLabel(entry: SrsEntry | undefined, rating: SrsRating): string {
  const next = computeNextSrs(entry, rating, 0);
  if (next.interval === 0) return '10 phút';
  if (next.interval === 1) return '1 ngày';
  return `${next.interval} ngày`;
}

export function applyQuizSrs(
  prev: SrsEntry | undefined,
  isCorrect: boolean,
  now = Date.now()
): SrsEntry {
  if (!isCorrect) {
    return computeNextSrs(prev, 'again', now);
  }
  // If already scheduled in the future and recently practiced, avoid over-inflating interval
  if (prev && prev.due > now && prev.reps >= 1) {
    return prev;
  }
  return computeNextSrs(prev, 'good', now);
}
