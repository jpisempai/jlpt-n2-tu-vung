export interface SentenceToken {
  text: string;
  isParticle?: boolean;
}

export interface ExtraExample {
  jp: string;
  vi: string;
  tokens: SentenceToken[];
}

export interface VocabItem {
  id: string;
  chapter?: number;
  chapterTitle?: string;
  lesson: number;
  lessonNum?: number;
  lessonTitle: string;
  kanji: string;
  hira: string;
  hanViet: string;
  meaning: string;
  pos: string;
  note: string;
  exampleJp: string;
  exampleVi: string;
  tokens: SentenceToken[];
  extraExamples?: ExtraExample[];
}

export type StudyMode =
  | 'home'
  | 'flashcard'
  | 'quiz'
  | 'match'
  | 'sentence'
  | 'memory'
  | 'list';

export type FilterStatus = 'all' | 'due' | 'error' | 'unmastered' | 'hard' | 'mastered';

export type QuizDirection = 'jp-vi' | 'listen-vi' | 'vi-jp' | 'kanji-hira' | 'hira-kanji';

export type MemoryPairMode = 'jp-vi' | 'kanji-kana';

export type SrsRating = 'again' | 'hard' | 'good' | 'easy';

export interface SrsEntry {
  interval: number; // days
  ease: number;
  reps: number;
  due: number; // epoch ms
}

export type SrsMap = Record<string, SrsEntry>;

export interface ErrorBookEntry {
  wordId: string;
  wrongCount: number;
  consecutiveCorrect: number;
  lastWrongAt: number;
  lastCountedCorrectAt: number;
  sources: string[];
}

export type ErrorBookMap = Record<string, ErrorBookEntry>;

export interface ErrorBookState {
  entries: ErrorBookMap;
  graduatedCount: number;
}

export interface DailyStats {
  date: string; // YYYY-MM-DD local
  reviewed: number;
  streak: number;
  goal: number;
}

export interface ProgressState {
  hardIds: string[];
  masteredIds: string[];
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  hardIds: string[];
  masteredIds: string[];
  srsMap?: SrsMap;
  dailyStats?: DailyStats;
  errorBook?: ErrorBookState;
  speedRunBest?: number;
}
