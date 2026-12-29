import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  Check,
  X,
  RotateCcw,
  ArrowRight,
  Flame,
  Trophy,
  Star,
  Lightbulb,
  Keyboard,
  Eye,
  EyeOff,
} from 'lucide-react';
import { VocabItem } from '../../types';
import { shuffleArray } from '../../data/vocabData';
import { speakJapanese } from '../../utils/tts';
import { checkWordAnswer, maskSentence } from '../../utils/japaneseMatch';
import { EmptyState } from '../EmptyState';

interface ClozeModeProps {
  words: VocabItem[];
  allWords: VocabItem[];
  hardSet: Set<string>;
  onToggleHard: (id: string) => void;
  onWordResult?: (wordId: string, isCorrect: boolean, source: string) => void;
  onResetFilters: () => void;
}

type InputStyle = 'mcq' | 'type';

interface ClozeExercise {
  uid: string;
  target: VocabItem;
  jp: string;
  vi: string;
  before: string;
  blankText: string;
  after: string;
  isExtra: boolean;
}

interface ClozeQuestion {
  exercise: ClozeExercise;
  options: VocabItem[];
}

const SESSION_SIZES: { value: number; label: string }[] = [
  { value: 10, label: '10' },
  { value: 20, label: '20' },
  { value: 30, label: '30' },
  { value: 0, label: 'Tất cả' },
];

function buildClozeQuestions(
  exercises: ClozeExercise[],
  fallbackPool: VocabItem[],
  limit = 0
): ClozeQuestion[] {
  const shuffled = shuffleArray(exercises);
  const pickedEx = limit > 0 && shuffled.length > limit ? shuffled.slice(0, limit) : shuffled;
  const n = fallbackPool.length;

  return pickedEx.map((ex) => {
    const picked: VocabItem[] = [];
    const seen = new Set<string>([ex.target.id]);
    let tries = 0;
    const maxTries = Math.min(n * 3, 60);

    while (picked.length < 3 && tries < maxTries && n > 1) {
      tries += 1;
      const c = fallbackPool[Math.floor(Math.random() * n)];
      if (!c || seen.has(c.id)) continue;
      seen.add(c.id);
      if (
        c.kanji !== ex.target.kanji &&
        !picked.some((p) => p.kanji === c.kanji)
      ) {
        picked.push(c);
      }
    }

    if (picked.length < 3 && n > 1) {
      for (let i = 0; i < n && picked.length < 3; i += 1) {
        const c = fallbackPool[i];
        if (c && c.id !== ex.target.id && !picked.some((p) => p.id === c.id)) {
          picked.push(c);
        }
      }
    }

    return {
      exercise: ex,
      options: shuffleArray([ex.target, ...picked]),
    };
  });
}

