import React, { useEffect, useMemo, useState } from 'react';
import { Timer, RotateCcw, Check, Trophy, Eye, EyeOff } from 'lucide-react';
import { VocabItem } from '../../types';
import { shuffleArray } from '../../data/vocabData';
import { speakJapanese } from '../../utils/tts';
import { EmptyState } from '../EmptyState';

interface MatchModeProps {
  words: VocabItem[];
  allWords: VocabItem[];
  onResetFilters: () => void;
}

const PAIR_COUNT = 6;

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const MatchMode: React.FC<MatchModeProps> = ({
  words,
  allWords,
  onResetFilters,
}) => {
  const [leftItems, setLeftItems] = useState<VocabItem[]>([]);
  const [rightItems, setRightItems] = useState<VocabItem[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());
  const [wrongPair, setWrongPair] = useState<{ left: string; right: string } | null>(null);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const [showHira, setShowHira] = useState(true);
  const [supplemented, setSupplemented] = useState(false);

  const wordsSignature = useMemo(() => words.map((w) => w.id).join(','), [words]);

  const setupRound = () => {
    let picked = shuffleArray(words).slice(0, PAIR_COUNT);
    let addedFallback = false;
    if (picked.length < PAIR_COUNT) {
      const existing = new Set(picked.map((w) => w.id));
      const extras = shuffleArray(allWords.filter((w) => !existing.has(w.id)));
      picked = [...picked, ...extras.slice(0, PAIR_COUNT - picked.length)];
      addedFallback = words.length > 0 && words.length < PAIR_COUNT;
    }
    setSupplemented(addedFallback);
    setLeftItems(shuffleArray(picked));
    setRightItems(shuffleArray(picked));
    setSelectedLeft(null);
    setSelectedRight(null);
    setMatchedIds(new Set());
    setWrongPair(null);
    setMoves(0);
    setSeconds(0);
    setStarted(false);
  };

  useEffect(() => {
    if (words.length > 0) {
      setupRound();
    }
  }, [wordsSignature]);

  const isCompleted = leftItems.length > 0 && matchedIds.size === leftItems.length;

  // Stopwatch timer
  useEffect(() => {
    if (!started || isCompleted) return;
    const id = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [started, isCompleted]);

  if (words.length === 0) {
    return <EmptyState onResetFilters={onResetFilters} />;
  }

  const checkPair = (leftId: string, rightId: string) => {
    setMoves((m) => m + 1);
    if (leftId === rightId) {
      const next = new Set(matchedIds);
      next.add(leftId);
      setMatchedIds(next);
      setSelectedLeft(null);
      setSelectedRight(null);
    } else {
      setWrongPair({ left: leftId, right: rightId });
      window.setTimeout(() => {
        setWrongPair(null);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 460);
    }
  };

  const handleTapLeft = (item: VocabItem) => {
    if (matchedIds.has(item.id) || wrongPair) return;
    if (!started) setStarted(true);
    speakJapanese(item.kanji);
    setSelectedLeft(item.id);
    if (selectedRight) {
      checkPair(item.id, selectedRight);
    }
  };

  const handleTapRight = (item: VocabItem) => {
    if (matchedIds.has(item.id) || wrongPair) return;
    if (!started) setStarted(true);
    setSelectedRight(item.id);
    if (selectedLeft) {
      checkPair(selectedLeft, item.id);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-3.5">
      {isCompleted ? (
        <div className="bg-white border border-emerald-200 rounded-3xl p-8 text-center animate-gentle-in">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3.5">
            <Trophy className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Nối xong 6 cặp từ!</h2>
          <div className="flex items-center justify-center gap-6 my-5 tabular-nums">
            <div>
              <p className="text-2xl font-bold text-teal-700">{formatTime(seconds)}</p>
              <p className="text-xs text-slate-500">Thời gian</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{moves}</p>
              <p className="text-xs text-slate-500">Số lượt nối</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-emerald-700">
                {moves > 0 ? Math.round((leftItems.length / moves) * 100) : 100}%
              </p>
              <p className="text-xs text-slate-500">Độ chính xác</p>
            </div>
          </div>
          <button
            type="button"
            onClick={setupRound}
            className="min-h-[46px] px-6 rounded-xl bg-teal-600 text-white hover:bg-teal-700 text-sm font-medium inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Chơi ván mới</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {/* Left Column: Japanese */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500 text-center">Tiếng Nhật</p>
            {leftItems.map((item) => {
              const isMatched = matchedIds.has(item.id);
              const isSelected = selectedLeft === item.id;
              const isWrong = wrongPair?.left === item.id;

              let cls =
                'bg-white border-slate-200/90 text-slate-900 hover:border-teal-300';
              if (isMatched) {
                cls = 'bg-emerald-50/70 border-emerald-200 text-emerald-700 opacity-65';
              } else if (isWrong) {
                cls = 'bg-rose-50 border-rose-400 text-rose-800 animate-soft-shake';
              } else if (isSelected) {
                cls = 'bg-teal-50 border-teal-500 text-teal-900 ring-2 ring-teal-500/20';
              }

              return (
                <button
                  key={`l-${item.id}`}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handleTapLeft(item)}
                  className={`w-full min-h-[64px] sm:min-h-[70px] px-3 sm:px-4 py-2 rounded-2xl border flex flex-col items-center justify-center text-center transition-all cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <div className="flex items-center gap-1.5">
                    {isMatched && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                    <span className="font-jp text-lg sm:text-xl font-semibold">
                      {item.kanji}
                    </span>
                  </div>
                  {showHira && (
                    <span className="font-jp text-xs text-slate-500 mt-0.5">{item.hira}</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Column: Vietnamese */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500 text-center">Nghĩa tiếng Việt</p>
            {rightItems.map((item) => {
              const isMatched = matchedIds.has(item.id);
              const isSelected = selectedRight === item.id;
              const isWrong = wrongPair?.right === item.id;

              let cls =
                'bg-white border-slate-200/90 text-slate-800 hover:border-teal-300';
              if (isMatched) {
                cls = 'bg-emerald-50/70 border-emerald-200 text-emerald-700 opacity-65';
              } else if (isWrong) {
                cls = 'bg-rose-50 border-rose-400 text-rose-800 animate-soft-shake';
              } else if (isSelected) {
                cls = 'bg-teal-50 border-teal-500 text-teal-900 ring-2 ring-teal-500/20';
              }

              return (
                <button
                  key={`r-${item.id}`}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handleTapRight(item)}
                  className={`w-full min-h-[64px] sm:min-h-[70px] px-3 sm:px-4 py-2 rounded-2xl border flex items-center justify-center gap-1.5 text-center transition-all cursor-pointer disabled:cursor-default ${cls}`}
                >
                  {isMatched && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                  <span className="text-xs sm:text-sm font-medium leading-snug">
                    {item.meaning}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Controls & stats moved below board */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200/80 rounded-2xl px-4 py-2.5">
        <div className="flex items-center gap-4 text-xs sm:text-sm tabular-nums">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
            <Timer className="w-4 h-4 text-teal-600" />
            {formatTime(seconds)}
          </span>
          <span className="text-slate-500">
            Lượt: <strong className="text-slate-800">{moves}</strong>
          </span>
          <span className="text-slate-500">
            Cặp: <strong className="text-emerald-700">{matchedIds.size}/{leftItems.length}</strong>
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowHira((v) => !v)}
            className={`min-h-[34px] px-2.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
              showHira
                ? 'bg-sky-50 text-sky-700'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {showHira ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Hira</span>
          </button>
          <button
            type="button"
            onClick={setupRound}
            className="min-h-[34px] px-3 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Đổi ván</span>
          </button>
        </div>
      </div>

      {supplemented && (
        <p className="text-xs text-slate-500 text-center">
          Danh sách đang lọc ít hơn 6 từ nên trò chơi tự bổ sung từ ngân hàng N2 để đủ 6 cặp.
        </p>
      )}
    </div>
  );
};
