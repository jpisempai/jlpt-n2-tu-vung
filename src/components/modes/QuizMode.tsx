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
  Headphones,
  Keyboard,
  Lightbulb,
} from 'lucide-react';
import { QuizDirection, VocabItem } from '../../types';
import { shuffleArray } from '../../data/vocabData';
import { speakJapanese } from '../../utils/tts';
import { checkReadingAnswer, expandReadingCandidates } from '../../utils/japaneseMatch';
import { EmptyState } from '../EmptyState';

interface QuizModeProps {
  words: VocabItem[];
  allWords: VocabItem[];
  hardSet: Set<string>;
  initialDirection?: QuizDirection;
  initialReadingStyle?: 'mcq' | 'type';
  onToggleHard: (id: string) => void;
  onWordResult?: (wordId: string, isCorrect: boolean, source: string) => void;
  onResetFilters: () => void;
}

const DIRECTIONS: { id: QuizDirection; label: string }[] = [
  { id: 'jp-vi', label: 'Nhật → Việt' },
  { id: 'listen-vi', label: 'Nghe → Việt' },
  { id: 'vi-jp', label: 'Việt → Nhật' },
  { id: 'kanji-hira', label: 'Kanji → Hira' },
  { id: 'hira-kanji', label: 'Hira → Kanji' },
];

const KANJI_CHAR_RE = /[\u4E00-\u9FFF\u3400-\u4DBF\uF900-\uFAFF々]/;

function hasKanji(word: VocabItem): boolean {
  return KANJI_CHAR_RE.test(word.kanji) && word.kanji.trim() !== word.hira.trim();
}

const SESSION_SIZES: { value: number; label: string }[] = [
  { value: 10, label: '10' },
  { value: 20, label: '20' },
  { value: 30, label: '30' },
  { value: 0, label: 'Tất cả' },
];

interface QuizQuestion {
  target: VocabItem;
  options: VocabItem[];
}

function buildQuestions(
  pool: VocabItem[],
  fallbackPool: VocabItem[],
  limit = 0
): QuizQuestion[] {
  const shuffledPool = shuffleArray(pool);
  const ordered = limit > 0 && shuffledPool.length > limit ? shuffledPool.slice(0, limit) : shuffledPool;
  const distractorSource = pool.length >= 4 ? pool : fallbackPool;
  const n = distractorSource.length;

  return ordered.map((target) => {
    const picked: VocabItem[] = [];
    const seen = new Set<string>([target.id]);
    let attempts = 0;
    const maxAttempts = Math.min(n * 3, 60);

    while (picked.length < 3 && attempts < maxAttempts && n > 1) {
      attempts += 1;
      const c = distractorSource[Math.floor(Math.random() * n)];
      if (!c || seen.has(c.id)) continue;
      seen.add(c.id);
      if (
        !picked.some((p) => p.meaning === c.meaning || p.kanji === c.kanji || p.hira === c.hira) &&
        c.meaning !== target.meaning &&
        c.kanji !== target.kanji &&
        c.hira !== target.hira
      ) {
        picked.push(c);
      }
    }

    if (picked.length < 3 && n > 1) {
      for (let i = 0; i < n && picked.length < 3; i += 1) {
        const c = distractorSource[i];
        if (c && c.id !== target.id && !picked.some((p) => p.id === c.id)) {
          picked.push(c);
        }
      }
    }

    return {
      target,
      options: shuffleArray([target, ...picked]),
    };
  });
}

