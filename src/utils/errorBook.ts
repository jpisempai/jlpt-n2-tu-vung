import { ErrorBookEntry, ErrorBookMap, ErrorBookState } from '../types';

export const ERROR_BOOK_STORAGE_KEY = 'jlpt-n2-errorbook-v1';
export const ERROR_REQUIRED_STREAK = 3;
export const ERROR_COOLDOWN_MS = 4 * 60 * 60 * 1000; // 4 hours between counted reviews

export function loadErrorBook(): ErrorBookState {
  try {
    const raw = localStorage.getItem(ERROR_BOOK_STORAGE_KEY);
    if (!raw) return { entries: {}, graduatedCount: 0 };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { entries: {}, graduatedCount: 0 };
    }
    const cleanEntries: ErrorBookMap = {};
    if (parsed.entries && typeof parsed.entries === 'object' && !Array.isArray(parsed.entries)) {
      for (const [k, v] of Object.entries(parsed.entries as Record<string, unknown>)) {
        if (v && typeof v === 'object' && !Array.isArray(v)) {
          const e = v as Record<string, unknown>;
          if (typeof e.wrongCount === 'number' && typeof e.consecutiveCorrect === 'number') {
            cleanEntries[k] = {
              wordId: typeof e.wordId === 'string' ? e.wordId : k,
              wrongCount: Math.max(1, Math.round(e.wrongCount)),
              consecutiveCorrect: Math.max(0, Math.round(e.consecutiveCorrect)),
              lastWrongAt: typeof e.lastWrongAt === 'number' ? e.lastWrongAt : Date.now(),
              lastCountedCorrectAt:
                typeof e.lastCountedCorrectAt === 'number' ? e.lastCountedCorrectAt : 0,
              sources: Array.isArray(e.sources)
                ? e.sources.filter((s): s is string => typeof s === 'string').slice(0, 4)
                : [],
            };
          }
        }
      }
    }
    return {
      entries: cleanEntries,
      graduatedCount:
        typeof parsed.graduatedCount === 'number' && parsed.graduatedCount >= 0
          ? Math.round(parsed.graduatedCount)
          : 0,
    };
  } catch {
    return { entries: {}, graduatedCount: 0 };
  }
}

export function saveErrorBook(state: ErrorBookState): void {
  try {
    localStorage.setItem(ERROR_BOOK_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordErrorBookAttempt(
  state: ErrorBookState,
  wordId: string,
  isCorrect: boolean,
  source: string,
  now = Date.now()
): {
  nextState: ErrorBookState;
  added: boolean;
  graduated: boolean;
  countedCorrect: boolean;
} {
  const existing = state.entries[wordId];

  if (!isCorrect) {
    const sources = existing
      ? Array.from(new Set([source, ...existing.sources])).slice(0, 4)
      : [source];
    const updated: ErrorBookEntry = {
      wordId,
      wrongCount: existing ? existing.wrongCount + 1 : 1,
      consecutiveCorrect: 0,
      lastWrongAt: now,
      lastCountedCorrectAt: 0,
      sources,
    };
    return {
      nextState: {
        ...state,
        entries: {
          ...state.entries,
          [wordId]: updated,
        },
      },
      added: !existing,
      graduated: false,
      countedCorrect: false,
    };
  }

  // Correct answer: only matters if the word is currently in the error notebook
  if (!existing) {
    return {
      nextState: state,
      added: false,
      graduated: false,
      countedCorrect: false,
    };
  }

  // 1st correct counts immediately; subsequent corrects must be >= 4h after previous counted correct
  const canCount =
    existing.consecutiveCorrect === 0 ||
    existing.lastCountedCorrectAt === 0 ||
    now - existing.lastCountedCorrectAt >= ERROR_COOLDOWN_MS;

  if (!canCount) {
    return {
      nextState: state,
      added: false,
      graduated: false,
      countedCorrect: false,
    };
  }

  const nextStreak = existing.consecutiveCorrect + 1;
  if (nextStreak >= ERROR_REQUIRED_STREAK) {
    const nextEntries = { ...state.entries };
    delete nextEntries[wordId];
    return {
      nextState: {
        entries: nextEntries,
        graduatedCount: state.graduatedCount + 1,
      },
      added: false,
      graduated: true,
      countedCorrect: true,
    };
  }

  return {
    nextState: {
      ...state,
      entries: {
        ...state.entries,
        [wordId]: {
          ...existing,
          consecutiveCorrect: nextStreak,
          lastCountedCorrectAt: now,
        },
      },
    },
    added: false,
    graduated: false,
    countedCorrect: true,
  };
}

export function getCooldownRemainingMs(entry: ErrorBookEntry, now = Date.now()): number {
  if (entry.consecutiveCorrect === 0 || entry.lastCountedCorrectAt === 0) return 0;
  return Math.max(0, ERROR_COOLDOWN_MS - (now - entry.lastCountedCorrectAt));
}

export function formatCooldownLabel(ms: number): string {
  if (ms <= 0) return 'Sẵn sàng tính lần đúng tiếp';
  const totalMin = Math.ceil(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h > 0 && m > 0) return `Chờ ${h}g ${m}p để tính lần tiếp`;
  if (h > 0) return `Chờ ${h} giờ để tính lần tiếp`;
  return `Chờ ${m} phút để tính lần tiếp`;
}
