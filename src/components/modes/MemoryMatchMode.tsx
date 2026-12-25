import React, { useEffect, useMemo, useState } from 'react';
import { Timer, RotateCcw, Trophy } from 'lucide-react';
import { MemoryPairMode, VocabItem } from '../../types';
import { shuffleArray } from '../../data/vocabData';
import { speakJapanese } from '../../utils/tts';
import { EmptyState } from '../EmptyState';

interface MemoryMatchModeProps {
  words: VocabItem[];
  allWords: VocabItem[];
  onResetFilters: () => void;
}

interface MemoryCard {
  uid: string;
  pairId: string;
  label: string;
  subLabel?: string;
  isJp: boolean;
  speakText: string;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const MemoryMatchMode: React.FC<MemoryMatchModeProps> = ({
  words,
  allWords,
  onResetFilters,
}) => {
  const [pairCount, setPairCount] = useState<6 | 8>(6);
  const [pairMode, setPairMode] = useState<MemoryPairMode>('jp-vi');
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const [lockBoard, setLockBoard] = useState(false);
  const [supplemented, setSupplemented] = useState(false);

  const sig = useMemo(() => words.map((w) => w.id).join(','), [words]);

  const setupBoard = (count: 6 | 8 = pairCount, mode: MemoryPairMode = pairMode) => {
    let poolSource = shuffleArray(words);
    if (mode === 'kanji-kana') {
      poolSource = poolSource.filter((w) => w.kanji !== w.hira);
    }
    let picked = poolSource.slice(0, count);
    let added = false;

    if (picked.length < count) {
      const existing = new Set(picked.map((w) => w.id));
      let fallback = shuffleArray(allWords.filter((w) => !existing.has(w.id)));
      if (mode === 'kanji-kana') {
        fallback = fallback.filter((w) => w.kanji !== w.hira);
      }
      picked = [...picked, ...fallback.slice(0, count - picked.length)];
      added = words.length > 0 && words.length < count;
    }

    const deck: MemoryCard[] = [];
    picked.forEach((item) => {
      if (mode === 'jp-vi') {
        deck.push({
          uid: `${item.id}-a`,
          pairId: item.id,
          label: item.kanji,
          isJp: true,
          speakText: item.kanji,
        });
        deck.push({
          uid: `${item.id}-b`,
          pairId: item.id,
          label: item.meaning,
          isJp: false,
          speakText: item.kanji,
        });
      } else {
        deck.push({
          uid: `${item.id}-a`,
          pairId: item.id,
          label: item.kanji,
          isJp: true,
          speakText: item.kanji,
        });
        deck.push({
          uid: `${item.id}-b`,
          pairId: item.id,
          label: item.hira,
          isJp: true,
          speakText: item.kanji,
        });
      }
    });

    setSupplemented(added);
    setCards(shuffleArray(deck));
    setFlippedIds([]);
    setMatchedPairIds(new Set());
    setMoves(0);
    setSeconds(0);
    setStarted(false);
    setLockBoard(false);
  };

  useEffect(() => {
    if (words.length > 0) {
      setupBoard(pairCount, pairMode);
    }
  }, [sig, pairCount, pairMode]);

  const totalPairs = Math.floor(cards.length / 2);
  const isCompleted = totalPairs > 0 && matchedPairIds.size === totalPairs;

  useEffect(() => {
    if (!started || isCompleted) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [started, isCompleted]);

  if (words.length === 0) {
    return <EmptyState onResetFilters={onResetFilters} />;
  }

  const handleFlip = (card: MemoryCard) => {
    if (lockBoard) return;
    if (matchedPairIds.has(card.pairId)) return;
    if (flippedIds.includes(card.uid)) return;

    if (!started) setStarted(true);
    if (card.isJp) {
      speakJapanese(card.speakText);
    }

    const nextFlipped = [...flippedIds, card.uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const first = cards.find((c) => c.uid === nextFlipped[0]);
      const second = cards.find((c) => c.uid === nextFlipped[1]);
      if (first && second && first.pairId === second.pairId) {
        const nextMatched = new Set(matchedPairIds);
        nextMatched.add(first.pairId);
        setMatchedPairIds(nextMatched);
        setFlippedIds([]);
      } else {
        setLockBoard(true);
        window.setTimeout(() => {
          setFlippedIds([]);
          setLockBoard(false);
        }, 720);
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Options & stats bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-3 sm:p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Pair count selector */}
          <div className="flex items-center p-0.5 bg-slate-100 rounded-lg">
            {([6, 8] as const).map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => setPairCount(cnt)}
                className={`min-h-[34px] px-2.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  pairCount === cnt
                    ? 'bg-white text-teal-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cnt} cặp
              </button>
            ))}
          </div>

          {/* Mode selector */}
          <div className="flex items-center p-0.5 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setPairMode('jp-vi')}
              className={`min-h-[34px] px-2.5 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                pairMode === 'jp-vi'
                  ? 'bg-white text-teal-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Nhật ↔ Việt
            </button>
            <button
              type="button"
              onClick={() => setPairMode('kanji-kana')}
              className={`min-h-[34px] px-2.5 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                pairMode === 'kanji-kana'
                  ? 'bg-white text-teal-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Kanji ↔ Kana
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs sm:text-sm tabular-nums">
          <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
            <Timer className="w-4 h-4 text-teal-600" />
            {formatTime(seconds)}
          </span>
          <span className="text-slate-500">
            Lượt: <strong className="text-slate-800">{moves}</strong>
          </span>
          <button
            type="button"
            onClick={() => setupBoard(pairCount, pairMode)}
            aria-label="Chơi lại"
            className="min-h-[34px] px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-medium flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Mới</span>
          </button>
        </div>
      </div>

      {supplemented && (
        <p className="text-xs text-slate-500 text-center">
          Đã tự bổ sung từ ngân hàng N2 để đủ {pairCount} cặp.
        </p>
      )}

      {isCompleted ? (
        <div className="bg-white border border-emerald-200 rounded-3xl p-8 text-center animate-gentle-in">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3.5">
            <Trophy className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Tìm đủ {totalPairs} cặp thẻ!
          </h2>
          <div className="flex items-center justify-center gap-6 my-5 tabular-nums">
            <div>
              <p className="text-2xl font-bold text-teal-700">{formatTime(seconds)}</p>
              <p className="text-xs text-slate-500">Thời gian</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{moves}</p>
              <p className="text-xs text-slate-500">Số lượt lật</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setupBoard(pairCount, pairMode)}
            className="min-h-[46px] px-6 rounded-xl bg-teal-600 text-white hover:bg-teal-700 text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Chơi lại</span>
          </button>
        </div>
      ) : (
        <div
          className={`grid gap-2.5 sm:gap-3 ${
            pairCount === 6 ? 'grid-cols-3 sm:grid-cols-4' : 'grid-cols-4'
          }`}
        >
          {cards.map((card) => {
            const isMatched = matchedPairIds.has(card.pairId);
            const isFlipped = isMatched || flippedIds.includes(card.uid);

            return (
              <div key={card.uid} className="perspective-1200">
                <button
                  type="button"
                  disabled={isMatched}
                  onClick={() => handleFlip(card)}
                  aria-label={isFlipped ? card.label : 'Lật thẻ'}
                  className={`relative w-full aspect-[4/4.3] sm:aspect-[5/4] transform-style-3d transition-transform duration-300 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-2xl ${
                    isFlipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Card Back (hidden state) */}
                  <div className="absolute inset-0 backface-hidden rounded-2xl bg-gradient-to-br from-teal-500 to-teal-600 border border-teal-600/20 shadow-xs flex items-center justify-center overflow-hidden">
                    <div className="w-9 h-9 rounded-xl border border-white/30 bg-white/10 rotate-45 flex items-center justify-center">
                      <span className="-rotate-45 text-white/90 font-jp text-sm font-semibold">
                        二
                      </span>
                    </div>
                  </div>

                  {/* Card Front (revealed state) */}
                  <div
                    className={`absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border p-2 sm:p-3 flex flex-col items-center justify-center text-center transition-colors ${
                      isMatched
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-white border-teal-200 text-slate-900 shadow-xs'
                    }`}
                  >
                    <span
                      className={`leading-tight break-words max-w-full ${
                        card.isJp
                          ? 'font-jp text-lg sm:text-xl font-semibold'
                          : 'text-xs sm:text-sm font-medium'
                      }`}
                    >
                      {card.label}
                    </span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