export const QuizMode: React.FC<QuizModeProps> = ({
  words,
  allWords,
  hardSet,
  initialDirection,
  initialReadingStyle,
  onToggleHard,
  onWordResult,
  onResetFilters,
}) => {
  const [direction, setDirection] = useState<QuizDirection>(initialDirection ?? 'jp-vi');
  const [readingStyle, setReadingStyle] = useState<'mcq' | 'type'>(initialReadingStyle ?? 'mcq');
  const [typedValue, setTypedValue] = useState('');
  const [typedStatus, setTypedStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [hintLevel, setHintLevel] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [sessionSize, setSessionSize] = useState<number>(20);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [wrongItems, setWrongItems] = useState<VocabItem[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [reviewingWrong, setReviewingWrong] = useState(false);

  useEffect(() => {
    if (initialDirection) setDirection(initialDirection);
    if (initialReadingStyle) setReadingStyle(initialReadingStyle);
  }, [initialDirection, initialReadingStyle]);

  const isKanjiMode = direction === 'kanji-hira' || direction === 'hira-kanji';
  const eligibleWords = useMemo(
    () => (isKanjiMode ? words.filter(hasKanji) : words),
    [words, isKanjiMode]
  );
  const eligibleAllWords = useMemo(
    () => (isKanjiMode ? allWords.filter(hasKanji) : allWords),
    [allWords, isKanjiMode]
  );

  const wordsSignature = useMemo(() => words.map((w) => w.id).join(','), [words]);

  const startSession = (source: VocabItem[], isWrongReview = false, limitOverride?: number) => {
    const filteredSource = isKanjiMode ? source.filter(hasKanji) : source;
    const limit = isWrongReview ? 0 : limitOverride ?? sessionSize;
    const built = buildQuestions(filteredSource, eligibleAllWords, limit);
    setQuestions(built);
    setQIndex(0);
    setSelectedId(null);
    setTypedValue('');
    setTypedStatus('idle');
    setHintLevel(0);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setWrongItems([]);
    setIsFinished(false);
    setReviewingWrong(isWrongReview);
  };

  useEffect(() => {
    if (eligibleWords.length > 0) {
      startSession(eligibleWords, false, sessionSize);
    } else {
      setQuestions([]);
    }
  }, [wordsSignature, direction, sessionSize, readingStyle, isKanjiMode]);

  const currentQ = questions[qIndex];
  const isListening = direction === 'listen-vi';
  const isReadingTyping = direction === 'kanji-hira' && readingStyle === 'type';
  const isAnswered = isReadingTyping ? typedStatus !== 'idle' : selectedId !== null;
  const isCorrect = isReadingTyping
    ? typedStatus === 'correct'
    : Boolean(currentQ && selectedId === currentQ.target.id);

  // Focus input when entering a new typing question
  useEffect(() => {
    if (isReadingTyping && typedStatus === 'idle' && !isFinished) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [isReadingTyping, qIndex, typedStatus, isFinished]);

  // Auto speak Japanese prompt (disabled before answering in Kanji→Hira typing so learner recalls reading)
  useEffect(() => {
    if (!currentQ || isFinished || isReadingTyping) return;
    if (!isListening && !autoSpeak) return;
    if (
      direction === 'jp-vi' ||
      direction === 'listen-vi' ||
      direction === 'kanji-hira' ||
      direction === 'hira-kanji'
    ) {
      const t = window.setTimeout(() => {
        speakJapanese(currentQ.target.kanji);
      }, 180);
      return () => clearTimeout(t);
    }
  }, [qIndex, direction, isFinished, autoSpeak, isListening, isReadingTyping, currentQ?.target.id]);

  if (words.length === 0) {
    return <EmptyState onResetFilters={onResetFilters} />;
  }

  const directionBar = (
    <div className="grid grid-cols-6 sm:grid-cols-5 gap-1 p-1 bg-slate-200/60 rounded-xl">
      {DIRECTIONS.map((d, idx) => (
        <button
          key={d.id}
          type="button"
          onClick={() => setDirection(d.id)}
          className={`min-h-[36px] min-w-0 px-1.5 sm:px-2 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap flex items-center justify-center gap-1 transition-colors cursor-pointer ${
            idx < 3 ? 'col-span-2 sm:col-span-1' : 'col-span-3 sm:col-span-1'
          } ${
            direction === d.id
              ? 'bg-white text-teal-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {d.id === 'listen-vi' && (
            <Headphones className="w-3.5 h-3.5 shrink-0 hidden min-[380px]:inline" />
          )}
          <span>{d.label}</span>
        </button>
      ))}
    </div>
  );

  if (eligibleWords.length === 0) {
    return (
      <div className="max-w-xl mx-auto space-y-3">
        <div className="bg-white border border-slate-200/85 rounded-2xl p-6 text-center space-y-3">
          <p className="text-sm font-medium text-slate-700">
            Bộ lọc hiện tại không có từ nào chứa Kanji để kiểm tra {direction === 'kanji-hira' ? 'Kanji → Hira' : 'Hira → Kanji'}.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => setDirection('jp-vi')}
              className="min-h-[40px] px-4 rounded-xl bg-teal-600 text-white hover:bg-teal-700 text-xs font-semibold cursor-pointer"
            >
              Chuyển sang Nhật → Việt
            </button>
            <button
              type="button"
              onClick={onResetFilters}
              className="min-h-[40px] px-4 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200/80 text-xs font-medium cursor-pointer"
            >
              Xóa bộ lọc
            </button>
          </div>
        </div>
        {directionBar}
      </div>
    );
  }

  const handleSelectOption = (option: VocabItem) => {
    if (isAnswered || !currentQ) return;
    setSelectedId(option.id);
    const ok = option.id === currentQ.target.id;
    if (ok) {
      const nextStreak = streak + 1;
      setScore((s) => s + 1);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
    } else {
      setStreak(0);
      setWrongItems((prev) =>
        prev.some((w) => w.id === currentQ.target.id)
          ? prev
          : [...prev, currentQ.target]
      );
    }
    onWordResult?.(
      currentQ.target.id,
      ok,
      isListening ? 'Nghe từ' : 'Quiz'
    );
    if (!isListening) {
      speakJapanese(currentQ.target.kanji);
    }
  };

  const recordTypedResult = (ok: boolean) => {
    if (!currentQ || typedStatus !== 'idle') return;
    setTypedStatus(ok ? 'correct' : 'wrong');
    if (ok) {
      const nextStreak = streak + 1;
      setScore((s) => s + 1);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
    } else {
      setStreak(0);
      setWrongItems((prev) =>
        prev.some((w) => w.id === currentQ.target.id)
          ? prev
          : [...prev, currentQ.target]
      );
    }
    onWordResult?.(currentQ.target.id, ok, 'Quiz tự gõ');
    speakJapanese(currentQ.target.kanji);
  };

  const handleSubmitTyped = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!currentQ || typedStatus !== 'idle' || !typedValue.trim()) return;
    const ok = checkReadingAnswer(typedValue, currentQ.target.hira);
    recordTypedResult(ok);
  };

  const handleGiveUpTyped = () => {
    if (!currentQ || typedStatus !== 'idle') return;
    recordTypedResult(false);
  };

  const handleNext = () => {
    if (qIndex + 1 >= questions.length) {
      setIsFinished(true);
    } else {
      setQIndex((i) => i + 1);
      setSelectedId(null);
      setTypedValue('');
      setTypedStatus('idle');
      setHintLevel(0);
    }
  };

  const renderOptionLabel = (item: VocabItem) => {
    switch (direction) {
      case 'jp-vi':
      case 'listen-vi':
        return { main: item.meaning, sub: '', isJp: false };
      case 'vi-jp':
        return { main: item.kanji, sub: item.hira, isJp: true };
      case 'kanji-hira':
        return { main: item.hira, sub: '', isJp: true };
      case 'hira-kanji':
        return { main: item.kanji, sub: '', isJp: true };
    }
  };

  const renderPrompt = (target: VocabItem) => {
    switch (direction) {
      case 'jp-vi':
        return { label: 'Chọn nghĩa tiếng Việt đúng', main: target.kanji, sub: target.hira, isJp: true };
      case 'listen-vi':
        return { label: 'Nghe phát âm và chọn nghĩa tiếng Việt đúng', main: target.kanji, sub: target.hira, isJp: true };
      case 'vi-jp':
        return {
          label: 'Chọn từ tiếng Nhật tương ứng',
          main: target.meaning,
          sub: target.hanViet ? `Hán Việt: ${target.hanViet}` : '',
          isJp: false,
        };
      case 'kanji-hira':
        return {
          label: isReadingTyping ? 'Gõ cách đọc Hiragana đúng' : 'Chọn cách đọc Hiragana đúng',
          main: target.kanji,
          sub: isReadingTyping ? target.meaning : '',
          isJp: true,
        };
      case 'hira-kanji':
        return { label: 'Chọn chữ Kanji tương ứng', main: target.hira, sub: target.meaning, isJp: true };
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
          {reviewingWrong ? 'Hoàn thành ôn lại câu sai' : 'Hoàn thành bài kiểm tra'}
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Chiều hỏi: {DIRECTIONS.find((d) => d.id === direction)?.label}
        </p>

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
          {wrongItems.length > 0 && (
            <button
              type="button"
              onClick={() => startSession(wrongItems, true)}
              className="w-full sm:w-auto min-h-[46px] px-5 rounded-xl bg-amber-500 text-white hover:bg-amber-600 text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Ôn lại câu sai ({wrongItems.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => startSession(eligibleWords, false, sessionSize)}
            className="w-full sm:w-auto min-h-[46px] px-5 rounded-xl bg-teal-600 text-white hover:bg-teal-700 text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Làm bài mới</span>
          </button>
        </div>

        {wrongItems.length > 0 && (
          <div className="mt-6 text-left pt-4 border-t border-slate-100 space-y-2">
            <p className="text-xs font-semibold text-slate-500">Các từ cần xem lại</p>
            {wrongItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-b-0"
              >
                <div className="min-w-0">
                  <span className="font-jp font-semibold text-slate-900 mr-2">{item.kanji}</span>
                  <span className="font-jp text-xs text-slate-500">{item.hira}</span>
                  <p className="text-xs text-slate-600 truncate">{item.meaning}</p>
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese(item.kanji)}
                  aria-label={`Nghe ${item.kanji}`}
                  className="min-w-[38px] min-h-[38px] rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center shrink-0 cursor-pointer"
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
  const prompt = renderPrompt(currentQ.target);
  const progressPct = ((qIndex + (isAnswered ? 1 : 0)) / questions.length) * 100;

  return (
    <div className="max-w-xl mx-auto space-y-2">
      {/* Slim top stats & inline Next button */}
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-600 min-h-[32px]">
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

      {/* Question Card */}
      <div className="bg-white border border-slate-200/85 rounded-2xl p-3.5 sm:p-5 shadow-[0_6px_22px_rgba(15,23,42,0.04)] text-center">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-medium text-slate-400">
            {reviewingWrong ? 'Ôn câu sai · ' : ''}
            {prompt.label}
          </span>
          <button
            type="button"
            onClick={() => onToggleHard(currentQ.target.id)}
            aria-label="Đánh dấu từ khó"
            className={`min-w-[34px] min-h-[34px] rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
              hardSet.has(currentQ.target.id)
                ? 'bg-amber-50 text-amber-500'
                : 'text-slate-300 hover:text-amber-500 hover:bg-slate-50'
            }`}
          >
            <Star className={`w-4 h-4 ${hardSet.has(currentQ.target.id) ? 'fill-amber-500' : ''}`} />
          </button>
        </div>

        {isListening && !isAnswered ? (
          <div className="py-2 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => speakJapanese(currentQ.target.kanji)}
              aria-label="Phát lại âm thanh"
              className="w-18 h-18 rounded-full bg-sky-50 border border-sky-200 text-sky-700 hover:bg-sky-100 active:scale-95 flex items-center justify-center transition-all cursor-pointer shadow-xs"
            >
              <Volume2 className="w-8 h-8" />
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speakJapanese(currentQ.target.kanji)}
                className="min-h-[38px] px-4 rounded-xl bg-sky-600 text-white hover:bg-sky-700 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>Nghe lại</span>
              </button>
              <button
                type="button"
                onClick={() => speakJapanese(currentQ.target.kanji, { rate: 0.72 })}
                className="min-h-[38px] px-3.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200/80 text-xs font-medium transition-colors cursor-pointer"
              >
                Chậm 0.7x
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Mặt chữ sẽ hiện sau khi bạn chọn đáp án
            </p>
          </div>
        ) : (
          <>
            <p
              className={`font-semibold text-slate-900 leading-tight ${
                prompt.isJp ? 'font-jp text-3xl sm:text-5xl' : 'text-xl sm:text-3xl'
              }`}
            >
              {prompt.main}
            </p>

            {prompt.sub && (
              <p
                className={`mt-1 text-xs sm:text-sm text-slate-500 ${
                  prompt.isJp && (direction === 'jp-vi' || direction === 'listen-vi')
                    ? 'font-jp'
                    : ''
                }`}
              >
                {direction === 'jp-vi' && !isAnswered ? '' : prompt.sub}
              </p>
            )}

            <div className="mt-2.5 flex justify-center gap-2">
              {(!isReadingTyping || isAnswered) && (
                <button
                  type="button"
                  onClick={() => speakJapanese(currentQ.target.kanji)}
                  className="min-h-[38px] px-4 rounded-xl bg-sky-50 text-sky-700 hover:bg-sky-100/80 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Nghe phát âm</span>
                </button>
              )}
              {isReadingTyping && !isAnswered && (
                <button
                  type="button"
                  onClick={() => setHintLevel((h) => Math.min(2, h + 1))}
                  className="min-h-[38px] px-3.5 rounded-xl bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200/80 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {hintLevel === 0 ? 'Gợi ý chữ đầu' : hintLevel === 1 ? 'Gợi ý thêm' : 'Đã hiện gợi ý'}
                  </span>
                </button>
              )}
              {isListening && (
                <button
                  type="button"
                  onClick={() => speakJapanese(currentQ.target.kanji, { rate: 0.72 })}
                  className="min-h-[38px] px-3.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200/80 text-xs font-medium transition-colors cursor-pointer"
                >
                  0.7x
                </button>
              )}
            </div>

            {isReadingTyping && !isAnswered && hintLevel > 0 && (() => {
              const primary = expandReadingCandidates(currentQ.target.hira)[0] || currentQ.target.hira;
              const revealed = hintLevel === 1 ? primary.slice(0, 1) : primary.slice(0, Math.min(2, primary.length));
              return (
                <p className="mt-2.5 text-xs font-medium text-amber-700 tabular-nums animate-gentle-in">
                  Gợi ý: <span className="font-jp font-semibold text-sm">{revealed}</span>
                  {' ・'.repeat(Math.max(0, primary.length - revealed.length))} ({primary.length} ký tự)
                </p>
              );
            })()}
          </>
        )}
      </div>

      {/* Options or Typing Input */}
      {isReadingTyping ? (
        <form
          onSubmit={(e) => {
            if (isAnswered) {
              e.preventDefault();
              handleNext();
            } else {
              handleSubmitTyped(e);
            }
          }}
          className="space-y-2"
        >
          <input
            ref={inputRef}
            type="text"
            value={typedValue}
            disabled={isAnswered}
            onChange={(e) => setTypedValue(e.target.value)}
            placeholder="Nhập cách đọc Hiragana (ví dụ: けいけん)..."
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
            className={`w-full h-11 px-4 rounded-xl border font-jp text-base sm:text-lg text-center transition-colors focus:outline-none focus:ring-2 ${
              typedStatus === 'correct'
                ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                : typedStatus === 'wrong'
                ? 'bg-rose-50 border-rose-500 text-rose-900 animate-soft-shake'
                : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:ring-teal-500/20'
            }`}
          />
          {!isAnswered && (
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <button
                type="submit"
                disabled={!typedValue.trim()}
                className="min-h-[42px] px-5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                Kiểm tra
              </button>
              <button
                type="button"
                onClick={handleGiveUpTyped}
                className="min-h-[42px] px-4 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                Không nhớ
              </button>
            </div>
          )}
        </form>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {currentQ.options.map((opt) => {
            const { main, sub, isJp } = renderOptionLabel(opt);
            const isThisCorrect = opt.id === currentQ.target.id;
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
                className={`min-h-[46px] px-3.5 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer disabled:cursor-default ${btnStyle}`}
              >
                <div className="min-w-0">
                  <p className={`font-medium leading-snug ${isJp ? 'font-jp text-lg' : 'text-sm sm:text-[15px]'}`}>
                    {main}
                  </p>
                  {sub && isAnswered && (
                    <p className="font-jp text-xs text-slate-500 mt-0.5">{sub}</p>
                  )}
                </div>
                {isAnswered && isThisCorrect && (
                  <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                )}
                {isAnswered && isThisSelected && !isThisCorrect && (
                  <X className="w-5 h-5 text-rose-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Feedback */}
      {isAnswered && (
        <div
          className={`rounded-xl p-2.5 sm:p-3 animate-gentle-in border ${
            isCorrect
              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
              : 'bg-rose-50/80 border-rose-200 text-rose-900'
          }`}
        >
          <div className="min-w-0 space-y-1">
            <p className="text-sm font-semibold">
              {isCorrect ? 'Chính xác!' : 'Chưa đúng rồi'}
              <span className="font-normal text-slate-700 ml-2">
                {currentQ.target.kanji} ({currentQ.target.hira}) — {currentQ.target.meaning}
              </span>
            </p>
            {currentQ.target.hanViet && (
              <p className="text-xs text-slate-600">
                Hán Việt: {currentQ.target.hanViet}
                {currentQ.target.note ? ` · ${currentQ.target.note}` : ''}
              </p>
            )}
            {isListening && currentQ.target.exampleJp && (
              <button
                type="button"
                onClick={() => speakJapanese(currentQ.target.exampleJp)}
                className="text-left text-xs text-slate-700 hover:text-teal-700 flex items-center gap-1.5 cursor-pointer pt-0.5"
              >
                <Volume2 className="w-3.5 h-3.5 shrink-0 text-sky-600" />
                <span className="font-jp">{currentQ.target.exampleJp}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Controls moved below playable content */}
      <div className="pt-1.5 space-y-1.5 border-t border-slate-200/60">
        {directionBar}

        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          {direction === 'kanji-hira' && (
            <div className="flex items-center p-0.5 bg-slate-200/60 rounded-lg">
              <button
                type="button"
                onClick={() => setReadingStyle('mcq')}
                className={`min-h-[30px] px-2.5 rounded-md text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  readingStyle === 'mcq'
                    ? 'bg-white text-teal-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                4 đáp án
              </button>
              <button
                type="button"
                onClick={() => setReadingStyle('type')}
                className={`min-h-[30px] px-2.5 rounded-md text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap inline-flex items-center gap-1 ${
                  readingStyle === 'type'
                    ? 'bg-white text-teal-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Keyboard className="w-3 h-3 shrink-0" />
                <span>Tự gõ</span>
              </button>
            </div>
          )}

          {eligibleWords.length > 10 && (
            <div className="flex items-center p-0.5 bg-slate-200/60 rounded-lg">
              {SESSION_SIZES.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setSessionSize(s.value)}
                  className={`min-h-[30px] px-2.5 rounded-md text-[11px] font-medium tabular-nums cursor-pointer transition-colors whitespace-nowrap ${
                    sessionSize === s.value
                      ? 'bg-white text-teal-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {s.value === 0 ? s.label : `${s.label} câu`}
                </button>
              ))}
            </div>
          )}

          {!isListening && !isReadingTyping && (
            <button
              type="button"
              onClick={() => setAutoSpeak((v) => !v)}
              className={`min-h-[32px] px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                autoSpeak ? 'bg-sky-50 text-sky-700 border border-sky-200/70' : 'bg-white border border-slate-200 text-slate-500'
              }`}
            >
              {autoSpeak ? 'Tự đọc: Bật' : 'Tự đọc: Tắt'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
