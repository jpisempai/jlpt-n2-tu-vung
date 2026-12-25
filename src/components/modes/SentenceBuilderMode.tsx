import React, { useEffect, useMemo, useState } from 'react';
import {
  Volume2,
  Lightbulb,
  Check,
  RotateCcw,
  ArrowRight,
  Trash2,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Shuffle,
} from 'lucide-react';
import { SentenceToken, VocabItem } from '../../types';
import { shuffleArray } from '../../data/vocabData';
import { speakJapanese } from '../../utils/tts';
import { EmptyState } from '../EmptyState';

interface SentenceBuilderModeProps {
  words: VocabItem[];
  onResetFilters: () => void;
}

interface SentenceExercise {
  uid: string;
  wordId: string;
  kanji: string;
  hira: string;
  hanViet: string;
  chapter?: number;
  lessonNum?: number;
  lessonTitle: string;
  jp: string;
  vi: string;
  tokens: SentenceToken[];
  isExtra: boolean;
}

interface BankToken {
  uid: string;
  text: string;
  isParticle?: boolean;
}

export const SentenceBuilderMode: React.FC<SentenceBuilderModeProps> = ({
  words,
  onResetFilters,
}) => {
  const [includeExtras, setIncludeExtras] = useState(true);
  const [deck, setDeck] = useState<SentenceExercise[]>([]);
  const [index, setIndex] = useState(0);
  const [bank, setBank] = useState<BankToken[]>([]);
  const [selected, setSelected] = useState<BankToken[]>([]);
  const [checkState, setCheckState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [highlightParticles, setHighlightParticles] = useState(true);
  const [showTargetWord, setShowTargetWord] = useState(true);
  const [hintUsed, setHintUsed] = useState(0);

  const exercises = useMemo<SentenceExercise[]>(() => {
    const list: SentenceExercise[] = [];
    words.forEach((w) => {
      if (w.tokens && w.tokens.length >= 3) {
        list.push({
          uid: `${w.id}-main`,
          wordId: w.id,
          kanji: w.kanji,
          hira: w.hira,
          hanViet: w.hanViet,
          chapter: w.chapter,
          lessonNum: w.lessonNum,
          lessonTitle: w.lessonTitle,
          jp: w.exampleJp,
          vi: w.exampleVi,
          tokens: w.tokens,
          isExtra: false,
        });
      }
      if (includeExtras && w.extraExamples && w.extraExamples.length > 0) {
        w.extraExamples.forEach((ex, i) => {
          if (ex.tokens && ex.tokens.length >= 3) {
            list.push({
              uid: `${w.id}-ext-${i}`,
              wordId: w.id,
              kanji: w.kanji,
              hira: w.hira,
              hanViet: w.hanViet,
              chapter: w.chapter,
              lessonNum: w.lessonNum,
              lessonTitle: w.lessonTitle,
              jp: ex.jp,
              vi: ex.vi,
              tokens: ex.tokens,
              isExtra: true,
            });
          }
        });
      }
    });
    return list;
  }, [words, includeExtras]);

  const sig = useMemo(
    () => `${words.length}-${words[0]?.id ?? ''}-${words[words.length - 1]?.id ?? ''}-${includeExtras}`,
    [words, includeExtras]
  );

  useEffect(() => {
    const shuffled = shuffleArray(exercises);
    setDeck(shuffled);
    setIndex(0);
  }, [sig]);

  const current = deck[index];

  const initQuestion = (item?: SentenceExercise) => {
    if (!item) return;
    const rawTokens: BankToken[] = item.tokens.map((t: SentenceToken, i: number) => ({
      uid: `${item.uid}-tok-${i}`,
      text: t.text,
      isParticle: t.isParticle,
    }));
    setBank(shuffleArray(rawTokens));
    setSelected([]);
    setCheckState('idle');
    setHintUsed(0);
  };

  useEffect(() => {
    initQuestion(current);
  }, [current?.uid]);

  if (exercises.length === 0) {
    return (
      <EmptyState
        title="Chưa có câu ví dụ phù hợp để ghép"
        description="Chọn chương/bài khác hoặc xóa bộ lọc để luyện ghép câu tiếng Nhật."
        onResetFilters={onResetFilters}
      />
    );
  }

  if (!current) return null;

  const expectedTexts = current.tokens.map((t) => t.text);

  const handleSelectBank = (tok: BankToken) => {
    if (checkState === 'correct') return;
    setCheckState('idle');
    setBank((prev) => prev.filter((t) => t.uid !== tok.uid));
    setSelected((prev) => [...prev, tok]);
  };

  const handleRemoveSelected = (tok: BankToken) => {
    if (checkState === 'correct') return;
    setCheckState('idle');
    setSelected((prev) => prev.filter((t) => t.uid !== tok.uid));
    setBank((prev) => [...prev, tok]);
  };

  const handleClear = () => {
    if (checkState === 'correct') return;
    initQuestion(current);
  };

  const handleHint = () => {
    if (checkState === 'correct') return;
    setCheckState('idle');
    let matchLen = 0;
    while (
      matchLen < selected.length &&
      matchLen < expectedTexts.length &&
      selected[matchLen].text === expectedTexts[matchLen]
    ) {
      matchLen += 1;
    }
    if (matchLen >= expectedTexts.length) return;

    const neededText = expectedTexts[matchLen];
    const kept = selected.slice(0, matchLen);
    const returned = selected.slice(matchLen);
    const pool = [...bank, ...returned];
    const foundIdx = pool.findIndex((t) => t.text === neededText);
    if (foundIdx === -1) return;

    const nextTok = pool[foundIdx];
    const remaining = pool.filter((_, idx) => idx !== foundIdx);
    setSelected([...kept, nextTok]);
    setBank(remaining);
    setHintUsed((h) => h + 1);
  };

  const handleCheck = () => {
    if (selected.length !== expectedTexts.length) {
      setCheckState('wrong');
      return;
    }
    const isOk = selected.every((tok, idx) => tok.text === expectedTexts[idx]);
    setCheckState(isOk ? 'correct' : 'wrong');
    if (isOk) {
      speakJapanese(current.jp);
    }
  };

  const handleNext = () => {
    setIndex((i) => (i + 1) % deck.length);
  };

  const handlePrev = () => {
    setIndex((i) => (i - 1 + deck.length) % deck.length);
  };

  const handleReshuffle = () => {
    setDeck(shuffleArray(exercises));
    setIndex(0);
  };

  const tokenChipStyle = (tok: BankToken, isInAnswer: boolean, idx?: number) => {
    const isParticle = highlightParticles && tok.isParticle;
    if (isInAnswer && checkState === 'correct') {
      return 'bg-emerald-50 border-emerald-400 text-emerald-900';
    }
    if (isInAnswer && checkState === 'wrong' && typeof idx === 'number') {
      const okHere = tok.text === expectedTexts[idx];
      return okHere
        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
        : 'bg-rose-50 border-rose-400 text-rose-800 animate-soft-shake';
    }
    if (isParticle) {
      return 'bg-sky-50 border-sky-200/90 text-sky-800 hover:bg-sky-100/80';
    }
    return 'bg-white border-slate-200 text-slate-800 hover:border-teal-400 hover:bg-teal-50/40';
  };

  const totalExtraCount = words.reduce(
    (sum, w) => sum + (w.extraExamples?.filter((e) => e.tokens.length >= 3).length ?? 0),
    0
  );

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Compact top bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <div className="flex items-center gap-2 tabular-nums">
          <span className="font-semibold text-slate-900">
            Câu {index + 1} / {deck.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {current.chapter ? `C${current.chapter}` : ''}
            {current.lessonNum && current.lessonNum !== 6 ? ` · Bài ${current.lessonNum}` : ''}
            {current.isExtra ? ' · Ví dụ phụ' : ''}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {totalExtraCount > 0 && (
            <button
              type="button"
              onClick={() => setIncludeExtras((v) => !v)}
              className={`min-h-[34px] px-2.5 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap ${
                includeExtras
                  ? 'bg-teal-50 text-teal-700 border border-teal-200/80'
                  : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              Gồm ví dụ phụ (+{totalExtraCount})
            </button>
          )}
          <button
            type="button"
            onClick={() => setHighlightParticles((v) => !v)}
            className={`min-h-[34px] px-2.5 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap ${
              highlightParticles
                ? 'bg-sky-50 text-sky-700 border border-sky-200/80'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            Trợ từ màu
          </button>
          <button
            type="button"
            onClick={() => setShowTargetWord((v) => !v)}
            className={`min-h-[34px] px-2.5 rounded-lg font-medium flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
              showTargetWord
                ? 'bg-teal-50 text-teal-700 border border-teal-200/80'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            {showTargetWord ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Từ khóa</span>
          </button>
        </div>
      </div>

      {/* Prompt Card */}
      <div className="bg-white border border-slate-200/85 rounded-3xl p-5 sm:p-7 space-y-4 shadow-[0_8px_28px_rgba(15,23,42,0.04)]">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-medium text-slate-400">
              Ghép câu tiếng Nhật tự nhiên theo nghĩa sau
            </p>
            <h2 className="text-lg sm:text-xl font-semibold text-slate-900 leading-snug">
              {current.vi}
            </h2>
            {showTargetWord && (
              <p className="text-xs text-slate-500 pt-1">
                Từ trọng tâm:{' '}
                <span className="font-jp font-semibold text-teal-700 text-sm">
                  {current.kanji}
                </span>{' '}
                <span className="font-jp text-slate-500">({current.hira})</span>
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => speakJapanese(current.jp)}
            aria-label="Nghe câu mẫu"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-sky-50 text-sky-700 hover:bg-sky-100 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        {/* Constructed sentence zone */}
        <div
          className={`min-h-[84px] rounded-2xl p-3.5 border-2 border-dashed flex flex-wrap items-center gap-2 transition-colors ${
            checkState === 'correct'
              ? 'bg-emerald-50/40 border-emerald-300'
              : checkState === 'wrong'
              ? 'bg-rose-50/40 border-rose-300'
              : 'bg-slate-50/80 border-slate-200'
          }`}
        >
          {selected.length === 0 ? (
            <span className="text-sm text-slate-400 mx-auto">
              Chạm các thẻ từ và trợ từ bên dưới để ghép câu...
            </span>
          ) : (
            selected.map((tok, idx) => (
              <button
                key={tok.uid}
                type="button"
                onClick={() => handleRemoveSelected(tok)}
                className={`min-h-[42px] px-3.5 rounded-xl border font-jp text-base font-medium transition-all cursor-pointer active:scale-95 ${tokenChipStyle(
                  tok,
                  true,
                  idx
                )}`}
              >
                {tok.text}
              </button>
            ))
          )}
        </div>

        {/* Word bank */}
        <div className="pt-1">
          <p className="text-xs font-medium text-slate-400 mb-2">
            Chọn mảnh ghép ({bank.length} còn lại)
            {highlightParticles ? ' · Thẻ xanh là trợ từ' : ''}
          </p>
          <div className="flex flex-wrap gap-2 min-h-[48px]">
            {bank.map((tok) => (
              <button
                key={tok.uid}
                type="button"
                onClick={() => handleSelectBank(tok)}
                className={`min-h-[44px] px-3.5 rounded-xl border font-jp text-base font-medium transition-all cursor-pointer active:scale-95 ${tokenChipStyle(
                  tok,
                  false
                )}`}
              >
                {tok.text}
              </button>
            ))}
          </div>
        </div>

        {/* Action controls */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={handleHint}
            disabled={checkState === 'correct'}
            className="min-h-[44px] px-3 rounded-xl bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-default"
          >
            <Lightbulb className="w-4 h-4" />
            <span>Gợi ý{hintUsed > 0 ? ` (${hintUsed})` : ''}</span>
          </button>

          <button
            type="button"
            onClick={() => speakJapanese(current.jp)}
            className="min-h-[44px] px-3 rounded-xl bg-sky-50 text-sky-700 hover:bg-sky-100 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>Phát âm</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={selected.length === 0 || checkState === 'correct'}
            className="min-h-[44px] px-3 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200/80 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-default"
          >
            <Trash2 className="w-4 h-4" />
            <span>Xóa hết</span>
          </button>

          <button
            type="button"
            onClick={checkState === 'correct' ? handleNext : handleCheck}
            className={`min-h-[44px] px-3 rounded-xl text-white text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              checkState === 'correct'
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-teal-600 hover:bg-teal-700'
            }`}
          >
            {checkState === 'correct' ? (
              <>
                <span>Câu tiếp</span>
                <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Kiểm tra</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Feedback panel */}
      {checkState !== 'idle' && (
        <div
          className={`rounded-2xl p-4 border animate-gentle-in flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            checkState === 'correct'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="space-y-1 min-w-0">
            <p className="text-sm font-semibold">
              {checkState === 'correct'
                ? 'Ghép câu chính xác!'
                : selected.length !== expectedTexts.length
                ? 'Bạn chưa ghép đủ hết các thẻ trong câu.'
                : 'Thứ tự chưa chính xác — các thẻ màu đỏ cần đổi vị trí.'}
            </p>
            {checkState === 'correct' ? (
              <p className="font-jp text-sm text-emerald-800">{current.jp}</p>
            ) : (
              <p className="text-xs text-rose-700">
                Mẹo: Nhấn &quot;Gợi ý&quot; để đặt đúng thẻ kế tiếp.
              </p>
            )}
          </div>
          {checkState === 'wrong' && (
            <button
              type="button"
              onClick={handleClear}
              className="min-h-[40px] px-3.5 rounded-xl bg-white border border-rose-200 text-rose-700 hover:bg-rose-100/60 text-xs font-medium flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Xếp lại</span>
            </button>
          )}
        </div>
      )}

      {/* Navigation bar */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5">
        <button
          type="button"
          onClick={handlePrev}
          className="min-h-[44px] px-4 rounded-xl bg-white border border-slate-200/90 text-slate-700 hover:bg-slate-50 text-sm font-medium flex items-center justify-center gap-1 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Câu trước</span>
        </button>
        <button
          type="button"
          onClick={handleReshuffle}
          className="min-h-[44px] px-3.5 rounded-xl bg-white border border-slate-200/90 text-slate-600 hover:bg-slate-50 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>Trộn câu</span>
        </button>
        <button
          type="button"
          onClick={handleNext}
          className="min-h-[44px] px-4 rounded-xl bg-white border border-slate-200/90 text-slate-700 hover:bg-slate-50 text-sm font-medium flex items-center justify-center gap-1 cursor-pointer"
        >
          <span>Câu sau</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
