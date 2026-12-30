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
  Star,
  Lock,
} from 'lucide-react';
import { SentenceToken, VocabItem } from '../../types';
import { shuffleArray } from '../../data/vocabData';
import { speakJapanese } from '../../utils/tts';
import { buildStarChunks, DISTRACTOR_PARTICLES } from '../../utils/japaneseMatch';
import { EmptyState } from '../EmptyState';

interface SentenceBuilderModeProps {
  words: VocabItem[];
  onWordResult?: (wordId: string, isCorrect: boolean, source: string) => void;
  onResetFilters: () => void;
}

type Difficulty = 'easy' | 'medium' | 'hard';
type BuildFormat = 'full' | 'star';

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
  isDistractor?: boolean;
}

interface StarChallenge {
  prefix: string;
  chunks: string[];
  suffix: string;
  starIndex: number;
  options: { uid: string; text: string }[];
}

const DIFFICULTIES: { id: Difficulty; label: string; distractors: number }[] = [
  { id: 'easy', label: 'Dễ', distractors: 0 },
  { id: 'medium', label: 'Vừa', distractors: 2 },
  { id: 'hard', label: 'Khó', distractors: 3 },
];

export const SentenceBuilderMode: React.FC<SentenceBuilderModeProps> = ({
  words,
  onWordResult,
  onResetFilters,
}) => {
  const [format, setFormat] = useState<BuildFormat>('full');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [includeExtras, setIncludeExtras] = useState(true);
  const [deck, setDeck] = useState<SentenceExercise[]>([]);
  const [index, setIndex] = useState(0);

  // Full sentence builder state
  const [bank, setBank] = useState<BankToken[]>([]);
  const [selected, setSelected] = useState<BankToken[]>([]);
  const [checkState, setCheckState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [highlightParticles, setHighlightParticles] = useState(false);
  const [showTargetWord, setShowTargetWord] = useState(false);
  const [showViMeaning, setShowViMeaning] = useState(true);
  const [hintUsed, setHintUsed] = useState(0);

  // JLPT N2 ★-slot format state
  const [starData, setStarData] = useState<StarChallenge | null>(null);
  const [starOrder, setStarOrder] = useState<({ uid: string; text: string } | null)[]>([
    null,
    null,
    null,
    null,
  ]);
  const [starPickedAnswer, setStarPickedAnswer] = useState<string | null>(null);
  const [starResult, setStarResult] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Apply difficulty presets when user switches Dễ / Vừa / Khó
  const handleSelectDifficulty = (d: Difficulty) => {
    setDifficulty(d);
    if (d === 'easy') {
      setHighlightParticles(true);
      setShowTargetWord(true);
      setShowViMeaning(true);
    } else if (d === 'medium') {
      setHighlightParticles(false);
      setShowTargetWord(false);
      setShowViMeaning(true);
    } else {
      setHighlightParticles(false);
      setShowTargetWord(false);
      setShowViMeaning(false);
    }
  };

  const exercises = useMemo<SentenceExercise[]>(() => {
    const list: SentenceExercise[] = [];
    words.forEach((w) => {
      if (w.tokens && (format === 'star' ? w.tokens.length >= 5 && Boolean(buildStarChunks(w.tokens)) : w.tokens.length >= 3)) {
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
          if (ex.tokens && (format === 'star' ? ex.tokens.length >= 5 && Boolean(buildStarChunks(ex.tokens)) : ex.tokens.length >= 3)) {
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
  }, [words, includeExtras, format]);

  const sig = useMemo(
    () => `${words.map((w) => w.id).join(',')}|${includeExtras}|${format}`,
    [words, includeExtras, format]
  );

  useEffect(() => {
    const shuffled = shuffleArray(exercises);
    setDeck(shuffled);
    setIndex(0);
  }, [sig]);

  const current = deck[index];
  const distractorCount =
    DIFFICULTIES.find((d) => d.id === difficulty)?.distractors ?? 0;

  const initFullQuestion = (item?: SentenceExercise) => {
    if (!item) return;
    const rawTokens: BankToken[] = item.tokens.map((t: SentenceToken, i: number) => ({
      uid: `${item.uid}-tok-${i}`,
      text: t.text,
      isParticle: t.isParticle,
    }));

    const extras: BankToken[] = [];
    if (distractorCount > 0) {
      const existingTexts = new Set(item.tokens.map((t) => t.text));
      const candidateParticles = shuffleArray(
        DISTRACTOR_PARTICLES.filter((p) => !existingTexts.has(p))
      );
      const particleSlots = difficulty === 'hard' ? 2 : 1;
      for (let i = 0; i < Math.min(particleSlots, candidateParticles.length); i++) {
        extras.push({
          uid: `${item.uid}-dist-p-${i}`,
          text: candidateParticles[i],
          isParticle: true,
          isDistractor: true,
        });
      }
      // Pull random word chunk distractors from neighbor exercises
      let tries = 0;
      while (extras.length < distractorCount && tries < 25 && deck.length > 1) {
        tries += 1;
        const other = deck[Math.floor(Math.random() * deck.length)];
        if (!other || other.uid === item.uid) continue;
        const nonParticle = other.tokens.filter((t) => !t.isParticle && t.text.length >= 2);
        const pick = nonParticle[Math.floor(Math.random() * nonParticle.length)];
        if (pick && !existingTexts.has(pick.text) && !extras.some((e) => e.text === pick.text)) {
          extras.push({
            uid: `${item.uid}-dist-w-${extras.length}`,
            text: pick.text,
            isParticle: false,
            isDistractor: true,
          });
        }
      }
    }

    setBank(shuffleArray([...rawTokens, ...extras]));
    setSelected([]);
    setCheckState('idle');
    setHintUsed(0);
  };

  const initStarQuestion = (item?: SentenceExercise) => {
    if (!item) {
      setStarData(null);
      return;
    }
    const built = buildStarChunks(item.tokens);
    if (!built) {
      setStarData(null);
      return;
    }
    const options = shuffleArray(
      built.chunks.map((text, i) => ({ uid: `${item.uid}-sc-${i}`, text }))
    );
    setStarData({
      prefix: built.prefix,
      chunks: built.chunks,
      suffix: built.suffix,
      starIndex: built.starIndex,
      options,
    });
    setStarOrder([null, null, null, null]);
    setStarPickedAnswer(null);
    setStarResult('idle');
  };

  useEffect(() => {
    if (format === 'full') {
      initFullQuestion(current);
    } else {
      initStarQuestion(current);
    }
  }, [current?.uid, difficulty, format]);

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
  const canListenBeforeCheck =
    difficulty !== 'hard' ||
    (format === 'full' ? checkState === 'correct' : starResult === 'correct');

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
    if (format === 'full') {
      if (checkState === 'correct') return;
      initFullQuestion(current);
    } else {
      if (starResult === 'correct') return;
      setStarOrder([null, null, null, null]);
      setStarPickedAnswer(null);
      setStarResult('idle');
    }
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
    // Prefer real matching token over distractor when identical text exists
    const foundIdx = pool.findIndex((t) => t.text === neededText && !t.isDistractor);
    const idx = foundIdx !== -1 ? foundIdx : pool.findIndex((t) => t.text === neededText);
    if (idx === -1) return;

    const nextTok = pool[idx];
    const remaining = pool.filter((_, i) => i !== idx);
    setSelected([...kept, nextTok]);
    setBank(remaining);
    setHintUsed((h) => h + 1);
  };

  const handleCheckFull = () => {
    if (selected.length !== expectedTexts.length) {
      setCheckState('wrong');
      onWordResult?.(current.wordId, false, 'Ghép câu');
      return;
    }
    const isOk = selected.every((tok, idx) => tok.text === expectedTexts[idx]);
    setCheckState(isOk ? 'correct' : 'wrong');
    onWordResult?.(current.wordId, isOk, 'Ghép câu');
    if (isOk) {
      speakJapanese(current.jp);
    }
  };

  // Star-slot interactions
  const handlePlaceStarOption = (opt: { uid: string; text: string }) => {
    if (!starData || starResult === 'correct') return;
    setStarResult('idle');
    const existingIdx = starOrder.findIndex((s) => s?.uid === opt.uid);
    if (existingIdx !== -1) {
      const next = [...starOrder];
      next[existingIdx] = null;
      setStarOrder(next);
      return;
    }
    const emptyIdx = starOrder.findIndex((s) => s === null);
    if (emptyIdx === -1) return;
    const next = [...starOrder];
    next[emptyIdx] = opt;
    setStarOrder(next);
    if (emptyIdx === starData.starIndex) {
      setStarPickedAnswer(opt.text);
    }
  };

  const handleRemoveStarSlot = (slotIdx: number) => {
    if (starResult === 'correct') return;
    setStarResult('idle');
    const next = [...starOrder];
    next[slotIdx] = null;
    setStarOrder(next);
  };

  const handleCheckStar = () => {
    if (!starData) return;
    const allFilled = starOrder.every((s) => s !== null);
    if (!allFilled) {
      setStarResult('wrong');
      onWordResult?.(current.wordId, false, 'Câu ★');
      return;
    }
    const ok = starOrder.every((s, i) => s && s.text === starData.chunks[i]);
    setStarResult(ok ? 'correct' : 'wrong');
    onWordResult?.(current.wordId, ok, 'Câu ★');
    if (ok) {
      speakJapanese(current.jp);
    }
  };

  const handleNext = () => setIndex((i) => (i + 1) % deck.length);
  const handlePrev = () => setIndex((i) => (i - 1 + deck.length) % deck.length);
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
    (sum, w) =>
      sum +
      (w.extraExamples?.filter((e) => e.tokens.length >= (format === 'star' ? 4 : 3)).length ??
        0),
    0
  );

  const isSolved = format === 'full' ? checkState === 'correct' : starResult === 'correct';

  return (
    <div className="max-w-2xl mx-auto space-y-2">
      {/* Slim top meta + inline Prev/Next */}
      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 min-h-[32px]">
        <div className="flex items-center gap-2 tabular-nums min-w-0 truncate">
          <span className="font-semibold text-slate-900">
            Câu {index + 1}/{deck.length}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate">
            {current.chapter ? `C${current.chapter}` : ''}
            {current.lessonNum && current.lessonNum !== 6 ? ` · Bài ${current.lessonNum}` : ''}
            {current.isExtra ? ' · Phụ' : ''}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Câu trước"
            className="min-h-[34px] px-2.5 rounded-xl bg-white border border-slate-200/90 text-slate-700 hover:bg-slate-50 text-xs font-medium inline-flex items-center gap-0.5 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Trước</span>
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Câu tiếp"
            className={`min-h-[34px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-0.5 cursor-pointer transition-colors ${
              isSolved
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            <span>{isSolved ? 'Câu tiếp' : 'Sau'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Prompt Card */}
      <div className="bg-white border border-slate-200/85 rounded-2xl p-3.5 sm:p-4 space-y-2.5 shadow-[0_6px_22px_rgba(15,23,42,0.04)]">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-medium text-slate-400">
              {format === 'star'
                ? 'Sắp xếp 4 mảnh vào ô đúng (để tìm đáp án ở vị trí ★)'
                : `Ghép câu tiếng Nhật theo nghĩa sau${
                    distractorCount > 0 ? ` · Có ${distractorCount} thẻ gây nhiễu` : ''
                  }`}
            </p>
            {showViMeaning || isSolved ? (
              <h2 className="text-lg sm:text-xl font-semibold text-slate-900 leading-snug">
                {current.vi}
              </h2>
            ) : (
              <p className="text-sm font-medium text-slate-500 italic py-1">
                Đã ẩn nghĩa tiếng Việt — tự sắp xếp theo cấu trúc tiếng Nhật
              </p>
            )}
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
            disabled={!canListenBeforeCheck}
            onClick={() => speakJapanese(current.jp)}
            aria-label={canListenBeforeCheck ? 'Nghe câu mẫu' : 'Khóa nghe ở mức Khó'}
            title={canListenBeforeCheck ? 'Nghe câu mẫu' : 'Mức Khó: hoàn thành câu để mở audio'}
            className={`min-w-[42px] min-h-[42px] rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              canListenBeforeCheck
                ? 'bg-sky-50 text-sky-700 hover:bg-sky-100 cursor-pointer'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            {canListenBeforeCheck ? (
              <Volume2 className="w-5 h-5" />
            ) : (
              <Lock className="w-4 h-4" />
            )}
          </button>
        </div>

        {format === 'full' ? (
          <>
            {/* Constructed sentence zone */}
            <div
              className={`min-h-[80px] rounded-2xl p-3 border-2 border-dashed flex flex-wrap items-center gap-2 transition-colors ${
                checkState === 'correct'
                  ? 'bg-emerald-50/40 border-emerald-300'
                  : checkState === 'wrong'
                  ? 'bg-rose-50/40 border-rose-300'
                  : 'bg-slate-50/80 border-slate-200'
              }`}
            >
              {selected.length === 0 ? (
                <span className="text-sm text-slate-400 mx-auto">
                  Chạm các thẻ bên dưới để ghép câu ({expectedTexts.length} thẻ cần dùng)...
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
            <div className="pt-0.5">
              <p className="text-xs font-medium text-slate-400 mb-2 tabular-nums">
                Đã chọn {selected.length}/{expectedTexts.length} thẻ
                {distractorCount > 0 ? ` · Khay có ${bank.length} thẻ (gồm bẫy)` : ''}
                {highlightParticles ? ' · Xanh = trợ từ' : ''}
              </p>
              <div className="flex flex-wrap gap-2 min-h-[46px]">
                {bank.map((tok) => (
                  <button
                    key={tok.uid}
                    type="button"
                    onClick={() => handleSelectBank(tok)}
                    className={`min-h-[42px] px-3.5 rounded-xl border font-jp text-base font-medium transition-all cursor-pointer active:scale-95 ${tokenChipStyle(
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
                className="min-h-[42px] px-3 rounded-xl bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-default"
              >
                <Lightbulb className="w-4 h-4" />
                <span>Gợi ý{hintUsed > 0 ? ` (${hintUsed})` : ''}</span>
              </button>

              <button
                type="button"
                disabled={!canListenBeforeCheck}
                onClick={() => speakJapanese(current.jp)}
                className={`min-h-[42px] px-3 rounded-xl text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-colors ${
                  canListenBeforeCheck
                    ? 'bg-sky-50 text-sky-700 hover:bg-sky-100 cursor-pointer'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                {canListenBeforeCheck ? <Volume2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                <span>Phát âm</span>
              </button>

              <button
                type="button"
                onClick={handleClear}
                disabled={selected.length === 0 || checkState === 'correct'}
                className="min-h-[42px] px-3 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200/80 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-default"
              >
                <Trash2 className="w-4 h-4" />
                <span>Xóa hết</span>
              </button>

              <button
                type="button"
                onClick={checkState === 'correct' ? handleNext : handleCheckFull}
                className={`min-h-[42px] px-3 rounded-xl text-white text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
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
          </>
        ) : (
          /* JLPT N2 ★-slot format */
          starData && (
            <div className="space-y-3">
              <div className="font-jp text-base sm:text-lg leading-loose text-slate-900 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2 py-1">
                {starData.prefix && (
                  <span className="font-medium">{starData.prefix}</span>
                )}
                {starOrder.map((slot, sIdx) => {
                  const isStar = sIdx === starData.starIndex;
                  const isOk =
                    starResult === 'correct' ||
                    (starResult === 'wrong' && slot?.text === starData.chunks[sIdx]);
                  return (
                    <button
                      key={sIdx}
                      type="button"
                      onClick={() => slot && handleRemoveStarSlot(sIdx)}
                      className={`inline-flex items-center justify-center min-w-[54px] sm:min-w-[66px] min-h-[38px] px-2 border-b-2 text-center font-jp text-sm font-semibold transition-all cursor-pointer ${
                        slot
                          ? starResult === 'correct'
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-900 rounded-t-lg'
                            : starResult === 'wrong'
                            ? isOk
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-800 rounded-t-lg'
                              : 'bg-rose-50 border-rose-500 text-rose-900 rounded-t-lg animate-soft-shake'
                            : isStar
                            ? 'bg-amber-50 border-amber-500 text-amber-950 rounded-t-lg'
                            : 'bg-teal-50/70 border-teal-500 text-slate-900 rounded-t-lg'
                          : isStar
                          ? 'bg-amber-50/70 border-amber-400 text-amber-700 rounded-t-lg'
                          : 'border-slate-400 text-slate-300'
                      }`}
                    >
                      <span className="leading-snug break-all">
                        {slot ? (isStar ? `★ ${slot.text}` : slot.text) : isStar ? '★' : '　'}
                      </span>
                    </button>
                  );
                })}
                {starData.suffix && (
                  <span className="font-medium">{starData.suffix}</span>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-400">
                  Chạm 4 mảnh theo đúng thứ tự từ trái sang phải
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {starData.options.map((opt, oi) => {
                    const placedIdx = starOrder.findIndex((s) => s?.uid === opt.uid);
                    return (
                      <button
                        key={opt.uid}
                        type="button"
                        onClick={() => handlePlaceStarOption(opt)}
                        className={`min-h-[46px] px-3.5 py-2 rounded-xl border text-left font-jp text-sm sm:text-base font-medium flex items-center justify-between gap-2 transition-all cursor-pointer ${
                          placedIdx !== -1
                            ? 'bg-slate-100 border-slate-200 text-slate-400'
                            : 'bg-white border-slate-200 text-slate-800 hover:border-teal-400 hover:bg-teal-50/40'
                        }`}
                      >
                        <span>
                          <span className="text-xs font-sans font-semibold text-slate-400 mr-2">
                            {oi + 1}.
                          </span>
                          {opt.text}
                        </span>
                        {placedIdx !== -1 && (
                          <span className="text-[11px] font-sans font-semibold text-teal-600">
                            {placedIdx === starData.starIndex ? '★' : `#${placedIdx + 1}`}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={starResult === 'correct'}
                  className="min-h-[42px] px-3 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200/80 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Xếp lại</span>
                </button>
                <button
                  type="button"
                  disabled={!canListenBeforeCheck}
                  onClick={() => speakJapanese(current.jp)}
                  className={`min-h-[42px] px-3 rounded-xl text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 ${
                    canListenBeforeCheck
                      ? 'bg-sky-50 text-sky-700 hover:bg-sky-100 cursor-pointer'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {canListenBeforeCheck ? <Volume2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                  <span>Nghe</span>
                </button>
                <button
                  type="button"
                  onClick={starResult === 'correct' ? handleNext : handleCheckStar}
                  className={`min-h-[42px] px-3 rounded-xl text-white text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer ${
                    starResult === 'correct'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-teal-600 hover:bg-teal-700'
                  }`}
                >
                  {starResult === 'correct' ? (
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
          )
        )}
      </div>

      {/* Feedback panel */}
      {((format === 'full' && checkState !== 'idle') ||
        (format === 'star' && starResult !== 'idle')) && (
        <div
          className={`rounded-2xl p-3.5 border animate-gentle-in flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            isSolved
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="space-y-1 min-w-0">
            <p className="text-sm font-semibold">
              {isSolved
                ? 'Chính xác!'
                : format === 'star'
                ? 'Thứ tự hoặc ô ★ chưa đúng — thử đổi lại nhé.'
                : selected.length !== expectedTexts.length
                ? `Câu này cần đúng ${expectedTexts.length} thẻ (bạn đang đặt ${selected.length} thẻ).`
                : 'Chưa đúng — các thẻ màu đỏ cần đổi vị trí hoặc bỏ thẻ bẫy.'}
            </p>
            {isSolved && (
              <>
                <p className="font-jp text-sm text-emerald-800">{current.jp}</p>
                {!showViMeaning && (
                  <p className="text-sm text-emerald-900">{current.vi}</p>
                )}
                <p className="text-xs text-emerald-700">
                  Từ trọng tâm: {current.kanji} ({current.hira})
                </p>
              </>
            )}
          </div>
          {!isSolved && (
            <button
              type="button"
              onClick={handleClear}
              className="min-h-[38px] px-3.5 rounded-xl bg-white border border-rose-200 text-rose-700 hover:bg-rose-100/60 text-xs font-medium flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Xếp lại</span>
            </button>
          )}
        </div>
      )}

      {/* Controls moved below playable content */}
      <div className="pt-2 space-y-2.5 border-t border-slate-200/60">
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          <div className="flex items-center p-0.5 bg-slate-200/65 rounded-lg">
            <button
              type="button"
              onClick={() => setFormat('full')}
              className={`min-h-[32px] px-3 rounded-md font-medium cursor-pointer transition-colors whitespace-nowrap ${
                format === 'full' ? 'bg-white text-teal-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              Ghép cả câu
            </button>
            <button
              type="button"
              onClick={() => setFormat('star')}
              className={`min-h-[32px] px-3 rounded-md font-medium flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                format === 'star' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Star className="w-3 h-3" />
              <span>Dạng ★ N2</span>
            </button>
          </div>

          <div className="flex items-center p-0.5 bg-slate-200/65 rounded-lg">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => handleSelectDifficulty(d.id)}
                className={`min-h-[32px] px-2.5 rounded-md font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  difficulty === d.id
                    ? d.id === 'hard'
                      ? 'bg-rose-600 text-white'
                      : d.id === 'medium'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'bg-teal-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
          {totalExtraCount > 0 && (
            <button
              type="button"
              onClick={() => setIncludeExtras((v) => !v)}
              className={`min-h-[32px] px-2.5 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap ${
                includeExtras
                  ? 'bg-teal-50 text-teal-700 border border-teal-200/80'
                  : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              Ví dụ phụ (+{totalExtraCount})
            </button>
          )}
          {format === 'full' && (
            <button
              type="button"
              onClick={() => setHighlightParticles((v) => !v)}
              className={`min-h-[32px] px-2.5 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap ${
                highlightParticles
                  ? 'bg-sky-50 text-sky-700 border border-sky-200/80'
                  : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              Trợ từ màu
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowTargetWord((v) => !v)}
            className={`min-h-[32px] px-2.5 rounded-lg font-medium flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
              showTargetWord
                ? 'bg-teal-50 text-teal-700 border border-teal-200/80'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            {showTargetWord ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Từ khóa</span>
          </button>
          <button
            type="button"
            onClick={() => setShowViMeaning((v) => !v)}
            className={`min-h-[32px] px-2.5 rounded-lg font-medium flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
              showViMeaning
                ? 'bg-teal-50 text-teal-700 border border-teal-200/80'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            {showViMeaning ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Nghĩa Việt</span>
          </button>
          <button
            type="button"
            onClick={handleReshuffle}
            className="min-h-[32px] px-2.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium inline-flex items-center gap-1 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Trộn câu</span>
          </button>
        </div>
      </div>
    </div>
  );
};
