import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Volume2,
  Star,
  Check,
  Shuffle,
  RotateCw,
  Eye,
  EyeOff,
} from 'lucide-react';
import { SrsMap, SrsRating, VocabItem } from '../../types';
import { shuffleArray } from '../../data/vocabData';
import { speakJapanese } from '../../utils/tts';
import { formatIntervalLabel } from '../../utils/srs';
import { EmptyState } from '../EmptyState';

interface FlashcardModeProps {
  words: VocabItem[];
  hardSet: Set<string>;
  masteredSet: Set<string>;
  srsMap: SrsMap;
  onRateWord: (id: string, rating: SrsRating) => void;
  onToggleHard: (id: string) => void;
  onToggleMastered: (id: string) => void;
  onResetFilters: () => void;
}

export const FlashcardMode: React.FC<FlashcardModeProps> = ({
  words,
  hardSet,
  masteredSet,
  srsMap,
  onRateWord,
  onToggleHard,
  onToggleMastered,
  onResetFilters,
}) => {
  const [deck, setDeck] = useState<VocabItem[]>(words);
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHintHira, setShowHintHira] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);

  const wordsSignature = `${words.length}-${words[0]?.id ?? ''}-${words[words.length - 1]?.id ?? ''}`;
  useEffect(() => {
    setDeck(isShuffled ? shuffleArray(words) : words);
    setIndex(0);
    setIsFlipped(false);
  }, [wordsSignature, isShuffled]);

  const current = deck[index];

  const handlePrev = () => {
    if (deck.length === 0) return;
    setIsFlipped(false);
    setIndex((i) => (i - 1 + deck.length) % deck.length);
  };

  const handleNext = () => {
    if (deck.length === 0) return;
    setIsFlipped(false);
    setIndex((i) => (i + 1) % deck.length);
  };

  const handleShuffleToggle = () => {
    setIsShuffled((prev) => {
      const next = !prev;
      setDeck(next ? shuffleArray(words) : words);
      setIndex(0);
      setIsFlipped(false);
      return next;
    });
  };

  useEffect(() => {
    if (!current) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key.toLowerCase() === 'a') {
        speakJapanese(current.kanji);
      } else if (e.key.toLowerCase() === 's') {
        onToggleHard(current.id);
      } else if (e.key.toLowerCase() === 'm') {
        onToggleMastered(current.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [current, deck.length]);

  if (!current) {
    return <EmptyState onResetFilters={onResetFilters} />;
  }

  const isHard = hardSet.has(current.id);
  const isMastered = masteredSet.has(current.id);
  const progressPct = ((index + 1) / deck.length) * 100;
  const lessonLabel = current.chapter
    ? `C${current.chapter}${current.lessonNum && current.lessonNum !== 6 ? ` · Bài ${current.lessonNum}` : ''} (${current.lessonTitle})`
    : `Bài ${current.lesson}`;

  return (
    <div className="max-w-xl mx-auto flex flex-col gap-4">
      {/* Top compact toolbar */}
      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-semibold text-slate-800 tabular-nums whitespace-nowrap">
            Thẻ {index + 1} / {deck.length}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{lessonLabel}</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowHintHira((v) => !v)}
            className={`min-h-[36px] px-2.5 rounded-lg flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              showHintHira
                ? 'bg-sky-50 text-sky-700 border border-sky-200/80'
                : 'bg-white border border-slate-200/80 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {showHintHira ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Cách đọc</span>
          </button>

          <button
            type="button"
            onClick={handleShuffleToggle}
            className={`min-h-[36px] px-2.5 rounded-lg flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              isShuffled
                ? 'bg-teal-50 text-teal-700 border border-teal-200/80'
                : 'bg-white border border-slate-200/80 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Trộn</span>
          </button>
        </div>
      </div>

      {/* Hairline progress bar */}
      <div className="w-full h-1.5 bg-slate-200/70 rounded-full overflow-hidden">
        <div
          className="h-full bg-teal-500 rounded-full transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* 3D Flip Card */}
      <div className="perspective-1200 w-full">
        <div
          role="button"
          tabIndex={0}
          aria-label={
            isFlipped
              ? `Mặt sau thẻ ${current.kanji}. Nhấn để lật lại mặt trước`
              : `Mặt trước thẻ ${current.kanji}. Nhấn để xem nghĩa`
          }
          onClick={() => setIsFlipped((f) => !f)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setIsFlipped((f) => !f);
            }
          }}
          className={`relative w-full min-h-[380px] sm:min-h-[420px] transform-style-3d transition-transform duration-500 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-3xl ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
          style={{ transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
        >
          {/* FRONT FACE */}
          <div className="absolute inset-0 backface-hidden bg-white border border-slate-200/85 rounded-3xl shadow-[0_8px_30px_rgba(15,23,42,0.05)] p-6 sm:p-8 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 truncate">
                {current.pos} · {current.lessonTitle}
              </span>

              <div
                className="flex items-center gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => onToggleHard(current.id)}
                  aria-label={isHard ? 'Bỏ đánh dấu từ khó' : 'Đánh dấu từ khó'}
                  className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                    isHard
                      ? 'bg-amber-50 text-amber-600'
                      : 'text-slate-400 hover:bg-slate-100 hover:text-amber-500'
                  }`}
                >
                  <Star className={`w-5 h-5 ${isHard ? 'fill-amber-500' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleMastered(current.id)}
                  aria-label={isMastered ? 'Bỏ đánh dấu đã thuộc' : 'Đánh dấu đã thuộc'}
                  className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                    isMastered
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'text-slate-400 hover:bg-slate-100 hover:text-emerald-600'
                  }`}
                >
                  <Check className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center text-center my-auto py-4">
              {showHintHira && (
                <p className="font-jp text-lg sm:text-xl text-teal-600 font-medium mb-2 animate-gentle-in">
                  {current.hira}
                </p>
              )}
              <h2 className="font-jp text-4xl sm:text-6xl font-semibold text-slate-900 tracking-wide leading-tight break-words max-w-full">
                {current.kanji}
              </h2>

              <div
                className="mt-6 flex items-center gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => speakJapanese(current.kanji)}
                  className="min-h-[44px] px-4 rounded-xl bg-sky-50 text-sky-700 hover:bg-sky-100/80 text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Phát âm</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
              <RotateCw className="w-3.5 h-3.5" />
              <span>Chạm thẻ hoặc nhấn Space để lật xem nghĩa</span>
            </div>
          </div>

          {/* BACK FACE */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 bg-white border border-teal-200/80 rounded-3xl shadow-[0_8px_30px_rgba(13,148,136,0.08)] p-5 sm:p-7 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className="font-jp text-2xl sm:text-3xl font-semibold text-slate-900">
                      {current.kanji}
                    </span>
                    <span className="font-jp text-base text-slate-500">
                      {current.hira}
                    </span>
                  </div>
                  {current.hanViet && (
                    <p className="text-xs font-semibold text-teal-700 mt-1">
                      Âm Hán Việt: {current.hanViet}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakJapanese(current.kanji);
                  }}
                  aria-label="Nghe lại từ"
                  className="min-w-[42px] min-h-[42px] rounded-xl bg-sky-50 text-sky-700 hover:bg-sky-100 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>

              <div className="py-3.5 space-y-3">
                <div>
                  <p className="text-xs font-medium text-slate-400 mb-0.5">Nghĩa tiếng Việt</p>
                  <p className="text-lg sm:text-2xl font-semibold text-slate-900 leading-snug">
                    {current.meaning}
                  </p>
                </div>

                {current.note && (
                  <div className="bg-slate-50 rounded-xl p-3">
                    <p className="text-xs font-medium text-slate-500 mb-1">Ghi chú & Cách dùng</p>
                    <p className="text-sm text-slate-700 leading-relaxed">{current.note}</p>
                  </div>
                )}

                {current.exampleJp && (
                  <div className="bg-teal-50/55 rounded-xl p-3.5 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-jp text-[15px] font-medium text-slate-900 leading-relaxed">
                        {current.exampleJp}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakJapanese(current.exampleJp);
                        }}
                        aria-label="Phát âm câu ví dụ"
                        className="min-w-[36px] min-h-[36px] rounded-lg bg-white text-teal-700 hover:bg-teal-100/70 flex items-center justify-center shrink-0 cursor-pointer shadow-xs"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{current.exampleVi}</p>
                  </div>
                )}

                {current.extraExamples && current.extraExamples.length > 0 && (
                  <div className="space-y-2">
                    {current.extraExamples.map((ex, i) => (
                      <div key={i} className="bg-slate-50 rounded-xl p-3 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-jp text-sm font-medium text-slate-800 leading-relaxed">
                            {ex.jp}
                          </p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              speakJapanese(ex.jp);
                            }}
                            aria-label="Phát âm ví dụ phụ"
                            className="min-w-[32px] min-h-[32px] rounded-lg bg-white text-sky-700 hover:bg-sky-50 flex items-center justify-center shrink-0 cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{ex.vi}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div
              className="pt-2 flex items-center gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => onToggleHard(current.id)}
                className={`flex-1 min-h-[44px] rounded-xl text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  isHard
                    ? 'bg-amber-500 text-white'
                    : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                }`}
              >
                <Star className={`w-4 h-4 ${isHard ? 'fill-white' : ''}`} />
                <span>{isHard ? 'Đã gắn Từ khó' : 'Đánh dấu Từ khó'}</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleMastered(current.id)}
                className={`flex-1 min-h-[44px] rounded-xl text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  isMastered
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>{isMastered ? 'Đã thuộc ✓' : 'Đánh dấu Đã thuộc'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Spaced Repetition (SRS) Rating Bar when card is flipped */}
      {isFlipped && (
        <div className="space-y-1.5 animate-gentle-in">
          <p className="text-[11px] font-medium text-slate-500 text-center">
            Mức độ nhớ để lên lịch ôn lại:
          </p>
          <div className="grid grid-cols-4 gap-2">
            {(
              [
                {
                  rating: 'again',
                  label: 'Quên',
                  cls: 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100',
                },
                {
                  rating: 'hard',
                  label: 'Khó',
                  cls: 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100',
                },
                {
                  rating: 'good',
                  label: 'Nhớ',
                  cls: 'bg-sky-50 border-sky-200 text-sky-800 hover:bg-sky-100',
                },
                {
                  rating: 'easy',
                  label: 'Dễ',
                  cls: 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100',
                },
              ] as { rating: SrsRating; label: string; cls: string }[]
            ).map((btn) => (
              <button
                key={btn.rating}
                type="button"
                onClick={() => {
                  onRateWord(current.id, btn.rating);
                  handleNext();
                }}
                className={`min-h-[50px] px-2 py-1.5 rounded-xl border flex flex-col items-center justify-center transition-colors cursor-pointer active:scale-[0.98] ${btn.cls}`}
              >
                <span className="text-xs sm:text-sm font-semibold leading-tight">
                  {btn.label}
                </span>
                <span className="text-[10px] opacity-80 tabular-nums mt-0.5">
                  {formatIntervalLabel(srsMap[current.id], btn.rating)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Navigation buttons */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 pt-1">
        <button
          type="button"
          onClick={handlePrev}
          className="min-h-[48px] px-4 rounded-xl bg-white border border-slate-200/90 text-slate-700 hover:bg-slate-50 text-sm font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-[0.98]"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Trước</span>
        </button>

        <button
          type="button"
          onClick={() => setIsFlipped((f) => !f)}
          className="min-h-[48px] px-5 rounded-xl bg-teal-600 text-white hover:bg-teal-700 text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.98]"
        >
          <RotateCw className="w-4 h-4" />
          <span>Lật thẻ</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="min-h-[48px] px-4 rounded-xl bg-white border border-slate-200/90 text-slate-700 hover:bg-slate-50 text-sm font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-[0.98]"
        >
          <span>Sau</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
