import React, { useEffect, useMemo, useState } from 'react';
import {
  Timer,
  Play,
  Check,
  RotateCcw,
  Star,
  Volume2,
  ChevronLeft,
  ChevronRight,
  Trophy,
  AlertCircle,
} from 'lucide-react';
import { VocabItem } from '../../types';
import { shuffleArray } from '../../data/vocabData';
import { buildStarChunks, maskSentence } from '../../utils/japaneseMatch';
import { speakJapanese } from '../../utils/tts';
import { EmptyState } from '../EmptyState';

type ExamSection = 'kanji-hira' | 'hira-kanji' | 'cloze' | 'star';

interface MockExamModeProps {
  words: VocabItem[];
  allWords: VocabItem[];
  hardSet: Set<string>;
  onMarkManyHard: (ids: string[]) => void;
  onRecordPractice: (count: number) => void;
  onBatchWordResults?: (results: { wordId: string; isCorrect: boolean; source: string }[]) => void;
  onResetFilters: () => void;
}

interface ExamQuestion {
  id: string;
  section: ExamSection;
  target: VocabItem;
  prompt?: string; // for kanji-hira / hira-kanji
  before?: string; // for cloze
  after?: string;
  blankText?: string;
  fullJp?: string;
  fullVi?: string;
  starPrefix?: string; // fixed sentence text before the 4 blanks
  starSuffix?: string; // fixed sentence text after the 4 blanks
  starChunks?: string[]; // correct 4-chunk order
  starIndex?: number;
  options: { id: string; label: string }[]; // 4 options
  correctOptionId: string;
}

const SECTION_META: Record<
  ExamSection,
  { badge: string; label: string; secondsPerQ: number; instruction: string }
> = {
  'kanji-hira': {
    badge: '問題1',
    label: 'Cách đọc Kanji',
    secondsPerQ: 22,
    instruction: 'Chọn cách đọc Hiragana đúng cho từ dưới đây',
  },
  'hira-kanji': {
    badge: '問題2',
    label: 'Chữ Hán tương ứng',
    secondsPerQ: 22,
    instruction: 'Chọn chữ Kanji đúng cho cách đọc dưới đây',
  },
  cloze: {
    badge: '問題4',
    label: 'Điền chỗ trống',
    secondsPerQ: 28,
    instruction: 'Chọn từ phù hợp nhất điền vào ô trống (ẩn nghĩa tiếng Việt)',
  },
  star: {
    badge: '問題8 ★',
    label: 'Sắp xếp câu ★',
    secondsPerQ: 45,
    instruction: 'Sắp xếp 4 mảnh và chọn mảnh đứng ở vị trí ★',
  },
};

const ALL_SECTIONS: ExamSection[] = ['kanji-hira', 'hira-kanji', 'cloze', 'star'];

