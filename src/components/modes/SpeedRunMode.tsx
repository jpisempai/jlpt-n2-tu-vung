import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  RotateCcw,
  Volume2,
  Check,
  X,
  Flame,
  Trophy,
  Timer,
} from 'lucide-react';
import { VocabItem } from '../../types';
import { speakJapanese } from '../../utils/tts';
import { EmptyState } from '../EmptyState';

interface SpeedRunModeProps {
  words: VocabItem[];
  allWords: VocabItem[];
  onResetFilters: () => void;
}

interface SpeedCard {
  target: VocabItem;
  shownMeaning: string;
  isTrueMatch: boolean;
  actualMeaning: string;
}

interface MissedEntry {
  word: VocabItem;
  shownMeaning: string;
  isTrueMatch: boolean;
}

const ROUND_SECONDS = 60;
const BEST_SCORE_KEY = 'jlpt-n2-speedrun-best-v1';

function loadBestScore(): number {
  try {
    const val = Number(localStorage.getItem(BEST_SCORE_KEY));
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score: number): void {
  try {
    localStorage.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    // Ignore storage errors
  }
}

function makeCard(pool: VocabItem[], distractorPool: VocabItem[], lastId?: string): SpeedCard {
  const candidates = pool.length > 1 ? pool.filter((w) => w.id !== lastId) : pool;
  const target = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
  const makeTrue = Math.random() < 0.5 || distractorPool.length < 2;

  if (makeTrue) {
    return {
      target,
      shownMeaning: target.meaning,
      isTrueMatch: true,
      actualMeaning: target.meaning,
    };
  }

  let fake = target;
  for (let i = 0; i < 25; i += 1) {
    const pick = distractorPool[Math.floor(Math.random() * distractorPool.length)];
    if (pick && pick.id !== target.id && pick.meaning !== target.meaning) {
      fake = pick;
      break;
    }
  }

  if (fake.id === target.id) {
    return {
      target,
      shownMeaning: target.meaning,
      isTrueMatch: true,
      actualMeaning: target.meaning,
    };
  }

  return {
    target,
    shownMeaning: fake.meaning,
    isTrueMatch: false,
    actualMeaning: target.meaning,
  };
}

export const SpeedRunMode: React.FC<SpeedRunModeProps> = ({
  words,
  allWords,
  onResetFilters,
}) => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [timeLeft, setTimeLeft] = useState<number>(ROUND_SECONDS);
  const [score, setScore] = useState<number>(0);
  const [answered, setAnswered] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(() => loadBestScore());
  const [showHira, setShowHira] = useState<boolean>(false);
  const [flashState, setFlashState] = useState<'idle' | 'ok' | 'bad'>('idle');
  const [card, setCard] = useState<SpeedCard | null>(null);
  const [missed, setMissed] = useState<MissedEntry[]>([]);
  const nextTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (nextTimerRef.current) window.clearTimeout(nextTimerRef.current);
    };
  }, []);

  const distractorPool = useMemo(
    () => (words.length >= 6 ? words : allWords),
    [words, allWords]
  );

  const startGame = useCallback(() => {
    if (words.length === 0) return;
    setScore(0);
    setAnswered(0);
    setStreak(0);
    setBestStreak(0);
    setMissed([]);
    setTimeLeft(ROUND_SECONDS);
    setFlashState('idle');
    setCard(makeCard(words, distractorPool));
    setPhase('playing');
  }, [words, distractorPool]);

  // Countdown timer
  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === 'playing' && timeLeft === 0) {
      if (nextTimerRef.current) {
        window.clearTimeout(nextTimerRef.current);
        nextTimerRef.current = null;
      }
      setPhase('done');
    }
  }, [phase, timeLeft]);

  // Persist new high score when round ends
  useEffect(() => {
    if (phase === 'done' && score > bestScore) {
      setBestScore(score);
      saveBestScore(score);
    }
  }, [phase, score, bestScore]);

  const handleAnswer = useCallback(
    (userSaysTrue: boolean) => {
      if (phase !== 'playing' || !card || flashState !== 'idle') return;
      const ok = userSaysTrue === card.isTrueMatch;
      setAnswered((a) => a + 1);

      if (ok) {
        const nextStreak = streak + 1;
        setScore((s) => s + 1);
        setStreak(nextStreak);
        setBestStreak((b) => Math.max(b, nextStreak));
        setFlashState('ok');
      } else {
        setStreak(0);
        setMissed((prev) => [
          ...prev,
          {
            word: card.target,
            shownMeaning: card.shownMeaning,
            isTrueMatch: card.isTrueMatch,
          },
        ]);
        setFlashState('bad');
      }

      if (nextTimerRef.current) window.clearTimeout(nextTimerRef.current);
      nextTimerRef.current = window.setTimeout(() => {
        nextTimerRef.current = null;
        setFlashState('idle');
        setCard(makeCard(words, distractorPool, card.target.id));
      }, 220);
    },
    [phase, card, flashState, words, distractorPool, streak]
  );

  // Desktop keyboard shortcuts (Left/A = Sai, Right/D = Đúng)
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        e.preventDefault();
        handleAnswer(false);
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        e.preventDefault();
        handleAnswer(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, handleAnswer]);

  if (words.length === 0) {
    return <EmptyState onResetFilters={onResetFilters} />;
  }

  if (phase === 'ready') {
    return (
      <div className="max-w-lg mx-auto bg-white border border-slate-200/85 rounded-3xl p-6 sm:p-8 text-center shadow-[0_8px_28px_rgba(15,23,42,0.04)] space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
          <Timer className="w-7 h-7" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-slate-900">Phản xạ Đúng / Sai 60 giây</h2>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            Xem nhanh cặp từ tiếng Nhật và nghĩa tiếng Việt, bấm <strong className="text-emerald-700">Đúng</strong> nếu khớp hoặc <strong className="text-rose-700">Sai</strong> nếu không khớp.
          </p>
        </div>

        <div className="flex items-center justify-center gap-6 py-3 border-y border-slate-100 text-xs text-slate-500 tabular-nums">
          <div>
            <p className="text-lg font-bold text-slate-900">{words.length}</p>
            <p>Từ trong bộ lọc</p>
          </div>
          <div className="w-px h-8 bg-slate-200" />
          <div>
            <p className="text-lg font-bold text-amber-600">{bestScore}</p>
            <p>Kỷ lục cao nhất</p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setShowHira((v) => !v)}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
              showHira
                ? 'bg-teal-50 text-teal-700 border border-teal-200/80'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            {showHira ? 'Hiện Hiragana: Bật' : 'Hiện Hiragana: Tắt'}
          </button>
        </div>

        <button
          type="button"
          onClick={startGame}
          className="w-full sm:w-auto min-h-[48px] px-8 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>Bắt đầu 60 giây</span>
        </button>

        <p className="text-[11px] text-slate-400">
          Trên máy tính có thể dùng phím ← (Sai) và → (Đúng)
        </p>
      </div>
    );
  }

  if (phase === 'done') {
    const accuracy = answered > 0 ? Math.round((score / answered) * 100) : 0;
    const isNewRecord = score > 0 && score >= bestScore;
    return (
      <div className="max-w-lg mx-auto bg-white border border-slate-200/85 rounded-3xl p-6 sm:p-8 text-center animate-gentle-in space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
          <Trophy className="w-7 h-7" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Hết giờ!</h2>
          <p className="text-sm text-slate-500 mt-1">
            {isNewRecord ? 'Chúc mừng bạn đạt kỷ lục mới!' : `Kỷ lục cá nhân: ${bestScore} câu đúng`}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 py-4 border-y border-slate-100">
          <div>
            <p className="text-2xl font-bold text-teal-700 tabular-nums">{score}</p>
            <p className="text-xs text-slate-500 mt-0.5">Câu đúng</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900 tabular-nums">{accuracy}%</p>
            <p className="text-xs text-slate-500 mt-0.5">Chính xác</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-amber-600 tabular-nums">{bestStreak}</p>
            <p className="text-xs text-slate-500 mt-0.5">Streak cao nhất</p>
          </div>
        </div>

        <button
          type="button"
          onClick={startGame}
          className="w-full sm:w-auto min-h-[46px] px-7 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Chơi lại 60 giây</span>
        </button>

        {missed.length > 0 && (
          <div className="text-left pt-4 border-t border-slate-100 space-y-2 max-h-64 overflow-y-auto">
            <p className="text-xs font-semibold text-slate-500">
              Các câu trả lời nhầm ({missed.length})
            </p>
            {missed.map((m, idx) => (
              <div
                key={`${m.word.id}-${idx}`}
                className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-b-0"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">
                    <span className="font-jp mr-1.5">{m.word.kanji}</span>
                    <span className="font-jp text-xs text-slate-500">({m.word.hira})</span>
                  </p>
                  <p className="text-xs text-emerald-700">Đúng: {m.word.meaning}</p>
                  {!m.isTrueMatch && (
                    <p className="text-xs text-rose-600 line-through">Hiển thị: {m.shownMeaning}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese(m.word.kanji)}
                  aria-label={`Nghe ${m.word.kanji}`}
                  className="min-w-[36px] min-h-[36px] rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (!card) return null;
  const timePct = (timeLeft / ROUND_SECONDS) * 100;
  const urgent = timeLeft <= 10;

  return (
    <div className="max-w-lg mx-auto space-y-3">
      {/* Live timer & score bar */}
      <div className="flex items-center justify-between gap-2 text-xs text-slate-600 tabular-nums">
        <span
          className={`inline-flex items-center gap-1 font-bold text-sm ${
            urgent ? 'text-rose-600' : 'text-slate-900'
          }`}
        >
          <Timer className="w-4 h-4" />
          {timeLeft}s
        </span>
        <div className="flex items-center gap-3">
          <span className="font-semibold text-teal-700">Điểm: {score}</span>
          <span className="inline-flex items-center gap-1 text-amber-600 font-medium">
            <Flame className="w-3.5 h-3.5" />
            {streak}
          </span>
        </div>
      </div>

      {/* Countdown progress */}
      <div className="w-full h-2 bg-slate-200/70 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 linear ${
            urgent ? 'bg-rose-500' : 'bg-teal-500'
          }`}
          style={{ width: `${timePct}%` }}
        />
      </div>

      {/* Pair card */}
      <div
        className={`rounded-3xl p-6 sm:p-8 text-center border transition-colors shadow-[0_8px_28px_rgba(15,23,42,0.04)] ${
          flashState === 'ok'
            ? 'bg-emerald-50 border-emerald-400'
            : flashState === 'bad'
            ? 'bg-rose-50 border-rose-400 animate-soft-shake'
            : 'bg-white border-slate-200/85'
        }`}
      >
        <div className="flex justify-end mb-1">
          <button
            type="button"
            onClick={() => speakJapanese(card.target.kanji)}
            aria-label="Nghe từ"
            className="min-w-[36px] min-h-[36px] rounded-xl bg-sky-50 text-sky-700 hover:bg-sky-100 flex items-center justify-center cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

        <p className="font-jp text-4xl sm:text-5xl font-semibold text-slate-900 leading-tight">
          {card.target.kanji}
        </p>
        {showHira && (
          <p className="font-jp text-sm text-teal-700 mt-1.5">{card.target.hira}</p>
        )}

        <div className="w-12 h-px bg-slate-200 mx-auto my-4" />

        <p className="text-lg sm:text-xl font-medium text-slate-800 leading-snug">
          {card.shownMeaning}
        </p>
      </div>

      {/* Big thumb-friendly True / False buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleAnswer(false)}
          className="min-h-[60px] rounded-2xl bg-rose-50 border border-rose-200 hover:bg-rose-100 active:scale-[0.98] text-rose-700 font-semibold text-base flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
          <span>Sai</span>
        </button>

        <button
          type="button"
          onClick={() => handleAnswer(true)}
          className="min-h-[60px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-semibold text-base flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Check className="w-5 h-5" />
          <span>Đúng</span>
        </button>
      </div>

      {/* Toggle below playable content */}
      <div className="flex justify-center pt-1">
        <button
          type="button"
          onClick={() => setShowHira((v) => !v)}
          className={`min-h-[34px] px-3.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
            showHira
              ? 'bg-teal-50 text-teal-700 border border-teal-200/80'
              : 'bg-white border border-slate-200 text-slate-600'
          }`}
        >
          Hiện Hiragana: {showHira ? 'Bật' : 'Tắt'}
        </button>
      </div>
    </div>
  );
};
