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
  Layers,
  Check,
  Sun,
  Moon,
  Home,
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
  isMultiLessonMode: boolean;
  onToggleMultiLessonMode: () => void;
  selectedLessons: number[];
  onToggleLessonInMix: (lessonId: number) => void;
  onSelectAllLessonsInChapter: () => void;
  onClearSelectedLessons: () => void;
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
  showAdminTools?: boolean;
  onOpenImport: () => void;
  onExportHtml: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  backupMessage: { type: 'ok' | 'error'; text: string } | null;
  isDark: boolean;
  onToggleTheme: () => void;
  isHome: boolean;
  onGoHome: () => void;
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
  isMultiLessonMode,
  onToggleMultiLessonMode,
  selectedLessons,
  onToggleLessonInMix,
  onSelectAllLessonsInChapter,
  onClearSelectedLessons,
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
  showAdminTools = false,
  onOpenImport,
  onExportHtml,
  onExportBackup,
  onImportBackup,
  backupMessage,
  isDark,
  onToggleTheme,
  isHome,
  onGoHome,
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

  const selectedLessonsSet = React.useMemo(() => new Set(selectedLessons), [selectedLessons]);

  const selectedLessonObjects = React.useMemo(
    () =>
      selectedLessons
        .map((id) => availableLessons.find((l) => l.id === id))
        .filter((l): l is LessonOption => Boolean(l)),
    [selectedLessons, availableLessons]
  );

  return (
    <header className="sticky top-0 z-30 bg-white/92 backdrop-blur-lg border-b border-slate-200/75">
      <div className="max-w-5xl mx-auto px-3.5 sm:px-6 h-12 md:h-14 flex items-center justify-between gap-2 sm:gap-4">
        <button
          type="button"
          onClick={onGoHome}
          aria-label="Về trang chủ Kaze Academy N2"
          className="flex items-center gap-2 text-[15px] sm:text-[17px] font-display font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-xl pr-1"
        >
          <span className="kaze-brand-mark w-7 h-7 rounded-lg text-white font-jp font-bold text-sm flex items-center justify-center shrink-0">
            風
          </span>
          <span className={isHome ? 'inline' : 'hidden sm:inline'}>Kaze Academy N2</span>
          {!isHome && <span className="sm:hidden">Kaze N2</span>}
          {!isHome && <Home className="w-3.5 h-3.5 text-teal-600 shrink-0 ml-0.5" />}
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <span className="text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap hidden sm:inline mr-1">
            {masteredCount}/{totalCount} đã thuộc
            {hasActiveFilters ? ` · ${filteredCount} lọc` : ''}
          </span>
          {!isHome && (
            <span className="text-[11px] font-medium text-slate-500 tabular-nums whitespace-nowrap sm:hidden mr-0.5">
              {masteredCount}/{totalCount}
              {hasActiveFilters ? ` · ${filteredCount}` : ''}
            </span>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            title={isDark ? 'Giao diện sáng' : 'Giao diện tối'}
            className="min-h-[38px] min-w-[38px] rounded-xl bg-slate-100/90 text-slate-700 hover:bg-slate-200/70 flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-500 shrink-0" />
            ) : (
              <Moon className="w-4 h-4 shrink-0" />
            )}
          </button>

          <button
            type="button"
            onClick={onTogglePanel}
            aria-expanded={isPanelOpen}
            aria-label={isPanelOpen ? 'Ẩn bộ lọc và tìm kiếm' : 'Mở bộ lọc và tìm kiếm'}
            className={`min-h-[36px] md:min-h-[38px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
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

            {/* Chapter & Lesson selectors + Multi-lesson mix toggle */}
            <div className="space-y-2.5">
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

                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-500">Bài học</span>
                    <button
                      type="button"
                      onClick={onToggleMultiLessonMode}
                      aria-pressed={isMultiLessonMode}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                        isMultiLessonMode
                          ? 'bg-teal-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                      }`}
                    >
                      <Layers className="w-3 h-3" />
                      <span>{isMultiLessonMode ? 'Trộn nhiều bài: Bật' : 'Trộn nhiều bài'}</span>
                    </button>
                  </div>

                  {isMultiLessonMode ? (
                    <div className="h-11 px-3 rounded-xl bg-teal-50/70 border border-teal-200/80 flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-teal-800 truncate">
                        {selectedLessons.length > 0
                          ? `Đang trộn ${selectedLessons.length} bài`
                          : 'Chưa chọn bài (đang lấy tất cả)'}
                      </span>
                      <button
                        type="button"
                        onClick={onToggleMultiLessonMode}
                        className="text-teal-700 hover:text-teal-900 font-semibold whitespace-nowrap cursor-pointer"
                      >
                        Tắt
                      </button>
                    </div>
                  ) : (
                    <select
                      value={selectedLesson}
                      onChange={(e) => {
                        const val = e.target.value === 'all' ? 'all' : Number(e.target.value);
                        onLessonChange(val);
                      }}
                      className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 cursor-pointer"
                    >
                      <option value="all">
                        {selectedChapter === 'all'
                          ? 'Tất cả bài học'
                          : `Tất cả bài trong Chương ${selectedChapter}`}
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
                  )}
                </div>
              </div>

              {isMultiLessonMode && (
                <div className="rounded-xl border border-teal-200/80 bg-teal-50/40 p-2.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="text-slate-600 font-medium">
                      Chạm để chọn nhiều bài (có thể trộn xuyên chương)
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={onSelectAllLessonsInChapter}
                        className="px-2 h-7 rounded-md bg-white border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                      >
                        {selectedChapter === 'all' ? 'Chọn tất cả' : `Chọn C${selectedChapter}`}
                      </button>
                      {selectedLessons.length > 0 && (
                        <button
                          type="button"
                          onClick={onClearSelectedLessons}
                          className="px-2 h-7 rounded-md bg-white border border-rose-200 text-rose-600 font-medium hover:bg-rose-50 cursor-pointer whitespace-nowrap"
                        >
                          Bỏ chọn ({selectedLessons.length})
                        </button>
                      )}
                    </div>
                  </div>

                  {selectedLessonObjects.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pb-1 border-b border-teal-100">
                      {selectedLessonObjects.map((l) => (
                        <button
                          key={`sel-${l.id}`}
                          type="button"
                          onClick={() => onToggleLessonInMix(l.id)}
                          className="inline-flex items-center gap-1 px-2 h-6 rounded-md bg-teal-600 text-white text-[11px] font-medium cursor-pointer hover:bg-teal-700"
                        >
                          <span>
                            {l.chapter === 13 ? 'BS' : `C${l.chapter}`}
                            {l.lessonNum === 6 ? '' : `·B${l.lessonNum}`}
                          </span>
                          <X className="w-3 h-3" />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="max-h-48 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pr-0.5">
                    {lessonsInChapter.map((lesson) => {
                      const active = selectedLessonsSet.has(lesson.id);
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => onToggleLessonInMix(lesson.id)}
                          className={`min-h-[38px] px-2.5 py-1.5 rounded-lg border text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            active
                              ? 'bg-teal-600 border-teal-600 text-white font-semibold'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-teal-300'
                          }`}
                        >
                          <span className="truncate">
                            {selectedChapter === 'all' ? `C${lesson.chapter} · ` : ''}
                            {lesson.lessonNum === 6
                              ? lesson.title
                              : `Bài ${lesson.lessonNum}: ${lesson.title}`}
                          </span>
                          <span className="inline-flex items-center gap-1 shrink-0 tabular-nums opacity-90">
                            <span className="text-[10px]">({lesson.count})</span>
                            {active && <Check className="w-3.5 h-3.5" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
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

            {/* Utility row (admin tools hidden until role-based login is added) */}
            {(showAdminTools || hasActiveFilters) && (
              <div className="pt-2.5 border-t border-slate-100 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {showAdminTools ? (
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
                  ) : (
                    <span />
                  )}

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

                {showAdminTools && backupMessage && (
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
            )}
          </div>
        </div>
      )}
    </header>
  );
};