function formatClock(sec: number): string {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function pickDistractorWords(target: VocabItem, pool: VocabItem[], fallback: VocabItem[]): VocabItem[] {
  const samePos = pool.filter(
    (w) => w.id !== target.id && w.kanji !== target.kanji && w.hira !== target.hira && w.pos === target.pos
  );
  const primary = samePos.length >= 6 ? samePos : pool;
  const sources = [primary, pool, fallback];
  const picked: VocabItem[] = [];
  const seen = new Set<string>([target.id]);

  for (const src of sources) {
    if (picked.length >= 3) break;
    const shuffled = shuffleArray(src);
    for (const c of shuffled) {
      if (picked.length >= 3) break;
      if (seen.has(c.id)) continue;
      if (c.kanji === target.kanji || c.hira === target.hira) continue;
      if (picked.some((p) => p.kanji === c.kanji || p.hira === c.hira)) continue;
      seen.add(c.id);
      picked.push(c);
    }
  }
  return picked;
}

function generateExam(
  words: VocabItem[],
  allWords: VocabItem[],
  totalSize: number,
  enabledSections: ExamSection[]
): ExamQuestion[] {
  const sections = enabledSections.length > 0 ? enabledSections : ALL_SECTIONS;
  const baseCount = Math.floor(totalSize / sections.length);
  const remainder = totalSize % sections.length;

  const fallbackPool = allWords.length >= 8 ? allWords : words;
  const usedTargetIds = new Set<string>();
  const questions: ExamQuestion[] = [];

  sections.forEach((section, sIdx) => {
    const targetCount = baseCount + (sIdx < remainder ? 1 : 0);
    if (targetCount <= 0) return;

    const isKanjiWord = (item: VocabItem) =>
      item.kanji.trim() !== item.hira.trim() &&
      /[\u4e00-\u9faf\u3400-\u4dbf\uf900-\ufaff\u3005]/.test(item.kanji);
    const kanjiPool = shuffleArray(words.filter(isKanjiWord));
    const allKanjiPool = fallbackPool.filter(isKanjiWord);

    if (section === 'kanji-hira' || section === 'hira-kanji') {
      const candidates = kanjiPool.length >= targetCount ? kanjiPool : shuffleArray(allKanjiPool);
      const preferred = candidates.filter((w) => !usedTargetIds.has(w.id));
      const chosen = (preferred.length >= targetCount ? preferred : candidates).slice(0, targetCount);

      chosen.forEach((w, idx) => {
        usedTargetIds.add(w.id);
        const dist = pickDistractorWords(
          w,
          kanjiPool.length >= 4 ? kanjiPool : allKanjiPool,
          allKanjiPool
        );
        const opts = shuffleArray([w, ...dist]).map((item) => ({
          id: item.id,
          label: section === 'kanji-hira' ? item.hira : item.kanji,
        }));
        questions.push({
          id: `${section}-${idx}-${w.id}`,
          section,
          target: w,
          prompt: section === 'kanji-hira' ? w.kanji : w.hira,
          fullJp: w.exampleJp || `${w.kanji}（${w.hira}）`,
          fullVi: w.exampleVi || w.meaning,
          options: opts,
          correctOptionId: w.id,
        });
      });
    } else if (section === 'cloze') {
      const buildClozePool = (src: VocabItem[]) => {
        const list: { target: VocabItem; jp: string; vi: string; before: string; blankText: string; after: string }[] = [];
        src.forEach((w) => {
          if (w.exampleJp) {
            const m = maskSentence(w.exampleJp, w.kanji, w.hira);
            if (m) list.push({ target: w, jp: w.exampleJp, vi: w.exampleVi, ...m });
          }
          if (w.extraExamples) {
            w.extraExamples.forEach((ex) => {
              if (!ex.jp) return;
              const m = maskSentence(ex.jp, w.kanji, w.hira);
              if (m) list.push({ target: w, jp: ex.jp, vi: ex.vi, ...m });
            });
          }
        });
        return shuffleArray(list);
      };

      let cPool = buildClozePool(words);
      if (cPool.length < targetCount) {
        cPool = buildClozePool(fallbackPool);
      }
      const picked: typeof cPool = [];
      const seenWord = new Set<string>();
      for (const item of cPool) {
        if (picked.length >= targetCount) break;
        if (seenWord.has(item.target.id)) continue;
        seenWord.add(item.target.id);
        picked.push(item);
      }
      for (const item of cPool) {
        if (picked.length >= targetCount) break;
        if (!picked.includes(item)) picked.push(item);
      }

      picked.forEach((ex, idx) => {
        usedTargetIds.add(ex.target.id);
        const dist = pickDistractorWords(ex.target, words, fallbackPool);
        const opts = shuffleArray([ex.target, ...dist]).map((item) => ({
          id: item.id,
          label: item.kanji,
        }));
        questions.push({
          id: `cloze-${idx}-${ex.target.id}`,
          section: 'cloze',
          target: ex.target,
          before: ex.before,
          after: ex.after,
          blankText: ex.blankText,
          fullJp: ex.jp,
          fullVi: ex.vi,
          options: opts,
          correctOptionId: ex.target.id,
        });
      });
    } else if (section === 'star') {
      const buildStarPool = (src: VocabItem[]) => {
        const list: {
          target: VocabItem;
          jp: string;
          vi: string;
          prefix: string;
          chunks: string[];
          suffix: string;
          starIndex: number;
        }[] = [];
        src.forEach((w) => {
          if (w.tokens && w.tokens.length >= 5) {
            const st = buildStarChunks(w.tokens);
            if (st) list.push({ target: w, jp: w.exampleJp, vi: w.exampleVi, ...st });
          }
          if (w.extraExamples) {
            w.extraExamples.forEach((ex) => {
              if (ex.tokens && ex.tokens.length >= 5) {
                const st = buildStarChunks(ex.tokens);
                if (st) list.push({ target: w, jp: ex.jp, vi: ex.vi, ...st });
              }
            });
          }
        });
        // Strongly prefer sentences that have BOTH fixed prefix AND suffix (classic JLPT N2)
        const withBoth = shuffleArray(list.filter((item) => item.prefix && item.suffix));
        const rest = shuffleArray(list.filter((item) => !item.prefix || !item.suffix));
        return [...withBoth, ...rest];
      };

      let sPool = buildStarPool(words);
      if (sPool.length < targetCount) {
        sPool = buildStarPool(fallbackPool);
      }
      const picked: typeof sPool = [];
      const seenWord = new Set<string>();
      for (const item of sPool) {
        if (picked.length >= targetCount) break;
        if (seenWord.has(item.target.id)) continue;
        seenWord.add(item.target.id);
        picked.push(item);
      }
      picked.forEach((ex, idx) => {
        const opts = shuffleArray(
          ex.chunks.map((text, ci) => ({ id: `c-${ci}`, label: text }))
        );
        questions.push({
          id: `star-${idx}-${ex.target.id}`,
          section: 'star',
          target: ex.target,
          fullJp: ex.jp,
          fullVi: ex.vi,
          starPrefix: ex.prefix,
          starSuffix: ex.suffix,
          starChunks: ex.chunks,
          starIndex: ex.starIndex,
          options: opts,
          correctOptionId: `c-${ex.starIndex}`,
        });
      });
    }
  });

  return questions;
}

export const MockExamMode: React.FC<MockExamModeProps> = ({
  words,
  allWords,
  hardSet,
  onMarkManyHard,
  onRecordPractice,
  onBatchWordResults,
  onResetFilters,
}) => {
  const [phase, setPhase] = useState<'setup' | 'running' | 'result'>('setup');
  const [examSize, setExamSize] = useState<number>(20);
  const [timerEnabled, setTimerEnabled] = useState<boolean>(true);
  const [enabledSections, setEnabledSections] = useState<ExamSection[]>(ALL_SECTIONS);

  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [totalSeconds, setTotalSeconds] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [savedWrongNotice, setSavedWrongNotice] = useState(false);

  const estimatedSeconds = useMemo(() => {
    const secs = enabledSections.length > 0 ? enabledSections : ALL_SECTIONS;
    const avg =
      secs.reduce((sum, s) => sum + SECTION_META[s].secondsPerQ, 0) / secs.length;
    return Math.round((avg * examSize) / 10) * 10;
  }, [enabledSections, examSize]);

  const toggleSection = (sec: ExamSection) => {
    setEnabledSections((prev) => {
      if (prev.includes(sec)) {
        return prev.length > 1 ? prev.filter((s) => s !== sec) : prev;
      }
      return ALL_SECTIONS.filter((s) => s === sec || prev.includes(s));
    });
  };

  const handleStartExam = () => {
    const qs = generateExam(words, allWords, examSize, enabledSections);
    if (qs.length === 0) return;
    const budget = qs.reduce((sum, q) => sum + SECTION_META[q.section].secondsPerQ, 0);
    setQuestions(qs);
    setAnswers({});
    setCurrentIdx(0);
    setTotalSeconds(budget);
    setTimeLeft(budget);
    setSavedWrongNotice(false);
    setPhase('running');
  };

  const handleSubmitExam = () => {
    const answeredEntries = questions.filter((q) => Boolean(answers[q.id]));
    if (answeredEntries.length > 0) {
      onRecordPractice(answeredEntries.length);
      onBatchWordResults?.(
        answeredEntries.map((q) => ({
          wordId: q.target.id,
          isCorrect: answers[q.id] === q.correctOptionId,
          source: `Đề JLPT (${SECTION_META[q.section].badge})`,
        }))
      );
    }
    setPhase('result');
  };

  // Countdown timer
  useEffect(() => {
    if (phase !== 'running' || !timerEnabled) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, timerEnabled]);

  // Auto-submit when timer hits 0
  useEffect(() => {
    if (phase === 'running' && timerEnabled && timeLeft === 0 && questions.length > 0) {
      handleSubmitExam();
    }
  }, [timeLeft, phase, timerEnabled, questions.length]);

  if (words.length === 0) {
    return <EmptyState onResetFilters={onResetFilters} />;
  }

  // SETUP SCREEN
  if (phase === 'setup') {
    return (
      <div className="max-w-xl mx-auto bg-white border border-slate-200/85 rounded-3xl p-6 sm:p-8 shadow-[0_8px_28px_rgba(15,23,42,0.04)] space-y-5">
        <div className="space-y-1 text-center">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Luyện đề mô phỏng JLPT N2
          </h2>
          <p className="text-sm text-slate-500">
            Trộn đúng cấu trúc đề thi thật — tự động ẩn nghĩa tiếng Việt cho đến khi nộp bài.
          </p>
        </div>

        {/* Section selection */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-600">Chọn phần thi muốn luyện</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {ALL_SECTIONS.map((sec) => {
              const active = enabledSections.includes(sec);
              const meta = SECTION_META[sec];
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => toggleSection(sec)}
                  className={`min-h-[52px] px-3.5 py-2.5 rounded-2xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-teal-50/70 border-teal-400 text-slate-900'
                      : 'bg-slate-50/70 border-slate-200 text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-teal-700 font-jp">{meta.badge}</p>
                    <p className="text-sm font-medium truncate">{meta.label}</p>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                      active ? 'bg-teal-600 text-white' : 'border border-slate-300 bg-white'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Exam size + Timer toggle */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-600">Số lượng câu</p>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
              {[12, 20, 32].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setExamSize(sz)}
                  className={`min-h-[38px] rounded-lg text-xs font-semibold tabular-nums cursor-pointer transition-colors ${
                    examSize === sz
                      ? 'bg-white text-teal-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {sz} câu
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-600">Đồng hồ đếm giờ</p>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setTimerEnabled(true)}
                className={`min-h-[38px] px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                  timerEnabled
                    ? 'bg-white text-teal-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Timer className="w-3.5 h-3.5" />
                <span>Bật</span>
              </button>
              <button
                type="button"
                onClick={() => setTimerEnabled(false)}
                className={`min-h-[38px] px-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  !timerEnabled
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tắt (Tự do)
              </button>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500 text-center">
          {timerEnabled
            ? `Thời gian dự kiến: ~${Math.ceil(estimatedSeconds / 60)} phút (tự động nộp bài khi hết giờ).`
            : 'Chế độ tự do: không giới hạn thời gian, làm xong nhấn Nộp bài.'}
        </p>

        <button
          type="button"
          onClick={handleStartExam}
          className="w-full min-h-[50px] rounded-2xl bg-teal-600 text-white hover:bg-teal-700 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.99]"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>Bắt đầu làm đề ({examSize} câu)</span>
        </button>
      </div>
    );
  }

  // RESULT SCREEN
  if (phase === 'result') {
    const correctCount = questions.filter((q) => answers[q.id] === q.correctOptionId).length;
    const pct = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
    const elapsed = Math.max(0, totalSeconds - timeLeft);
    const wrongQuestions = questions.filter((q) => answers[q.id] !== q.correctOptionId);
    const wrongWordIds = Array.from(new Set(wrongQuestions.map((q) => q.target.id)));
    const newHardCount = wrongWordIds.filter((id) => !hardSet.has(id)).length;

    const sectionStats = ALL_SECTIONS.map((sec) => {
      const qs = questions.filter((q) => q.section === sec);
      if (qs.length === 0) return null;
      const ok = qs.filter((q) => answers[q.id] === q.correctOptionId).length;
      return { sec, total: qs.length, ok };
    }).filter((x): x is { sec: ExamSection; total: number; ok: number } => Boolean(x));

    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="bg-white border border-slate-200/85 rounded-3xl p-6 sm:p-7 text-center space-y-4 shadow-[0_8px_28px_rgba(15,23,42,0.04)]">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tabular-nums">
              {correctCount}/{questions.length} câu đúng ({pct}%)
            </h2>
            <p className="text-sm text-slate-500 mt-1 tabular-nums">
              {timerEnabled ? `Thời gian làm bài: ${formatClock(elapsed)}` : 'Chế độ luyện tự do'}
              {' · '}
              {pct >= 70 ? 'Đạt mức tốt!' : 'Cần ôn thêm các phần yếu bên dưới.'}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
            {sectionStats.map(({ sec, ok, total }) => (
              <div
                key={sec}
                className="rounded-2xl bg-slate-50 border border-slate-200/70 px-3 py-2.5 text-center"
              >
                <p className="text-[11px] font-semibold text-teal-700 font-jp">
                  {SECTION_META[sec].badge}
                </p>
                <p className="text-base font-bold text-slate-900 tabular-nums mt-0.5">
                  {ok}/{total}
                </p>
                <p className="text-[11px] text-slate-500 truncate">{SECTION_META[sec].label}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {wrongWordIds.length > 0 && (
              <button
                type="button"
                disabled={savedWrongNotice || newHardCount === 0}
                onClick={() => {
                  onMarkManyHard(wrongWordIds);
                  setSavedWrongNotice(true);
                }}
                className="min-h-[44px] px-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 hover:bg-amber-100 text-xs sm:text-sm font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                <span>
                  {savedWrongNotice || newHardCount === 0
                    ? 'Đã lưu vào Từ khó ★'
                    : `Lưu ${newHardCount} từ sai vào Từ khó`}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={handleStartExam}
              className="min-h-[44px] px-5 rounded-xl bg-teal-600 text-white hover:bg-teal-700 text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Làm đề mới</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="min-h-[44px] px-4 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200/80 text-sm font-medium cursor-pointer"
            >
              Đổi cấu hình
            </button>
          </div>
        </div>

        {/* Review list */}
        <div className="bg-white border border-slate-200/85 rounded-3xl divide-y divide-slate-100 overflow-hidden">
          {questions.map((q, idx) => {
            const pickedId = answers[q.id];
            const isOk = pickedId === q.correctOptionId;
            const correctLabel = q.options.find((o) => o.id === q.correctOptionId)?.label ?? '';
            const pickedLabel = q.options.find((o) => o.id === pickedId)?.label ?? 'Bỏ trống';

            return (
              <div key={q.id} className="p-4 sm:p-5 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-slate-500 tabular-nums">
                        Câu {idx + 1}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-jp font-medium">
                        {SECTION_META[q.section].badge}
                      </span>
                      <span
                        className={`font-semibold ${
                          isOk ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {isOk ? '✓ Đúng' : '✗ Sai'}
                      </span>
                    </div>

                    {q.section === 'kanji-hira' || q.section === 'hira-kanji' ? (
                      <p className="font-jp text-lg font-semibold text-slate-900">
                        {q.prompt}{' '}
                        <span className="font-sans text-xs font-normal text-slate-500">
                          — {q.target.meaning}
                        </span>
                      </p>
                    ) : q.section === 'cloze' ? (
                      <p className="font-jp text-base text-slate-900 leading-relaxed">
                        {q.before}
                        <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold mx-0.5">
                          {q.blankText}
                        </span>
                        {q.after}
                      </p>
                    ) : (
                      <p className="font-jp text-base font-medium text-slate-900 leading-relaxed">
                        {q.fullJp}
                      </p>
                    )}

                    {q.fullVi && (q.section === 'cloze' || q.section === 'star') && (
                      <p className="text-xs text-slate-600">{q.fullVi}</p>
                    )}

                    <p className="text-xs text-slate-600">
                      Bạn chọn:{' '}
                      <span
                        className={`font-jp font-semibold ${
                          isOk ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {pickedLabel}
                      </span>
                      {!isOk && (
                        <>
                          {' · '}Đáp án đúng:{' '}
                          <span className="font-jp font-semibold text-emerald-700">
                            {correctLabel}
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => speakJapanese(q.fullJp || q.target.kanji)}
                    aria-label="Phát âm"
                    className="w-9 h-9 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // RUNNING EXAM SCREEN
  const currentQ = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const meta = SECTION_META[currentQ.section];
  const picked = answers[currentQ.id];
  const lowTime = timerEnabled && timeLeft <= 60;
  const warnTime = timerEnabled && !lowTime && totalSeconds > 0 && timeLeft / totalSeconds < 0.25;

  return (
    <div className="max-w-2xl mx-auto space-y-3">
      {/* Top exam bar with inline Prev / Next */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200/85 rounded-2xl px-3.5 py-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 font-semibold font-jp">
            {meta.badge}
          </span>
          <span className="font-semibold text-slate-800 tabular-nums">
            {currentIdx + 1}/{questions.length}
          </span>
          {timerEnabled && (
            <div
              className={`min-h-[30px] px-2 rounded-lg text-xs font-bold tabular-nums flex items-center gap-1 border ${
                lowTime
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : warnTime
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              <span>{formatClock(timeLeft)}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="min-h-[34px] px-2.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200/80 text-xs font-medium inline-flex items-center gap-0.5 cursor-pointer disabled:opacity-40"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Trước</span>
          </button>

          {currentIdx + 1 < questions.length ? (
            <button
              type="button"
              onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
              className="min-h-[34px] px-3 rounded-xl bg-teal-600 text-white hover:bg-teal-700 text-xs font-semibold inline-flex items-center gap-0.5 cursor-pointer"
            >
              <span>Câu tiếp</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmitExam}
              className="min-h-[34px] px-3 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Nộp bài</span>
            </button>
          )}
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white border border-slate-200/85 rounded-3xl p-5 sm:p-6 shadow-[0_8px_28px_rgba(15,23,42,0.04)] space-y-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-slate-500">{meta.instruction}</p>
          {timerEnabled && lowTime && (
            <span className="text-[11px] font-semibold text-rose-600 flex items-center gap-1 shrink-0">
              <AlertCircle className="w-3.5 h-3.5" />
              Sắp hết giờ
            </span>
          )}
        </div>

        {currentQ.section === 'kanji-hira' || currentQ.section === 'hira-kanji' ? (
          <div className="py-4 text-center">
            <p className="font-jp text-4xl sm:text-5xl font-semibold text-slate-900 tracking-wide">
              {currentQ.prompt}
            </p>
          </div>
        ) : currentQ.section === 'cloze' ? (
          <div className="py-2">
            <p className="font-jp text-xl sm:text-2xl font-medium text-slate-900 leading-relaxed">
              {currentQ.before}
              <span className="inline-block mx-1.5 min-w-[74px] border-b-2 border-teal-500 text-center text-teal-600 font-semibold">
                {picked
                  ? currentQ.options.find((o) => o.id === picked)?.label ?? '（　）'
                  : '（　）'}
              </span>
              {currentQ.after}
            </p>
          </div>
        ) : (
          <div className="py-2 space-y-3">
            <div className="font-jp text-lg sm:text-xl leading-loose text-slate-900 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2">
              {currentQ.starPrefix && (
                <span className="font-medium">{currentQ.starPrefix}</span>
              )}
              {[0, 1, 2, 3].map((slot) => {
                const isStar = slot === currentQ.starIndex;
                return (
                  <span
                    key={slot}
                    className={`inline-flex items-center justify-center min-w-[54px] sm:min-w-[66px] px-2 h-9 border-b-2 text-sm sm:text-base font-semibold ${
                      isStar
                        ? 'border-amber-500 bg-amber-50 text-amber-800 rounded-t-lg'
                        : 'border-slate-400 text-slate-300'
                    }`}
                  >
                    {isStar
                      ? picked
                        ? `★ ${currentQ.options.find((o) => o.id === picked)?.label ?? ''}`
                        : '★'
                      : '　'}
                  </span>
                );
              })}
              {currentQ.starSuffix && (
                <span className="font-medium">{currentQ.starSuffix}</span>
              )}
            </div>
            <p className="text-xs text-slate-500 text-center">
              Sắp xếp 4 mảnh vào chỗ trống và chọn mảnh đứng đúng ở vị trí <strong>★</strong>:
            </p>
          </div>
        )}

        {/* 4 Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {currentQ.options.map((opt, idx) => {
            const selected = picked === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  setAnswers((prev) => ({
                    ...prev,
                    [currentQ.id]: opt.id,
                  }))
                }
                className={`min-h-[52px] px-4 py-2.5 rounded-2xl border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                  selected
                    ? 'bg-teal-50 border-teal-500 text-teal-900 font-semibold'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-teal-300 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                    selected
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {idx + 1}
                </span>
                <span className="font-jp text-base sm:text-lg leading-snug break-words">
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Jump Palette + Submit */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 tabular-nums">
            Đã làm: <strong className="text-slate-800">{answeredCount}/{questions.length}</strong>
          </span>
          <button
            type="button"
            onClick={handleSubmitExam}
            className="min-h-[34px] px-3.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold cursor-pointer"
          >
            Nộp bài & Chấm điểm
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {questions.map((q, idx) => {
            const isCur = idx === currentIdx;
            const isDone = Boolean(answers[q.id]);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`w-8 h-8 rounded-lg text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                  isCur
                    ? 'bg-slate-900 text-white'
                    : isDone
                    ? 'bg-teal-50 border border-teal-300 text-teal-800'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