export const ClozeMode: React.FC<ClozeModeProps> = ({
  words,
  allWords,
  hardSet,
  onToggleHard,
  onWordResult,
  onResetFilters,
}) => {
  const [inputStyle, setInputStyle] = useState<InputStyle>('mcq');
  const [includeExtras, setIncludeExtras] = useState(true);
  const [sessionSize, setSessionSize] = useState<number>(20);
  const [showOptionHira, setShowOptionHira] = useState(false);
  const [showViMeaning, setShowViMeaning] = useState(true);
  const [questions, setQuestions] = useState<ClozeQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [typedValue, setTypedValue] = useState('');
  const [typedStatus, setTypedStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [hintLevel, setHintLevel] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [wrongExercises, setWrongExercises] = useState<ClozeExercise[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [reviewingWrong, setReviewingWrong] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const allExercises = useMemo<ClozeExercise[]>(() => {
    const out: ClozeExercise[] = [];
    for (const w of words) {
      if (w.exampleJp && w.exampleVi) {
        const masked = maskSentence(w.exampleJp, w.kanji, w.hira);
        if (masked) {
          out.push({
            uid: `${w.id}-main`,
            target: w,
            jp: w.exampleJp,
            vi: w.exampleVi,
            before: masked.before,
            blankText: masked.blankText,
            after: masked.after,
            isExtra: false,
          });
        }
      }
      if (includeExtras && w.extraExamples && w.extraExamples.length > 0) {
        w.extraExamples.forEach((ex, i) => {
          if (!ex.jp || !ex.vi) return;
          const masked = maskSentence(ex.jp, w.kanji, w.hira);
          if (masked) {
            out.push({
              uid: `${w.id}-ext-${i}`,
              target: w,
              jp: ex.jp,
              vi: ex.vi,
              before: masked.before,
              blankText: masked.blankText,
              after: masked.after,
              isExtra: true,
            });
          }
        });
      }
    }
    return out;
  }, [words, includeExtras]);

  const wordsSig = useMemo(
    () => `${words.length}-${words[0]?.id ?? ''}-${words[words.length - 1]?.id ?? ''}-${includeExtras}`,
    [words, includeExtras]
  );

  const resetQuestionInputs = () => {
    setSelectedId(null);
    setTypedValue('');
    setTypedStatus('idle');
    setHintLevel(0);
  };

  const startSession = (
    source: ClozeExercise[],
    isWrongReview = false,
    limitOverride?: number
  ) => {
    const distractorPool = words.length >= 4 ? words : allWords;
    const limit = isWrongReview ? 0 : limitOverride ?? sessionSize;
    const built = buildClozeQuestions(source, distractorPool, limit);
    setQuestions(built);
    setQIndex(0);
    resetQuestionInputs();
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setWrongExercises([]);
    setIsFinished(false);
    setReviewingWrong(isWrongReview);
  };

  useEffect(() => {
    if (allExercises.length > 0) {
      startSession(allExercises, false, sessionSize);
    } else {
      setQuestions([]);
    }
  }, [wordsSig, sessionSize, inputStyle]);

  useEffect(() => {
    if (inputStyle === 'type' && typedStatus === 'idle' && !isFinished) {
      inputRef.current?.focus();
    }
  }, [qIndex, inputStyle, typedStatus, isFinished]);

  if (allExercises.length === 0) {
    return (
      <EmptyState
        title="Chưa có câu ví dụ phù hợp để điền từ"
        description="Hãy chọn chương/bài khác hoặc xóa bộ lọc để luyện điền từ vào chỗ trống."
        onResetFilters={onResetFilters}
      />
    );
  }

  const currentQ = questions[qIndex];
  const isAnswered = inputStyle === 'mcq' ? selectedId !== null : typedStatus !== 'idle';
  const isCorrect =
    inputStyle === 'mcq'
      ? currentQ && selectedId === currentQ.exercise.target.id
      : typedStatus === 'correct';

  const recordOutcome = (ok: boolean, exercise: ClozeExercise) => {
    if (ok) {
      setScore((s) => s + 1);
      setStreak((prev) => {
        const next = prev + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      setStreak(0);
      setWrongExercises((prev) =>
        prev.some((e) => e.uid === exercise.uid) ? prev : [...prev, exercise]
      );
    }
    onWordResult?.(exercise.target.id, ok, 'Điền trống');
    speakJapanese(exercise.jp);
  };

  const handleSelectOption = (option: VocabItem) => {
    if (isAnswered || !currentQ) return;
    setSelectedId(option.id);
    recordOutcome(option.id === currentQ.exercise.target.id, currentQ.exercise);
  };

  const handleSubmitTyped = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentQ || typedStatus !== 'idle') return;
    if (!typedValue.trim()) return;
    const res = checkWordAnswer(
      typedValue,
      currentQ.exercise.target,
      currentQ.exercise.blankText
    );
    setTypedStatus(res.isCorrect ? 'correct' : 'wrong');
    recordOutcome(res.isCorrect, currentQ.exercise);
  };

  const handleRevealGiveUp = () => {
    if (!currentQ || typedStatus !== 'idle') return;
    setTypedStatus('wrong');
    recordOutcome(false, currentQ.exercise);
  };

  const handleNext = () => {
    if (qIndex + 1 >= questions.length) {
      setIsFinished(true);
    } else {
      setQIndex((i) => i + 1);
      resetQuestionInputs();
    }
  };

  if (isFinished) {
    const accuracy = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
    return (
      <div className="max-w-lg mx-auto bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 text-center animate-gentle-in">
        <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto mb-4">
          <Trophy className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          {reviewingWrong ? 'Hoàn thành ôn lại câu sai' : 'Hoàn thành điền từ theo ngữ cảnh'}
        </h2>
        <div className="grid grid-cols-3 gap-3 my-6 py-4 border-y border-slate-100">
          <div>
            <p className="text-2xl font-bold text-teal-700 tabular-nums">
              {score}/{questions.length}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Điểm số</p>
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
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          {wrongExercises.length > 0 && (
            <button
              type="button"
              onClick={() => startSession(wrongExercises, true)}
              className="w-full sm:w-auto min-h-[46px] px-5 rounded-xl bg-amber-500 text-white hover:bg-amber-600 text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Ôn lại câu sai ({wrongExercises.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => startSession(allExercises, false, sessionSize)}
            className="w-full sm:w-auto min-h-[46px] px-5 rounded-xl bg-teal-600 text-white hover:bg-teal-700 text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Làm lượt mới</span>
          </button>
        </div>

        {wrongExercises.length > 0 && (
          <div className="mt-6 text-left pt-4 border-t border-slate-100 space-y-2">
            <p className="text-xs font-semibold text-slate-500">Các câu cần xem lại</p>
            {wrongExercises.map((ex) => (
              <div
                key={ex.uid}
                className="flex items-start justify-between gap-3 py-2 border-b border-slate-100 last:border-b-0"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="font-jp text-sm text-slate-900">
                    {ex.before}
                    <span className="font-semibold text-teal-700">{ex.blankText}</span>
                    {ex.after}
                  </p>
                  <p className="text-xs text-slate-500">
                    {ex.target.kanji} ({ex.target.hira}) — {ex.target.meaning}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese(ex.jp)}
                  aria-label="Nghe câu ví dụ"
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

  if (!currentQ) return null;
  const { exercise } = currentQ;
  const progressPct = ((qIndex + (isAnswered ? 1 : 0)) / questions.length) * 100;
  const hiraHint = exercise.target.hira || exercise.target.kanji;

  return (
    <div className="max-w-xl mx-auto space-y-3">
      {/* Slim top stats & inline Next button */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-600 min-h-[36px]">
          <div className="flex items-center gap-2 tabular-nums">
            <span className="font-semibold text-slate-900">
              Câu {qIndex + 1}/{questions.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>Điểm: {score}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-amber-600 font-medium">
              <Flame className="w-3.5 h-3.5" />
              {streak}
            </span>
          </div>

          {isAnswered && (
            <button
              type="button"
              onClick={handleNext}
              className="min-h-[34px] px-3.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold flex items-center justify-center gap-1 shrink-0 cursor-pointer animate-gentle-in"
            >
              <span>{qIndex + 1 >= questions.length ? 'Xem kết quả' : 'Câu tiếp'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="w-full h-1.5 bg-slate-200/70 rounded-full overflow-hidden">
          <div
            className="h-full bg-teal-500 rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Sentence Prompt Card */}
      <div className="bg-white border border-slate-200/85 rounded-3xl p-5 sm:p-6 shadow-[0_8px_28px_rgba(15,23,42,0.04)] space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-400">
            {reviewingWrong ? 'Ôn câu sai · ' : ''}
            {inputStyle === 'type'
              ? 'Gõ từ còn thiếu (chấp nhận Kanji & Hiragana)'
              : 'Chọn từ phù hợp điền vào chỗ trống'}
            {exercise.isExtra ? ' · Ví dụ phụ' : ''}
          </span>
          <button
            type="button"
            onClick={() => onToggleHard(exercise.target.id)}
            aria-label="Đánh dấu từ khó"
            className={`min-w-[34px] min-h-[34px] rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
              hardSet.has(exercise.target.id)
                ? 'bg-amber-50 text-amber-500'
                : 'text-slate-300 hover:text-amber-500 hover:bg-slate-50'
            }`}
          >
            <Star
              className={`w-4 h-4 ${hardSet.has(exercise.target.id) ? 'fill-amber-500' : ''}`}
            />
          </button>
        </div>

        <p className="font-jp text-xl sm:text-2xl font-medium text-slate-900 leading-relaxed">
          {exercise.before}
          {isAnswered ? (
            <span
              className={`inline-block mx-1 px-2 py-0.5 rounded-lg font-semibold ${
                isCorrect
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-900'
              }`}
            >
              {exercise.blankText}
            </span>
          ) : (
            <span className="inline-block mx-1.5 min-w-[76px] border-b-2 border-dashed border-teal-500 text-center text-teal-600 align-baseline">
              （　）
            </span>
          )}
          {exercise.after}
        </p>

        {hintLevel > 0 && !isAnswered && inputStyle === 'type' && (
          <p className="text-xs text-amber-700 bg-amber-50 rounded-xl px-3 py-2 font-jp">
            Gợi ý: {hiraHint.slice(0, hintLevel)}
            {'〇'.repeat(Math.max(0, hiraHint.length - hintLevel))} ({hiraHint.length} ký tự)
          </p>
        )}

        <div className="pt-2.5 border-t border-slate-100 flex items-start justify-between gap-3">
          {showViMeaning || isAnswered ? (
            <p className="text-sm text-slate-600 leading-relaxed">{exercise.vi}</p>
          ) : (
            <p className="text-xs italic text-slate-400 leading-relaxed">
              Đã ẩn nghĩa tiếng Việt — chọn từ dựa vào ngữ cảnh câu
            </p>
          )}
          {isAnswered && (
            <button
              type="button"
              onClick={() => speakJapanese(exercise.jp)}
              aria-label="Nghe cả câu"
              className="min-w-[38px] min-h-[38px] rounded-xl bg-sky-50 text-sky-700 hover:bg-sky-100 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Options OR Typing Input */}
      {inputStyle === 'mcq' ? (
        <div className="grid grid-cols-2 gap-2.5">
          {currentQ.options.map((opt) => {
            const isThisCorrect = opt.id === exercise.target.id;
            const isThisSelected = opt.id === selectedId;

            let btnStyle =
              'bg-white border-slate-200/90 text-slate-800 hover:border-teal-400 hover:bg-teal-50/40';
            if (isAnswered) {
              if (isThisCorrect) {
                btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-900';
              } else if (isThisSelected) {
                btnStyle = 'bg-rose-50 border-rose-500 text-rose-900 animate-soft-shake';
              } else {
                btnStyle = 'bg-slate-50 border-slate-200/60 text-slate-400';
              }
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelectOption(opt)}
                className={`min-h-[56px] px-3.5 py-2.5 rounded-2xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer disabled:cursor-default ${btnStyle}`}
              >
                <div className="min-w-0">
                  <p className="font-jp text-lg font-medium leading-snug truncate">
                    {opt.kanji}
                  </p>
                  {(showOptionHira || isAnswered) && (
                    <p className="font-jp text-xs text-slate-500 truncate">{opt.hira}</p>
                  )}
                </div>
                {isAnswered && isThisCorrect && (
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                )}
                {isAnswered && isThisSelected && !isThisCorrect && (
                  <X className="w-4 h-4 text-rose-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <form onSubmit={handleSubmitTyped} className="space-y-2.5">
          <input
            ref={inputRef}
            type="text"
            value={typedValue}
            disabled={isAnswered}
            onChange={(e) => setTypedValue(e.target.value)}
            placeholder="Nhập Kanji hoặc Hiragana..."
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="w-full h-13 px-4 rounded-2xl bg-white border border-slate-300 font-jp text-lg text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 disabled:bg-slate-50"
          />
          {!isAnswered && (
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setHintLevel((h) => Math.min(hiraHint.length, h + 1))}
                className="min-h-[44px] px-3 rounded-xl bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Lightbulb className="w-4 h-4" />
                <span>Gợi ý</span>
              </button>
              <button
                type="button"
                onClick={handleRevealGiveUp}
                className="min-h-[44px] px-3 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200/80 text-xs sm:text-sm font-medium cursor-pointer"
              >
                Xem đáp án
              </button>
              <button
                type="submit"
                disabled={!typedValue.trim()}
                className="min-h-[44px] px-3 rounded-xl bg-teal-600 text-white hover:bg-teal-700 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45"
              >
                <Check className="w-4 h-4" />
                <span>Kiểm tra</span>
              </button>
            </div>
          )}
        </form>
      )}

      {/* Feedback */}
      {isAnswered && (
        <div
          className={`rounded-2xl p-3.5 animate-gentle-in border ${
            isCorrect
              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
              : 'bg-rose-50/80 border-rose-200 text-rose-900'
          }`}
        >
          <p className="text-sm font-semibold">
            {isCorrect ? 'Chính xác!' : 'Chưa đúng rồi'}
            <span className="font-normal text-slate-700 ml-2">
              {exercise.target.kanji} ({exercise.target.hira}) — {exercise.target.meaning}
            </span>
          </p>
        </div>
      )}

      {/* Controls moved below playable content */}
      <div className="pt-2 space-y-2.5 border-t border-slate-200/60">
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          <div className="flex items-center p-0.5 bg-slate-200/65 rounded-lg">
            <button
              type="button"
              onClick={() => setInputStyle('mcq')}
              className={`min-h-[32px] px-3 rounded-md font-medium cursor-pointer transition-colors whitespace-nowrap ${
                inputStyle === 'mcq' ? 'bg-white text-teal-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              Chọn 4 đáp án
            </button>
            <button
              type="button"
              onClick={() => setInputStyle('type')}
              className={`min-h-[32px] px-3 rounded-md font-medium flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                inputStyle === 'type' ? 'bg-white text-teal-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span>Tự gõ</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowViMeaning((v) => !v)}
            className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
              showViMeaning
                ? 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                : 'bg-amber-50 border border-amber-200/80 text-amber-800'
            }`}
          >
            {showViMeaning ? (
              <Eye className="w-3.5 h-3.5" />
            ) : (
              <EyeOff className="w-3.5 h-3.5" />
            )}
            <span>Nghĩa Việt</span>
          </button>

          {inputStyle === 'mcq' && (
            <button
              type="button"
              onClick={() => setShowOptionHira((v) => !v)}
              className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                showOptionHira
                  ? 'bg-sky-50 text-sky-700 border border-sky-200/80'
                  : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              Kèm Hira
            </button>
          )}

          <button
            type="button"
            onClick={() => setIncludeExtras((v) => !v)}
            className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              includeExtras
                ? 'bg-teal-50 text-teal-700 border border-teal-200/80'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            Ví dụ phụ
          </button>
        </div>

        {allExercises.length > 10 && (
          <div className="flex justify-center">
            <div className="flex items-center p-0.5 bg-slate-200/60 rounded-lg">
              {SESSION_SIZES.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setSessionSize(s.value)}
                  className={`min-h-[28px] px-2.5 rounded-md text-[11px] font-medium tabular-nums cursor-pointer transition-colors whitespace-nowrap ${
                    sessionSize === s.value
                      ? 'bg-white text-teal-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {s.label} câu
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
