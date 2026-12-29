import { BackupPayload, DailyStats, ErrorBookMap, ErrorBookState, SrsMap } from '../types';
import { getLocalDateKey } from './srs';

const SPEED_RUN_BEST_KEY = 'jlpt-n2-speedrun-best-v1';

export function downloadProgressBackup(data: {
  hardIds: string[];
  masteredIds: string[];
  srsMap: SrsMap;
  dailyStats: DailyStats;
  errorBook: ErrorBookState;
}): void {
  let speedRunBest = 0;
  try {
    speedRunBest = Number(localStorage.getItem(SPEED_RUN_BEST_KEY)) || 0;
  } catch {
    speedRunBest = 0;
  }

  const payload: BackupPayload = {
    version: 2,
    exportedAt: new Date().toISOString(),
    hardIds: Array.from(new Set(data.hardIds)),
    masteredIds: Array.from(new Set(data.masteredIds)),
    srsMap: data.srsMap,
    dailyStats: data.dailyStats,
    errorBook: data.errorBook,
    speedRunBest,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `jlpt-n2-tien-do-${getLocalDateKey()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseProgressBackup(rawText: string): {
  ok: true;
  data: {
    hardIds: string[];
    masteredIds: string[];
    srsMap?: SrsMap;
    dailyStats?: DailyStats;
    errorBook?: ErrorBookState;
    speedRunBest?: number;
  };
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'File JSON không đúng cấu trúc sao lưu.' };
    }
    const hardIds = Array.isArray(parsed.hardIds)
      ? parsed.hardIds.filter((x: unknown): x is string => typeof x === 'string')
      : null;
    const masteredIds = Array.isArray(parsed.masteredIds)
      ? parsed.masteredIds.filter((x: unknown): x is string => typeof x === 'string')
      : null;

    if (!hardIds || !masteredIds) {
      return { ok: false, error: 'Thiếu dữ liệu Từ khó hoặc Đã thuộc trong file.' };
    }

    let srsMap: SrsMap | undefined;
    if (parsed.srsMap && typeof parsed.srsMap === 'object' && !Array.isArray(parsed.srsMap)) {
      const cleaned: SrsMap = {};
      for (const [k, v] of Object.entries(parsed.srsMap as Record<string, unknown>)) {
        if (v && typeof v === 'object' && !Array.isArray(v)) {
          const e = v as Record<string, unknown>;
          if (
            typeof e.interval === 'number' &&
            typeof e.ease === 'number' &&
            typeof e.reps === 'number' &&
            typeof e.due === 'number'
          ) {
            cleaned[k] = {
              interval: e.interval,
              ease: e.ease,
              reps: e.reps,
              due: e.due,
            };
          }
        }
      }
      srsMap = cleaned;
    }

    let dailyStats: DailyStats | undefined;
    if (
      parsed.dailyStats &&
      typeof parsed.dailyStats === 'object' &&
      typeof parsed.dailyStats.date === 'string' &&
      typeof parsed.dailyStats.reviewed === 'number' &&
      typeof parsed.dailyStats.streak === 'number' &&
      typeof parsed.dailyStats.goal === 'number'
    ) {
      dailyStats = {
        date: parsed.dailyStats.date,
        reviewed: Math.max(0, Math.round(parsed.dailyStats.reviewed)),
        streak: Math.max(0, Math.round(parsed.dailyStats.streak)),
        goal: Math.min(200, Math.max(5, Math.round(parsed.dailyStats.goal))),
      };
    }

    let errorBook: ErrorBookState | undefined;
    if (parsed.errorBook && typeof parsed.errorBook === 'object' && !Array.isArray(parsed.errorBook)) {
      const cleanEntries: ErrorBookMap = {};
      const rawEntries = parsed.errorBook.entries;
      if (rawEntries && typeof rawEntries === 'object' && !Array.isArray(rawEntries)) {
        for (const [k, v] of Object.entries(rawEntries as Record<string, unknown>)) {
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
      errorBook = {
        entries: cleanEntries,
        graduatedCount:
          typeof parsed.errorBook.graduatedCount === 'number' &&
          parsed.errorBook.graduatedCount >= 0
            ? Math.round(parsed.errorBook.graduatedCount)
            : 0,
      };
    }

    const speedRunBest =
      typeof parsed.speedRunBest === 'number' && parsed.speedRunBest >= 0
        ? Math.round(parsed.speedRunBest)
        : undefined;

    return {
      ok: true,
      data: {
        hardIds: Array.from(new Set(hardIds)),
        masteredIds: Array.from(new Set(masteredIds)),
        srsMap,
        dailyStats,
        errorBook,
        speedRunBest,
      },
    };
  } catch {
    return { ok: false, error: 'Không đọc được file JSON. Hãy kiểm tra lại.' };
  }
}
