import React, { useMemo } from 'react';
import {
  X,
  BookX,
  ShieldCheck,
  Volume2,
  Clock,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { ErrorBookState, VocabItem } from '../types';
import {
  ERROR_REQUIRED_STREAK,
  formatCooldownLabel,
  getCooldownRemainingMs,
} from '../utils/errorBook';
import { speakJapanese } from '../utils/tts';

interface ErrorBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  errorBook: ErrorBookState;
  allWords: VocabItem[];
  onPracticeFlashcard: () => void;
  onPracticeQuiz: () => void;
}

export const ErrorBookModal: React.FC<ErrorBookModalProps> = ({
  isOpen,
  onClose,
  errorBook,
  allWords,
  onPracticeFlashcard,
  onPracticeQuiz,
}) => {
  const rows = useMemo(() => {
    const wordMap = new Map<string, VocabItem>();
    for (const w of allWords) wordMap.set(w.id, w);

    return Object.values(errorBook.entries)
      .map((entry) => ({
        entry,
        word: wordMap.get(entry.wordId) ?? null,
      }))
      .filter((r): r is { entry: typeof r.entry; word: VocabItem } => Boolean(r.word))
      .sort((a, b) => {
        // Ready-to-review items first, then most missed, then most recent
        const readyA = getCooldownRemainingMs(a.entry) === 0 ? 1 : 0;
        const readyB = getCooldownRemainingMs(b.entry) === 0 ? 1 : 0;
        if (readyA !== readyB) return readyB - readyA;
        if (a.entry.wrongCount !== b.entry.wrongCount) {
          return b.entry.wrongCount - a.entry.wrongCount;
        }
        return b.entry.lastWrongAt - a.entry.lastWrongAt;
      });
  }, [errorBook.entries, allWords]);

  if (!isOpen) return null;

  const readyCount = rows.filter((r) => getCooldownRemainingMs(r.entry) === 0).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[88dvh] flex flex-col overflow-hidden animate-gentle-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <BookX className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900 truncate">
                Sổ ghi lỗi ({rows.length} từ)
              </h2>
              <p className="text-xs text-slate-500 tabular-nums">
                {readyCount} sẵn sàng tính điểm · Đã khắc phục: {errorBook.graduatedCount} từ
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng sổ ghi lỗi"
            className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Concise graduation rules box */}
          <div className="rounded-2xl bg-amber-50/75 border border-amber-200/80 p-3.5 space-y-2">
            <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Điều kiện tự xóa khỏi sổ lỗi (không cho xóa thủ công)</span>
            </p>
            <ul className="text-xs text-amber-950/85 space-y-1 pl-5 list-disc leading-relaxed">
              <li>
                Trả lời đúng <strong>{ERROR_REQUIRED_STREAK} lần liên tiếp</strong> ở bất kỳ chế độ học nào (Flashcard, Quiz, Nghe câu, Chép từ, Điền trống, Ghép câu, Đề JLPT).
              </li>
              <li>
                Mỗi lần đúng phải cách lần đúng trước <strong>tối thiểu 4 giờ</strong> (tức 3 thời điểm ôn khác nhau — tránh bấm liên tục cho qua).
              </li>
              <li>
                Nếu làm sai lại trong lúc chưa đủ 3/3 → <strong>tự đặt lại 0/3</strong> và đưa ngay vào hàng đợi ôn SRS.
              </li>
            </ul>
          </div>

          {/* Action buttons */}
          {rows.length > 0 && (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onPracticeFlashcard();
                  onClose();
                }}
                className="min-h-[42px] px-3 rounded-xl bg-teal-600 text-white hover:bg-teal-700 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Ôn Flashcard sổ lỗi</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onPracticeQuiz();
                  onClose();
                }}
                className="min-h-[42px] px-3 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Làm Quiz sổ lỗi</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Error list (strictly no manual delete button) */}
          {rows.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <p className="text-sm font-semibold text-slate-800">
                Sổ ghi lỗi đang trống!
              </p>
              <p className="text-xs text-slate-500">
                Mỗi khi bạn trả lời sai ở bài tập hoặc bấm &ldquo;Quên&rdquo; ở Flashcard, từ đó sẽ tự động được ghi vào đây.
              </p>
            </div>
          ) : (
            <div className="border border-slate-200/80 rounded-2xl divide-y divide-slate-100 overflow-hidden">
              {rows.map(({ entry, word }) => {
                const remain = getCooldownRemainingMs(entry);
                const ready = remain === 0;
                return (
                  <div
                    key={word.id}
                    className="p-3.5 flex items-start justify-between gap-3 bg-white"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="font-jp text-lg font-semibold text-slate-900">
                          {word.kanji}
                        </span>
                        <span className="font-jp text-xs text-slate-500">
                          {word.hira}
                        </span>
                        <span className="text-[11px] font-semibold text-rose-600 tabular-nums">
                          Sai {entry.wrongCount} lần
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-700 leading-snug">
                        {word.meaning}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-[11px]">
                        {/* Progress pips 0..3 */}
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-700 tabular-nums">
                          Tiến độ xóa:
                          <span className="inline-flex items-center gap-1 ml-0.5">
                            {Array.from({ length: ERROR_REQUIRED_STREAK }).map((_, i) => (
                              <span
                                key={i}
                                className={`w-2.5 h-2.5 rounded-full ${
                                  i < entry.consecutiveCorrect
                                    ? 'bg-emerald-500'
                                    : 'bg-slate-200'
                                }`}
                              />
                            ))}
                          </span>
                          <span className="ml-0.5">
                            {entry.consecutiveCorrect}/{ERROR_REQUIRED_STREAK}
                          </span>
                        </span>

                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            ready ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          <Clock className="w-3 h-3 shrink-0" />
                          <span>{formatCooldownLabel(remain)}</span>
                        </span>
                      </div>

                      {entry.sources.length > 0 && (
                        <p className="text-[11px] text-slate-400">
                          Nguồn sai: {entry.sources.join(' · ')}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => speakJapanese(word.kanji)}
                      aria-label={`Phát âm ${word.kanji}`}
                      className="w-9 h-9 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
