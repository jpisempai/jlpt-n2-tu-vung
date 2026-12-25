import React from 'react';
import {
  Search,
  SlidersHorizontal,
  X,
  Upload,
  Download,
  RotateCcw,
} from 'lucide-react';
import { FilterStatus } from '../types';

interface ChapterOption {
  id: number;
  title: string;
  count: number;
}

interface LessonOption {
  id: number;
  chapter: number;
  lessonNum: number;
  title: string;
  count: number;
}

interface HeaderProps {
  isPanelOpen: boolean;
  onTogglePanel: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedChapter: number | 'all';
  onChapterChange: (chapter: number | 'all') => void;
  availableChapters: ChapterOption[];
  selectedLesson: number | 'all';
  onLessonChange: (lesson: number | 'all') => void;
  availableLessons: LessonOption[];
  filterStatus: FilterStatus;
  onFilterStatusChange: (status: FilterStatus) => void;
  filteredCount: number;
  totalCount: number;
  hardCount: number;
  masteredCount: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onOpenImport: () => void;
  onExportHtml: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isPanelOpen,
  onTogglePanel,
  searchQuery,
  onSearchChange,
  selectedChapter,
  onChapterChange,
  availableChapters,
  selectedLesson,
  onLessonChange,
  availableLessons,
  filterStatus,
  onFilterStatusChange,
  filteredCount,
  totalCount,
  hardCount,
  masteredCount,
  hasActiveFilters,
  onResetFilters,
  onOpenImport,
  onExportHtml,
}) => {
  const statusOptions: { id: FilterStatus; label: string; count: number }[] = [
    { id: 'all', label: 'Tất cả', count: totalCount },
    { id: 'unmastered', label: 'Chưa thuộc', count: totalCount - masteredCount },
    { id: 'hard', label: 'Từ khó ★', count: hardCount },
    { id: 'mastered', label: 'Đã thuộc ✓', count: masteredCount },
  ];

  const lessonsInChapter =
    selectedChapter === 'all'
      ? availableLessons
      : availableLessons.filter((l) => l.chapter === selectedChapter);

  return (
    <header className="sticky top-0 z-30 bg-white/92 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-12 md:h-14 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onTogglePanel}
          className="text-[17px] md:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-md"
        >
          N2 Từ Vựng
        </button>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap">
            {masteredCount}/{totalCount} đã thuộc
            {hasActiveFilters ? ` · ${filteredCount} lọc` : ''}
          </span>

          <button
            type="button"
            onClick={onTogglePanel}
            aria-expanded={isPanelOpen}
            aria-label={isPanelOpen ? 'Ẩn bộ lọc và tìm kiếm' : 'Mở bộ lọc và tìm kiếm'}
            className={`min-h-[38px] md:min-h-[40px] px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
              isPanelOpen || hasActiveFilters
                ? 'bg-teal-50 text-teal-700 border border-teal-200/80'
                : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            {isPanelOpen ? (
              <>
                <X className="w-3.5 h-3.5 shrink-0" />
                <span>Đóng</span>
              </>
            ) : (
              <>
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                <span>Lọc</span>
              </>
            )}
          </button>
        </div>
      </div>

      {isPanelOpen && (
        <div className="border-t border-slate-200/70 bg-white animate-gentle-in">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 space-y-3">
            {/* Search row */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Tìm Kanji, Hiragana, nghĩa tiếng Việt hoặc câu ví dụ..."
                className="w-full h-11 pl-10 pr-10 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Chapter & Lesson selectors (clean dropdowns for 69 lessons) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="space-y-1 block">
                <span className="text-xs font-medium text-slate-500">Chương</span>
                <select
                  value={selectedChapter}
                  onChange={(e) => {
                    const val = e.target.value === 'all' ? 'all' : Number(e.target.value);
                    onChapterChange(val);
                  }}
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 cursor-pointer"
                >
                  <option value="all">Tất cả chương ({totalCount} từ)</option>
                  {availableChapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.id === 13 ? ch.title : `Chương ${ch.id}: ${ch.title}`} ({ch.count})
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 block">
                <span className="text-xs font-medium text-slate-500">Bài học</span>
                <select
                  value={selectedLesson}
                  onChange={(e) => {
                    const val = e.target.value === 'all' ? 'all' : Number(e.target.value);
                    onLessonChange(val);
                  }}
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 cursor-pointer"
                >
                  <option value="all">
                    {selectedChapter === 'all' ? 'Tất cả bài học' : `Tất cả bài trong Chương ${selectedChapter}`}
                  </option>
                  {lessonsInChapter.map((lesson) => (
                    <option key={lesson.id} value={lesson.id}>
                      {selectedChapter === 'all' ? `C${lesson.chapter} · ` : ''}
                      {lesson.lessonNum === 6
                        ? lesson.title
                        : `Bài ${lesson.lessonNum}: ${lesson.title}`}{' '}
                      ({lesson.count})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Status filter row */}
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-slate-500">Trạng thái ghi nhớ</span>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {statusOptions.map((opt) => {
                  const active = filterStatus === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onFilterStatusChange(opt.id)}
                      className={`min-h-[38px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                        active
                          ? opt.id === 'hard'
                            ? 'bg-amber-500 text-white'
                            : opt.id === 'mastered'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                      }`}
                    >
                      {opt.label} · {opt.count}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Utility row */}
            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onTogglePanel();
                    onOpenImport();
                  }}
                  className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Nhập thêm</span>
                </button>
                <button
                  type="button"
                  onClick={onExportHtml}
                  className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-teal-700 bg-teal-50 border border-teal-200/80 hover:bg-teal-100/80 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải 1 file HTML</span>
                </button>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="min-h-[36px] px-2.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Xóa bộ lọc</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
