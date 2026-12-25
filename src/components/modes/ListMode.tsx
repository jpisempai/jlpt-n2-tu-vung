import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Square,
  Volume2,
  Star,
  Check,
  ChevronDown,
} from 'lucide-react';
import { VocabItem } from '../../types';
import { speakJapanese, stopSpeaking } from '../../utils/tts';
import { EmptyState } from '../EmptyState';

interface ListModeProps {
  words: VocabItem[];
  hardSet: Set<string>;
  masteredSet: Set<string>;
  onToggleHard: (id: string) => void;
  onToggleMastered: (id: string) => void;
  onResetFilters: () => void;
}

const SPEEDS = [0.8, 1, 1.2] as const;
const PAGE_SIZE = 60;

export const ListMode: React.FC<ListModeProps> = ({
  words,
  hardSet,
  masteredSet,
  onToggleHard,
  onToggleMastered,
  onResetFilters,
}) => {
  const [isReadingAll, setIsReadingAll] = useState(false);
  const [activeWordId, setActiveWordId] = useState<string | null>(null);
  const [readingIndex, setReadingIndex] = useState<number>(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const [readExampleToo, setReadExampleToo] = useState(false);
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const readingLoopRef = useRef<boolean>(false);
  const visibleCountRef = useRef<number>(PAGE_SIZE);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    visibleCountRef.current = visibleCount;
  }, [visibleCount]);

  const stopReadingAll = () => {
    readingLoopRef.current = false;
    setIsReadingAll(false);
    setActiveWordId(null);
    setReadingIndex(0);
    stopSpeaking();
  };

  useEffect(() => {
    return () => {
      readingLoopRef.current = false;
      stopSpeaking();
    };
  }, []);

  // Reset pagination & stop auto-reading if filtered word list changes
  const wordsSig = `${words.length}-${words[0]?.id ?? ''}-${words[words.length - 1]?.id ?? ''}`;
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    visibleCountRef.current = PAGE_SIZE;
    if (readingLoopRef.current) {
      stopReadingAll();
    }
  }, [wordsSig]);

  if (words.length === 0) {
    return <EmptyState onResetFilters={onResetFilters} />;
  }

  const visibleWords = words.slice(0, visibleCount);
  const remainingCount = Math.max(0, words.length - visibleCount);

  const handleToggleReadAll = async () => {
    if (isReadingAll) {
      stopReadingAll();
      return;
    }

    readingLoopRef.current = true;
    setIsReadingAll(true);

    for (let i = 0; i < words.length; i += 1) {
      if (!readingLoopRef.current) break;
      const item = words[i];
      setActiveWordId(item.id);
      setReadingIndex(i + 1);

      if (i >= visibleCountRef.current) {
        const nextCount = Math.min(words.length, i + 20);
        visibleCountRef.current = nextCount;
        setVisibleCount(nextCount);
        await new Promise((r) => window.setTimeout(r, 80));
        if (!readingLoopRef.current) break;
      }

      const el = rowRefs.current[item.id];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      const textToSpeak =
        readExampleToo && item.exampleJp
          ? `${item.kanji}。${item.exampleJp}`
          : item.kanji;

      await speakJapanese(textToSpeak, { rate: speed });

      if (!readingLoopRef.current) break;
      await new Promise((r) => window.setTimeout(r, 520));
    }

    if (readingLoopRef.current) {
      readingLoopRef.current = false;
      setIsReadingAll(false);
      setActiveWordId(null);
      setReadingIndex(0);
    }
  };

  const handleSpeakSingle = (item: VocabItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isReadingAll) {
      stopReadingAll();
    }
    setActiveWordId(item.id);
    speakJapanese(item.kanji, { rate: speed }).then(() => {
      setActiveWordId((prev) => (prev === item.id && !readingLoopRef.current ? null : prev));
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-3.5">
      {/* Control toolbar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-3 sm:p-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={handleToggleReadAll}
          className={`min-h-[44px] px-4 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
            isReadingAll
              ? 'bg-rose-600 text-white hover:bg-rose-700'
              : 'bg-teal-600 text-white hover:bg-teal-700'
          }`}
        >
          {isReadingAll ? (
            <>
              <Square className="w-4 h-4 fill-white" />
              <span>Dừng đọc ({readingIndex}/{words.length})</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-white" />
              <span>Đọc cả danh sách ({words.length})</span>
            </>
          )}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReadExampleToo((v) => !v)}
            className={`min-h-[38px] px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              readExampleToo
                ? 'bg-sky-50 text-sky-700 border border-sky-200/80'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            Kèm câu ví dụ
          </button>

          <div className="flex items-center p-0.5 bg-slate-100 rounded-lg">
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`min-h-[34px] px-2 rounded-md text-xs font-medium tabular-nums cursor-pointer transition-colors ${
                  speed === s
                    ? 'bg-white text-teal-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Vocabulary list */}
      <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100 overflow-hidden">
        {visibleWords.map((item, idx) => {
          const isActive = activeWordId === item.id;
          const isExpanded = expandedId === item.id;
          const isHard = hardSet.has(item.id);
          const isMastered = masteredSet.has(item.id);

          return (
            <div
              key={item.id}
              ref={(el) => {
                rowRefs.current[item.id] = el;
              }}
              className={`transition-colors ${
                isActive ? 'bg-teal-50/90 ring-1 ring-inset ring-teal-300' : 'hover:bg-slate-50/80'
              }`}
            >
              <div
                role="button"
                tabIndex={0}
                onClick={() => setExpandedId(isExpanded ? null : item.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setExpandedId(isExpanded ? null : item.id);
                  }
                }}
                className="px-3.5 sm:px-5 py-3 flex items-center gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-500"
              >
                <span
                  className={`w-6 text-xs font-medium tabular-nums shrink-0 text-center ${
                    isActive ? 'text-teal-700 font-bold' : 'text-slate-400'
                  }`}
                >
                  {idx + 1}
                </span>

                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline flex-wrap gap-x-2.5 gap-y-0.5">
                    <span className="font-jp text-lg sm:text-xl font-semibold text-slate-900">
                      {item.kanji}
                    </span>
                    <span className="font-jp text-xs sm:text-sm text-slate-500">
                      {item.hira}
                    </span>
                    {item.hanViet && (
                      <span className="text-xs text-teal-700 font-medium">
                        {item.hanViet}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-700 mt-0.5 truncate sm:whitespace-normal">
                    {item.meaning}
                  </p>
                </div>

                <div
                  className="flex items-center gap-0.5 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={(e) => handleSpeakSingle(item, e)}
                    aria-label={`Phát âm ${item.kanji}`}
                    className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-teal-600 text-white'
                        : 'text-sky-600 hover:bg-sky-50'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleHard(item.id)}
                    aria-label={isHard ? 'Bỏ từ khó' : 'Đánh dấu từ khó'}
                    className={`min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                      isHard
                        ? 'text-amber-500 bg-amber-50'
                        : 'text-slate-300 hover:text-amber-500 hover:bg-slate-100'
                    }`}
                  >
                    <Star className={`w-4 h-4 ${isHard ? 'fill-amber-500' : ''}`} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleMastered(item.id)}
                    aria-label={isMastered ? 'Bỏ đã thuộc' : 'Đánh dấu đã thuộc'}
                    className={`min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                      isMastered
                        ? 'text-emerald-600 bg-emerald-50'
                        : 'text-slate-300 hover:text-emerald-600 hover:bg-slate-100'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    aria-label="Xem ghi chú và ví dụ"
                    className="min-w-[30px] min-h-[38px] flex items-center justify-center text-slate-400 cursor-pointer"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="px-4 sm:px-5 pb-4 pt-1 pl-12 space-y-2.5 animate-gentle-in">
                  <p className="text-xs text-slate-500">
                    {item.pos ? `${item.pos} · ` : ''}
                    {item.chapter != null && item.chapter !== 13 ? `C${item.chapter} · ` : ''}
                    {item.lessonNum === 6
                      ? item.lessonTitle
                      : `Bài ${item.lessonNum ?? item.lesson}: ${item.lessonTitle}`}
                  </p>
                  {item.note && (
                    <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 rounded-xl p-3">
                      {item.note}
                    </p>
                  )}
                  {item.exampleJp && (
                    <div className="bg-teal-50/55 rounded-xl p-3 flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <p className="font-jp text-sm font-medium text-slate-900">
                          {item.exampleJp}
                        </p>
                        <p className="text-xs sm:text-sm text-slate-600">
                          {item.exampleVi}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakJapanese(item.exampleJp, { rate: speed });
                        }}
                        aria-label="Nghe câu ví dụ"
                        className="min-w-[36px] min-h-[36px] rounded-lg bg-white text-teal-700 hover:bg-teal-100/70 flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                  {item.extraExamples &&
                    item.extraExamples.map((ex, exIdx) => (
                      <div
                        key={exIdx}
                        className="bg-slate-50 rounded-xl p-3 flex items-start justify-between gap-2"
                      >
                        <div className="space-y-1 min-w-0">
                          <p className="text-[11px] font-medium text-slate-400">
                            Ví dụ phụ {item.extraExamples && item.extraExamples.length > 1 ? exIdx + 1 : ''}
                          </p>
                          <p className="font-jp text-sm font-medium text-slate-900">
                            {ex.jp}
                          </p>
                          <p className="text-xs sm:text-sm text-slate-600">{ex.vi}</p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakJapanese(ex.jp, { rate: speed });
                          }}
                          aria-label="Nghe câu ví dụ phụ"
                          className="min-w-[36px] min-h-[36px] rounded-lg bg-white text-sky-700 hover:bg-sky-100/70 flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Pagination controls */}
      {remainingCount > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => Math.min(words.length, c + PAGE_SIZE))}
            className="min-h-[44px] px-5 rounded-xl bg-white border border-slate-200 hover:border-teal-400 text-sm font-medium text-slate-700 tabular-nums cursor-pointer transition-colors"
          >
            Xem thêm {Math.min(PAGE_SIZE, remainingCount)} từ ({visibleWords.length}/{words.length})
          </button>
          <button
            type="button"
            onClick={() => setVisibleCount(words.length)}
            className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-sm font-medium text-slate-700 cursor-pointer transition-colors"
          >
            Hiện tất cả
          </button>
        </div>
      )}
    </div>
  );
};
