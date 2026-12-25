import React, { useEffect, useMemo, useState } from 'react';
import {
  Volume2,
  Check,
  X,
  RotateCcw,
  ArrowRight,
  Flame,
  Trophy,
  Star,
} from 'lucide-react';
import { VocabItem } from '../../types';
import { shuffleArray } from '../../data/vocabData';
import { speakJapanese } from '../../utils/tts';
import { EmptyState } from '../EmptyState';

interface ClozeModeProps {
  words: VocabItem[];
  allWords: VocabItem[];
  hardSet: Set<string>;
  onToggleHard: (id: string) => void;
  onResetFilters: () => void;
}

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

const KANJI_RE = /[\u4e00-\u9faf\u3005]/;
const HIRA_TAIL_RE = /^[\u3040-\u309f]{0,3}/;

function maskSentence(
  sentence: string,
  kanjiRaw: string,
  hiraRaw: string
): { before: string; blankText: string; after: string } | null {
  if (!sentence) return null;

  const clean = (s: string) =>
    s
      .replace(/[（(][^）)]*[）)]/g, '')
      .replace(/[〜～]/g, '')
      .trim();

  const kanjiForms = kanjiRaw
    .split(/[／/・,、]/)
    .map(clean)
    .filter(Boolean);
  const hiraForms = hiraRaw
    .split(/[／/・,、]/)
    .map(clean)
    .filter(Boolean);

  const exactCandidates: string[] = [];
  const stemCandidates: string[] = [];

  for (const form of kanjiForms) {
    exactCandidates.push(form);
    if (form.endsWith('する') && form.length > 2) {
      exactCandidates.push(form.slice(0, -2));
    }
    if (/[なにのと]$/.test(form) && form.length > 2) {
      exactCandidates.push(form.slice(0, -1));
    }
    if (/[うくぐすつぬぶむるい]$/.test(form) && form.length >= 2) {
      const stem = form.slice(0, -1);
      if (KANJI_RE.test(stem) || stem.length >= 2) {
        stemCandidates.push(stem);
      }
    }
    if (/[いくぐすつぬぶむる]$/.test(form) && form.length >= 3) {
      const stem2 = form.slice(0, -2);
      if (KANJI_RE.test(stem2)) {
        stemCandidates.push(stem2);
      }
    }
  }

  for (const form of hiraForms) {
    if (form.length >= 2) {
      exactCandidates.push(form);
    }
    if (form.endsWith('する') && form.length > 3) {
      exactCandidates.push(form.slice(0, -2));
    }
    if (/[うくぐすつぬぶむるい]$/.test(form) && form.length >= 3) {
      stemCandidates.push(form.slice(0, -1));
    }
  }

  // Exact candidates longest-first for clean precision
  const uniqueExact = Array.from(new Set(exactCandidates)).sort((a, b) => b.length - a.length);
  for (const cand of uniqueExact) {
    if (!KANJI_RE.test(cand) && cand.length < 2) continue;
    const idx = sentence.indexOf(cand);
    if (idx !== -1) {
      return {
        before: sentence.slice(0, idx),
        blankText: cand,
        after: sentence.slice(idx + cand.length),
      };
    }
  }

  // Stem candidates with up to 3 trailing kana inflections
  const uniqueStems = Array.from(new Set(stemCandidates)).sort((a, b) => b.length - a.length);
  for (const stem of uniqueStems) {
    const idx = sentence.indexOf(stem);
    if (idx !== -1) {
      const rest = sentence.slice(idx + stem.length);
      const tailMatch = rest.match(HIRA_TAIL_RE);
      const extraLen = tailMatch ? tailMatch[0].length : 0;
      const blankText = sentence.slice(idx, idx + stem.length + extraLen);
      return {
        before: sentence.slice(0, idx),
        blankText,
        after: sentence.slice(idx + blankText.length),
      };
    }
  }

  return null;
}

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
  onResetFilters,
}) => {
  const [includeExtras, setIncludeExtras] = useState(true);
  const [sessionSize, setSessionSize] = useState<number>(20);
  const [showOptionHira, setShowOptionHira] = useState(false);
  const [questions, setQuestions] = useState<ClozeQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [wrongExercises, setWrongExercises] = useState<ClozeExercise[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [reviewingWrong, setReviewingWrong] = useState(false);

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
    setSelectedId(null);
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
  }, [wordsSig, sessionSize]);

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
  const isAnswered = selectedId !== null;
  const isCorrect = currentQ && selectedId === currentQ.exercise.target.id;

  const handleSelectOption = (option: VocabItem) => {
    if (isAnswered || !currentQ) return;
    setSelectedId(option.id);
    if (option.id === currentQ.exercise.target.id) {
      setScore((s) => s + 1);
      setStreak((prev) => {
        const next = prev + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      setStreak(0);
      setWrongExercises((prev) =>
        prev.some((e) => e.uid === currentQ.exercise.uid) ? prev : [...prev, currentQ.exercise]
      );
    }
    speakJapanese(currentQ.exercise.jp);
  };

  const handleNext = () => {
    if (qIndex + 1 >= questions.length) {
      setIsFinished(true);
    } else {
      setQIndex((i) => i + 1);
      setSelectedId(null);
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

  return (
    <div className="max-w-xl mx-auto space-y-4">
      {/* Compact stats & settings row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <div className="flex items-center gap-2.5 tabular-nums">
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

        <div className="flex items-center gap-1.5 flex-wrap">
          {allExercises.length > 10 && (
            <div className="flex items-center p-0.5 bg-slate-200/60 rounded-lg">
              {SESSION_SIZES.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setSessionSize(s.value)}
                  className={`min-h-[28px] px-2 rounded-md text-[11px] font-medium tabular-nums cursor-pointer transition-colors whitespace-nowrap ${
                    sessionSize === s.value
                      ? 'bg-white text-teal-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setIncludeExtras((v) => !v)}
            className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              includeExtras
                ? 'bg-teal-50 text-teal-700 border border-teal-200/80'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            Ví dụ phụ
          </button>

          <button
            type="button"
            onClick={() => setShowOptionHira((v) => !v)}
            className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              showOptionHira
                ? 'bg-sky-50 text-sky-700 border border-sky-200/80'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            Kèm Hira
          </button>
        </div>
      </div>

      <div className="w-full h-1.5 bg-slate-200/70 rounded-full overflow-hidden">
        <div
          className="h-full bg-teal-500 rounded-full transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Sentence Prompt Card */}
      <div className="bg-white border border-slate-200/85 rounded-3xl p-5 sm:p-7 shadow-[0_8px_28px_rgba(15,23,42,0.04)] space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-400">
            {reviewingWrong ? 'Ôn câu sai · ' : ''}
            Chọn từ phù hợp điền vào chỗ trống
            {exercise.isExtra ? ' · Ví dụ phụ' : ''}
          </span>
          <button
            type="button"
            onClick={() => onToggleHard(exercise.target.id)}
            aria-label="Đánh dấu từ khó"
            className={`min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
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

        <div className="pt-3 border-t border-slate-100 flex items-start justify-between gap-3">
          <p className="text-sm text-slate-600 leading-relaxed">{exercise.vi}</p>
          {isAnswered && (
            <button
              type="button"
              onClick={() => speakJapanese(exercise.jp)}
              aria-label="Nghe cả câu"
              className="min-w-[40px] min-h-[40px] rounded-xl bg-sky-50 text-sky-700 hover:bg-sky-100 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Options */}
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
              className={`min-h-[60px] px-3.5 py-3 rounded-2xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer disabled:cursor-default ${btnStyle}`}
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

      {/* Feedback */}
      {isAnswered && (
        <div
          className={`rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-gentle-in border ${
            isCorrect
              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
              : 'bg-rose-50/80 border-rose-200 text-rose-900'
          }`}
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold">
              {isCorrect ? 'Chính xác!' : 'Chưa đúng rồi'}
              <span className="font-normal text-slate-700 ml-2">
                {exercise.target.kanji} ({exercise.target.hira}) — {exercise.target.meaning}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="min-h-[44px] px-4 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-sm font-medium flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
          >
            <span>{qIndex + 1 >= questions.length ? 'Xem kết quả' : 'Câu tiếp'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
