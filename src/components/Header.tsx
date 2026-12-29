import React from 'react';
import {
  Search,
  SlidersHorizontal,
  X,
  Upload,
  Download,
  RotateCcw,
  Save,
  FolderOpen,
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
  dueCount: number;
  errorCount: number;
  hardCount: number;
  masteredCount: number;
  dailyGoal: number;
  onDailyGoalChange: (goal: number) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onOpenImport: () => void;
  onExportHtml: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  backupMessage: { type: 'ok' | 'error'; text: string } | null;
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
  dueCount,
  errorCount,
  hardCount,
  masteredCount,
  dailyGoal,
  onDailyGoalChange,
  hasActiveFilters,
  onResetFilters,
  onOpenImport,
  onExportHtml,
  onExportBackup,
  onImportBackup,
  backupMessage,
}) => {
  const backupInputRef = React.useRef<HTMLInputElement>(null);
  const goalOptions = [10, 20, 30, 50];
  const statusOptions: { id: FilterStatus; label: string; count: number }[] = [
    { id: 'all', label: 'Tất cả', count: totalCount },
    { id: 'due', label: 'Cần ôn', count: dueCount },
    { id: 'error', label: 'Sổ lỗi', count: errorCount },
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
                          ? opt.id === 'due'
                            ? 'bg-sky-600 text-white'
                            : opt.id === 'error'
                            ? 'bg-rose-600 text-white'
                            : opt.id === 'hard'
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

            {/* Daily goal row */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-xs font-medium text-slate-500">Mục tiêu mỗi ngày</span>
              <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
                {goalOptions.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => onDailyGoalChange(g)}
                    className={`min-h-[30px] px-2.5 rounded-md text-xs font-medium tabular-nums cursor-pointer transition-colors ${
                      dailyGoal === g
                        ? 'bg-white text-teal-700 shadow-xs font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {g} từ
                  </button>
                ))}
              </div>
            </div>

            {/* Utility row */}
            <div className="pt-2.5 border-t border-slate-100 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onExportBackup}
                    className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Save className="w-3.5 h-3.5 text-teal-600" />
                    <span>Sao lưu tiến độ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => backupInputRef.current?.click()}
                    className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-sky-600" />
                    <span>Khôi phục</span>
                  </button>
                  <input
                    ref={backupInputRef}
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onImportBackup(file);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onTogglePanel();
                      onOpenImport();
                    }}
                    className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Nhập thêm từ</span>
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

              {backupMessage && (
                <p
                  className={`text-xs font-medium px-3 py-2 rounded-lg border ${
                    backupMessage.type === 'ok'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}
                >
                  {backupMessage.text}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
