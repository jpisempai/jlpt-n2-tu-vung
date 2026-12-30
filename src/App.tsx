import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookX, Flame } from 'lucide-react';
import {
  DailyStats,
  ErrorBookState,
  FilterStatus,
  QuizDirection,
  SrsMap,
  SrsRating,
  StudyMode,
  VocabItem,
} from './types';
import { INITIAL_VOCAB } from './data/vocabData';
import { stopSpeaking } from './utils/tts';
import { downloadStandaloneHtml } from './utils/exportHtml';
import {
  applyQuizSrs,
  computeNextSrs,
  incrementDailyReview,
  isWordDue,
  loadDailyStats,
  loadSrsMap,
  saveDailyStats,
  saveSrsMap,
} from './utils/srs';
import {
  loadErrorBook,
  recordErrorBookAttempt,
  saveErrorBook,
} from './utils/errorBook';
import { downloadProgressBackup, parseProgressBackup } from './utils/backup';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { ImportModal } from './components/ImportModal';
import { ErrorBookModal } from './components/ErrorBookModal';
import { HomeHub, HomeHubLaunchTarget } from './components/modes/HomeHub';
import { FlashcardMode } from './components/modes/FlashcardMode';
import { QuizMode } from './components/modes/QuizMode';
import { MockExamMode } from './components/modes/MockExamMode';
import { MatchMode } from './components/modes/MatchMode';
import { SentenceBuilderMode } from './components/modes/SentenceBuilderMode';
import { ClozeMode } from './components/modes/ClozeMode';
import { SpeedRunMode } from './components/modes/SpeedRunMode';
import { ListeningSpeakingMode } from './components/modes/ListeningSpeakingMode';
import { MemoryMatchMode } from './components/modes/MemoryMatchMode';
import { ListMode } from './components/modes/ListMode';

const PROGRESS_STORAGE_KEY = 'jlpt-n2-progress-v1';
const CUSTOM_VOCAB_STORAGE_KEY = 'jlpt-n2-vocab-v2';
const THEME_STORAGE_KEY = 'jlpt-n2-theme-v1';
const LAST_MODE_STORAGE_KEY = 'jlpt-n2-last-mode-v1';

const MODE_LABELS: Record<Exclude<StudyMode, 'home'>, string> = {
  flashcard: 'Flashcard',
  quiz: 'Quiz',
  match: 'Nối từ',
  sentence: 'Ghép câu',
  memory: 'Lật hình',
  list: 'Danh sách',
};

function loadLastStudyMode(): Exclude<StudyMode, 'home'> {
  try {
    const raw = localStorage.getItem(LAST_MODE_STORAGE_KEY);
    if (raw && raw in MODE_LABELS) return raw as Exclude<StudyMode, 'home'>;
  } catch {
    // Ignore
  }
  return 'flashcard';
}

function loadThemeIsDark(): boolean {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
  } catch {
    return false;
  }
}

function loadProgress(): { hardIds: string[]; masteredIds: string[] } {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return { hardIds: [], masteredIds: [] };
    const parsed = JSON.parse(raw);
    return {
      hardIds: Array.isArray(parsed.hardIds) ? parsed.hardIds : [],
      masteredIds: Array.isArray(parsed.masteredIds) ? parsed.masteredIds : [],
    };
  } catch {
    return { hardIds: [], masteredIds: [] };
  }
}

function loadVocab(): VocabItem[] {
  try {
    const raw = localStorage.getItem(CUSTOM_VOCAB_STORAGE_KEY);
    if (!raw) return INITIAL_VOCAB;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_VOCAB;
  } catch {
    return INITIAL_VOCAB;
  }
}

export default function App() {
  const [vocabList, setVocabList] = useState<VocabItem[]>(loadVocab);
  const [activeMode, setActiveMode] = useState<StudyMode>('home');
  const [lastStudyMode, setLastStudyMode] = useState<Exclude<StudyMode, 'home'>>(loadLastStudyMode);
  const [quizTab, setQuizTab] = useState<'mcq' | 'mock' | 'listen-speak' | 'speedrun'>('mcq');
  const [quizLaunchKey, setQuizLaunchKey] = useState(0);
  const [quizInitDir, setQuizInitDir] = useState<QuizDirection | undefined>(undefined);
  const [quizInitReadingStyle, setQuizInitReadingStyle] = useState<'mcq' | 'type' | undefined>(undefined);
  const [listenInitActivity, setListenInitActivity] = useState<'sentence-mcq' | 'dictation' | 'speaking' | undefined>(undefined);
  const [sentenceTab, setSentenceTab] = useState<'build' | 'cloze'>('build');
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [backupMessage, setBackupMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(
    null
  );

  const [selectedChapter, setSelectedChapter] = useState<number | 'all'>('all');
  const [selectedLesson, setSelectedLesson] = useState<number | 'all'>('all');
  const [isMultiLessonMode, setIsMultiLessonMode] = useState(false);
  const [selectedLessons, setSelectedLessons] = useState<number[]>([]);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [hardIds, setHardIds] = useState<string[]>(() => loadProgress().hardIds);
  const [masteredIds, setMasteredIds] = useState<string[]>(
    () => loadProgress().masteredIds
  );
  const [srsMap, setSrsMap] = useState<SrsMap>(() => loadSrsMap());
  const [dailyStats, setDailyStats] = useState<DailyStats>(() => loadDailyStats());
  const [errorBook, setErrorBook] = useState<ErrorBookState>(() => loadErrorBook());
  const [isErrorBookOpen, setIsErrorBookOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(loadThemeIsDark);
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setNotice(null), 3200);
  };

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  // Persist progress to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify({ hardIds, masteredIds })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [hardIds, masteredIds]);

  useEffect(() => {
    saveSrsMap(srsMap);
  }, [srsMap]);

  useEffect(() => {
    saveDailyStats(dailyStats);
  }, [dailyStats]);

  useEffect(() => {
    saveErrorBook(errorBook);
  }, [errorBook]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  const hardSet = useMemo(() => new Set(hardIds), [hardIds]);
  const masteredSet = useMemo(() => new Set(masteredIds), [masteredIds]);

  const toggleHard = (id: string) => {
    setHardIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const markManyHard = (ids: string[]) => {
    setHardIds((prev) => Array.from(new Set([...prev, ...ids])));
  };

  const toggleMastered = (id: string) => {
    setMasteredIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRecordPractice = (count = 1) => {
    setDailyStats((prev) => incrementDailyReview(prev, count));
  };

  const errorBookRef = useRef(errorBook);
  useEffect(() => {
    errorBookRef.current = errorBook;
  }, [errorBook]);

  const handleRateWord = (id: string, rating: SrsRating) => {
    setSrsMap((prev) => ({
      ...prev,
      [id]: computeNextSrs(prev[id], rating),
    }));
    handleRecordPractice(1);
    const isCorrect = rating !== 'again';
    if (!isCorrect) {
      setHardIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
    const res = recordErrorBookAttempt(errorBookRef.current, id, isCorrect, 'Flashcard');
    errorBookRef.current = res.nextState;
    setErrorBook(res.nextState);
    if (res.graduated) {
      showNotice('Đã đạt 3/3 ở 3 thời điểm ôn — tự xóa khỏi Sổ ghi lỗi!');
    } else if (res.countedCorrect) {
      const entry = res.nextState.entries[id];
      if (entry) showNotice(`Sổ lỗi: đạt ${entry.consecutiveCorrect}/3 — hẹn lần kế sau 4 giờ.`);
    }
  };

  const handleWordResult = (wordId: string, isCorrect: boolean, source: string) => {
    handleRecordPractice(1);
    setSrsMap((prev) => ({
      ...prev,
      [wordId]: applyQuizSrs(prev[wordId], isCorrect),
    }));
    const res = recordErrorBookAttempt(errorBookRef.current, wordId, isCorrect, source);
    errorBookRef.current = res.nextState;
    setErrorBook(res.nextState);
    if (res.graduated) {
      showNotice('Đã đạt 3/3 ở 3 thời điểm ôn — tự xóa khỏi Sổ ghi lỗi!');
    } else if (res.countedCorrect) {
      const entry = res.nextState.entries[wordId];
      if (entry) showNotice(`Sổ lỗi: đạt ${entry.consecutiveCorrect}/3 — hẹn lần kế sau 4 giờ.`);
    }
  };

  const handleBatchWordResults = (
    results: { wordId: string; isCorrect: boolean; source: string }[]
  ) => {
    if (results.length === 0) return;
    const now = Date.now();
    setSrsMap((prev) => {
      const next = { ...prev };
      for (const r of results) {
        next[r.wordId] = applyQuizSrs(next[r.wordId], r.isCorrect, now);
      }
      return next;
    });
    let cur = errorBookRef.current;
    let graduated = 0;
    for (const r of results) {
      const res = recordErrorBookAttempt(cur, r.wordId, r.isCorrect, r.source, now);
      cur = res.nextState;
      if (res.graduated) graduated += 1;
    }
    errorBookRef.current = cur;
    setErrorBook(cur);
    if (graduated > 0) {
      showNotice(`Đã khắc phục và tự xóa ${graduated} từ khỏi Sổ ghi lỗi!`);
    }
  };

  const handleDailyGoalChange = (goal: number) => {
    setDailyStats((prev) => ({ ...prev, goal }));
  };

  const handleExportBackup = () => {
    downloadProgressBackup({ hardIds, masteredIds, srsMap, dailyStats, errorBook });
    setBackupMessage({
      type: 'ok',
      text: `Đã tải file sao lưu tiến độ (${masteredIds.length} đã thuộc, ${hardIds.length} từ khó, ${Object.keys(errorBook.entries).length} từ sổ lỗi).`,
    });
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const result = parseProgressBackup(text);
      if (!result.ok) {
        setBackupMessage({ type: 'error', text: result.error });
        return;
      }
      setHardIds(result.data.hardIds);
      setMasteredIds(result.data.masteredIds);
      if (result.data.srsMap) {
        setSrsMap(result.data.srsMap);
      }
      if (result.data.dailyStats) {
        setDailyStats(result.data.dailyStats);
      }
      if (result.data.errorBook) {
        setErrorBook(result.data.errorBook);
      }
      if (typeof result.data.speedRunBest === 'number') {
        try {
          localStorage.setItem('jlpt-n2-speedrun-best-v1', String(result.data.speedRunBest));
        } catch {
          // Ignore
        }
      }
      setBackupMessage({
        type: 'ok',
        text: `Đã khôi phục: ${result.data.masteredIds.length} đã thuộc, ${result.data.hardIds.length} từ khó, ${result.data.errorBook ? Object.keys(result.data.errorBook.entries).length : 0} từ sổ lỗi.`,
      });
    } catch {
      setBackupMessage({ type: 'error', text: 'Không đọc được file sao lưu.' });
    }
  };

  const availableChapters = useMemo(() => {
    const map = new Map<number, { id: number; title: string; count: number }>();
    vocabList.forEach((item) => {
      const chId = item.chapter ?? item.lesson;
      const existing = map.get(chId);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(chId, {
          id: chId,
          title: item.chapterTitle || item.lessonTitle || `Chương ${chId}`,
          count: 1,
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => a.id - b.id);
  }, [vocabList]);

  const availableLessons = useMemo(() => {
    const map = new Map<
      number,
      { id: number; chapter: number; lessonNum: number; title: string; count: number }
    >();
    vocabList.forEach((item) => {
      const existing = map.get(item.lesson);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(item.lesson, {
          id: item.lesson,
          chapter: item.chapter ?? item.lesson,
          lessonNum: item.lessonNum ?? item.lesson,
          title: item.lessonTitle || `Bài ${item.lessonNum ?? item.lesson}`,
          count: 1,
        });
      }
    });
    return Array.from(map.values()).sort((a, b) =>
      a.chapter !== b.chapter
        ? a.chapter - b.chapter
        : a.lessonNum !== b.lessonNum
        ? a.lessonNum - b.lessonNum
        : a.id - b.id
    );
  }, [vocabList]);

  const selectedLessonsSet = useMemo(() => new Set(selectedLessons), [selectedLessons]);

  const filteredWords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return vocabList.filter((item) => {
      const chId = item.chapter ?? item.lesson;
      if (isMultiLessonMode) {
        if (selectedLessonsSet.size > 0) {
          if (!selectedLessonsSet.has(item.lesson)) return false;
        } else if (selectedChapter !== 'all' && chId !== selectedChapter) {
          return false;
        }
      } else {
        if (selectedChapter !== 'all' && chId !== selectedChapter) {
          return false;
        }
        if (selectedLesson !== 'all' && item.lesson !== selectedLesson) {
          return false;
        }
      }
      if (filterStatus === 'due' && !isWordDue(srsMap[item.id])) {
        return false;
      }
      if (filterStatus === 'error' && !errorBook.entries[item.id]) {
        return false;
      }
      if (filterStatus === 'hard' && !hardSet.has(item.id)) {
        return false;
      }
      if (filterStatus === 'mastered' && !masteredSet.has(item.id)) {
        return false;
      }
      if (filterStatus === 'unmastered' && masteredSet.has(item.id)) {
        return false;
      }
      if (q) {
        const extraHay = item.extraExamples
          ? item.extraExamples.map((ex) => `${ex.jp} ${ex.vi}`).join(' ')
          : '';
        const hay = [
          item.kanji,
          item.hira,
          item.hanViet,
          item.meaning,
          item.note,
          item.exampleJp,
          item.exampleVi,
          extraHay,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    vocabList,
    selectedChapter,
    selectedLesson,
    isMultiLessonMode,
    selectedLessonsSet,
    filterStatus,
    searchQuery,
    hardSet,
    masteredSet,
    srsMap,
    errorBook.entries,
  ]);

  const { dueCount, errorCount, hardCount, masteredCount } = useMemo(() => {
    const now = Date.now();
    let due = 0;
    let err = 0;
    let hard = 0;
    let mastered = 0;
    for (const item of vocabList) {
      if (isWordDue(srsMap[item.id], now)) due += 1;
      if (errorBook.entries[item.id]) err += 1;
      if (hardSet.has(item.id)) hard += 1;
      if (masteredSet.has(item.id)) mastered += 1;
    }
    return { dueCount: due, errorCount: err, hardCount: hard, masteredCount: mastered };
  }, [vocabList, hardSet, masteredSet, srsMap, errorBook.entries]);

  const sentenceCount = useMemo(() => {
    let count = 0;
    for (const item of filteredWords) {
      if (item.tokens && item.tokens.length >= 3) count += 1;
      if (item.extraExamples) {
        for (const ex of item.extraExamples) {
          if (ex.tokens && ex.tokens.length >= 3) count += 1;
        }
      }
    }
    return count;
  }, [filteredWords]);

  const hasActiveFilters =
    selectedChapter !== 'all' ||
    selectedLesson !== 'all' ||
    (isMultiLessonMode && selectedLessons.length > 0) ||
    filterStatus !== 'all' ||
    searchQuery.trim().length > 0;

  const handleChapterChange = (chapter: number | 'all') => {
    setSelectedChapter(chapter);
    if (!isMultiLessonMode) {
      setSelectedLesson('all');
    }
  };

  const handleToggleMultiLessonMode = () => {
    setIsMultiLessonMode((prev) => {
      const next = !prev;
      if (next) {
        setSelectedLessons(selectedLesson !== 'all' ? [selectedLesson] : []);
      } else {
        setSelectedLesson(selectedLessons.length === 1 ? selectedLessons[0] : 'all');
        setSelectedLessons([]);
      }
      return next;
    });
  };

  const handleToggleLessonInMix = (lessonId: number) => {
    setSelectedLessons((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId]
    );
  };

  const handleSelectAllLessonsInChapter = () => {
    const idsInChapter = (
      selectedChapter === 'all'
        ? availableLessons
        : availableLessons.filter((l) => l.chapter === selectedChapter)
    ).map((l) => l.id);
    setSelectedLessons((prev) => Array.from(new Set([...prev, ...idsInChapter])));
  };

  const handleClearSelectedLessons = () => {
    setSelectedLessons([]);
  };

  const handleResetFilters = () => {
    setSelectedChapter('all');
    setSelectedLesson('all');
    setIsMultiLessonMode(false);
    setSelectedLessons([]);
    setFilterStatus('all');
    setSearchQuery('');
  };

  const handleChangeMode = (mode: StudyMode) => {
    stopSpeaking();
    setActiveMode(mode);
    if (mode !== 'home') {
      setLastStudyMode(mode);
      try {
        localStorage.setItem(LAST_MODE_STORAGE_KEY, mode);
      } catch {
        // Ignore
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHomeLaunch = (target: HomeHubLaunchTarget['type']) => {
    stopSpeaking();
    switch (target) {
      case 'flashcard':
        handleChangeMode('flashcard');
        break;
      case 'flashcard-due':
        setFilterStatus('due');
        handleChangeMode('flashcard');
        break;
      case 'quiz-kanji-type':
        setQuizInitDir('kanji-hira');
        setQuizInitReadingStyle('type');
        setQuizLaunchKey((k) => k + 1);
        setQuizTab('mcq');
        handleChangeMode('quiz');
        break;
      case 'quiz-mcq':
        setQuizInitDir('jp-vi');
        setQuizInitReadingStyle('mcq');
        setQuizLaunchKey((k) => k + 1);
        setQuizTab('mcq');
        handleChangeMode('quiz');
        break;
      case 'mock':
        setQuizTab('mock');
        handleChangeMode('quiz');
        break;
      case 'listen-mcq':
        setListenInitActivity('sentence-mcq');
        setQuizLaunchKey((k) => k + 1);
        setQuizTab('listen-speak');
        handleChangeMode('quiz');
        break;
      case 'speaking':
        setListenInitActivity('speaking');
        setQuizLaunchKey((k) => k + 1);
        setQuizTab('listen-speak');
        handleChangeMode('quiz');
        break;
      case 'speedrun':
        setQuizTab('speedrun');
        handleChangeMode('quiz');
        break;
      case 'sentence-build':
        setSentenceTab('build');
        handleChangeMode('sentence');
        break;
      case 'sentence-cloze':
        setSentenceTab('cloze');
        handleChangeMode('sentence');
        break;
      case 'match':
        handleChangeMode('match');
        break;
      case 'memory':
        handleChangeMode('memory');
        break;
      case 'list':
        handleChangeMode('list');
        break;
      case 'error-book':
        setIsErrorBookOpen(true);
        break;
      case 'multi-lesson':
        setIsMultiLessonMode(true);
        setIsPanelOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
    }
  };

  const handleImportVocab = (items: VocabItem[], replace: boolean) => {
    const next = replace ? items : [...vocabList, ...items];
    setVocabList(next);
    try {
      localStorage.setItem(CUSTOM_VOCAB_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    setSelectedChapter('all');
    setSelectedLesson('all');
    setIsMultiLessonMode(false);
    setSelectedLessons([]);
    setFilterStatus('all');
    setSearchQuery('');
  };

  const handleResetDefaultVocab = () => {
    setVocabList(INITIAL_VOCAB);
    try {
      localStorage.removeItem(CUSTOM_VOCAB_STORAGE_KEY);
    } catch {
      // Ignore
    }
    handleResetFilters();
  };

  const activeLessonObj =
    selectedLesson === 'all'
      ? null
      : availableLessons.find((l) => l.id === selectedLesson) ?? null;

  const activeChapterObj =
    selectedChapter === 'all'
      ? null
      : availableChapters.find((c) => c.id === selectedChapter) ?? null;

  const activeLessonLabel =
    isMultiLessonMode && selectedLessons.length > 0
      ? (() => {
          const picked = selectedLessons
            .map((id) => availableLessons.find((l) => l.id === id))
            .filter((l): l is NonNullable<typeof l> => Boolean(l));
          if (picked.length === 1) {
            const l = picked[0];
            return `${l.chapter === 13 ? '' : `C${l.chapter} · `}${
              l.lessonNum === 6 ? l.title : `Bài ${l.lessonNum}: ${l.title}`
            }`;
          }
          const shortNames = picked
            .slice(0, 3)
            .map((l) => `${l.chapter === 13 ? 'BS' : `C${l.chapter}`}${l.lessonNum === 6 ? '' : `·B${l.lessonNum}`}`)
            .join(', ');
          return `Hỗn hợp ${picked.length} bài (${shortNames}${picked.length > 3 ? ', ...' : ''})`;
        })()
      : activeLessonObj
      ? `${activeLessonObj.chapter === 13 ? '' : `C${activeLessonObj.chapter} · `}${
          activeLessonObj.lessonNum === 6
            ? activeLessonObj.title
            : `Bài ${activeLessonObj.lessonNum}: ${activeLessonObj.title}`
        }`
      : activeChapterObj
      ? activeChapterObj.id === 13
        ? activeChapterObj.title
        : `Chương ${activeChapterObj.id}: ${activeChapterObj.title}`
      : `Tất cả ${availableChapters.length} chương`;

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <Header
        isPanelOpen={isPanelOpen}
        onTogglePanel={() => setIsPanelOpen((o) => !o)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedChapter={selectedChapter}
        onChapterChange={handleChapterChange}
        availableChapters={availableChapters}
        selectedLesson={selectedLesson}
        onLessonChange={setSelectedLesson}
        isMultiLessonMode={isMultiLessonMode}
        onToggleMultiLessonMode={handleToggleMultiLessonMode}
        selectedLessons={selectedLessons}
        onToggleLessonInMix={handleToggleLessonInMix}
        onSelectAllLessonsInChapter={handleSelectAllLessonsInChapter}
        onClearSelectedLessons={handleClearSelectedLessons}
        availableLessons={availableLessons}
        filterStatus={filterStatus}
        onFilterStatusChange={setFilterStatus}
        filteredCount={filteredWords.length}
        totalCount={vocabList.length}
        dueCount={dueCount}
        errorCount={errorCount}
        hardCount={hardCount}
        masteredCount={masteredCount}
        dailyGoal={dailyStats.goal}
        onDailyGoalChange={handleDailyGoalChange}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        showAdminTools={false}
        onOpenImport={() => setIsImportOpen(true)}
        onExportHtml={() => downloadStandaloneHtml(vocabList)}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        backupMessage={backupMessage}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        isHome={activeMode === 'home'}
        onGoHome={() => handleChangeMode('home')}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-3.5 sm:px-6 pt-2 pb-16">
        {activeMode !== 'home' && (
          <>
            {/* Daily goal / SRS / Error Notebook compact strip */}
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200/80 rounded-xl px-3 py-1 text-xs">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <span className="inline-flex items-center gap-1 font-semibold text-amber-600 whitespace-nowrap tabular-nums">
                  <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  {dailyStats.streak} ngày
                </span>
                <div className="flex items-center gap-2 min-w-0 flex-1 max-w-[160px]">
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        dailyStats.reviewed >= dailyStats.goal ? 'bg-emerald-500' : 'bg-teal-500'
                      }`}
                      style={{
                        width: `${Math.min(100, Math.round((dailyStats.reviewed / dailyStats.goal) * 100))}%`,
                      }}
                    />
                  </div>
                  <span className="text-slate-600 font-medium tabular-nums whitespace-nowrap">
                    {dailyStats.reviewed}/{dailyStats.goal}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsErrorBookOpen(true)}
                  className={`min-h-[28px] px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    errorCount > 0
                      ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  <BookX className="w-3 h-3" />
                  <span>Sổ lỗi: {errorCount}</span>
                </button>

                {dueCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setFilterStatus(filterStatus === 'due' ? 'all' : 'due');
                      handleChangeMode('flashcard');
                    }}
                    className={`min-h-[28px] px-2.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      filterStatus === 'due'
                        ? 'bg-sky-600 text-white'
                        : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
                    }`}
                  >
                    {filterStatus === 'due' ? 'Đang ôn' : `Cần ôn: ${dueCount}`}
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-400 whitespace-nowrap hidden sm:inline">
                    {dailyStats.reviewed >= dailyStats.goal ? 'Đạt mục tiêu ✓' : 'Chưa đến hạn'}
                  </span>
                )}
              </div>
            </div>

            {/* Quiet context subtitle */}
            <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] text-slate-500">
              <p className="truncate">
                <span className="font-medium text-slate-700">{activeLessonLabel}</span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span className="tabular-nums">{filteredWords.length} từ</span>
                {activeMode === 'sentence' && (
                  <>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span className="tabular-nums">{sentenceCount} câu ví dụ</span>
                  </>
                )}
                {filterStatus !== 'all' && (
                  <>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>
                      {filterStatus === 'due'
                        ? 'Cần ôn hôm nay'
                        : filterStatus === 'error'
                        ? 'Sổ ghi lỗi'
                        : filterStatus === 'hard'
                        ? 'Từ khó ★'
                        : filterStatus === 'mastered'
                        ? 'Đã thuộc ✓'
                        : 'Chưa thuộc'}
                    </span>
                  </>
                )}
              </p>
            </div>
          </>
        )}

        {/* Transient SRS / Error Notebook graduation feedback */}
        {notice && (
          <div className="mb-2 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium text-center animate-gentle-in">
            {notice}
          </div>
        )}

        <div className="animate-gentle-in" key={activeMode}>
          {activeMode === 'home' && (
            <HomeHub
              totalWords={vocabList.length}
              chapterCount={availableChapters.length}
              lessonCount={availableLessons.length}
              masteredCount={masteredCount}
              dueCount={dueCount}
              errorCount={errorCount}
              dailyReviewed={dailyStats.reviewed}
              dailyGoal={dailyStats.goal}
              streak={dailyStats.streak}
              lastModeLabel={MODE_LABELS[lastStudyMode]}
              onContinue={() => handleChangeMode(lastStudyMode)}
              onLaunch={handleHomeLaunch}
            />
          )}

          {activeMode === 'flashcard' && (
            <FlashcardMode
              words={filteredWords}
              hardSet={hardSet}
              masteredSet={masteredSet}
              srsMap={srsMap}
              onRateWord={handleRateWord}
              onToggleHard={toggleHard}
              onToggleMastered={toggleMastered}
              onResetFilters={handleResetFilters}
            />
          )}

          {activeMode === 'quiz' && (
            <div className="space-y-2.5">
              {quizTab === 'mcq' ? (
                <QuizMode
                  key={`mcq-${quizLaunchKey}`}
                  words={filteredWords}
                  allWords={vocabList}
                  hardSet={hardSet}
                  initialDirection={quizInitDir}
                  initialReadingStyle={quizInitReadingStyle}
                  onToggleHard={toggleHard}
                  onWordResult={handleWordResult}
                  onResetFilters={handleResetFilters}
                />
              ) : quizTab === 'mock' ? (
                <MockExamMode
                  words={filteredWords}
                  allWords={vocabList}
                  hardSet={hardSet}
                  onMarkManyHard={markManyHard}
                  onRecordPractice={handleRecordPractice}
                  onBatchWordResults={handleBatchWordResults}
                  onResetFilters={handleResetFilters}
                />
              ) : quizTab === 'listen-speak' ? (
                <ListeningSpeakingMode
                  key={`ls-${quizLaunchKey}`}
                  words={filteredWords}
                  allWords={vocabList}
                  initialActivity={listenInitActivity}
                  onWordResult={handleWordResult}
                  onResetFilters={handleResetFilters}
                />
              ) : (
                <SpeedRunMode
                  words={filteredWords}
                  allWords={vocabList}
                  onResetFilters={handleResetFilters}
                />
              )}

              <div className="pt-1 border-t border-slate-200/60">
                <div className="max-w-lg mx-auto grid grid-cols-4 gap-1 p-1 bg-slate-200/70 rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setQuizTab('mcq');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`min-h-[38px] min-w-0 px-0.5 sm:px-2 rounded-lg text-[10.5px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      quizTab === 'mcq'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Trắc nghiệm
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setQuizTab('mock');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`min-h-[38px] min-w-0 px-0.5 sm:px-2 rounded-lg text-[10.5px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      quizTab === 'mock'
                        ? 'bg-white text-teal-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Đề JLPT
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setQuizTab('listen-speak');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`min-h-[38px] min-w-0 px-0.5 sm:px-2 rounded-lg text-[10.5px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      quizTab === 'listen-speak'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Nghe & Nói
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setQuizTab('speedrun');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`min-h-[38px] min-w-0 px-0.5 sm:px-2 rounded-lg text-[10.5px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      quizTab === 'speedrun'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Phản xạ
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeMode === 'match' && (
            <MatchMode
              words={filteredWords}
              allWords={vocabList}
              onResetFilters={handleResetFilters}
            />
          )}

          {activeMode === 'sentence' && (
            <div className="space-y-2.5">
              {sentenceTab === 'build' ? (
                <SentenceBuilderMode
                  words={filteredWords}
                  onWordResult={handleWordResult}
                  onResetFilters={handleResetFilters}
                />
              ) : (
                <ClozeMode
                  words={filteredWords}
                  allWords={vocabList}
                  hardSet={hardSet}
                  onToggleHard={toggleHard}
                  onWordResult={handleWordResult}
                  onResetFilters={handleResetFilters}
                />
              )}

              <div className="pt-1 border-t border-slate-200/60">
                <div className="max-w-sm mx-auto grid grid-cols-2 gap-1 p-1 bg-slate-200/70 rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setSentenceTab('build');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      sentenceTab === 'build'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Sắp xếp câu
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setSentenceTab('cloze');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      sentenceTab === 'cloze'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Điền chỗ trống
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeMode === 'memory' && (
            <MemoryMatchMode
              words={filteredWords}
              allWords={vocabList}
              onResetFilters={handleResetFilters}
            />
          )}

          {activeMode === 'list' && (
            <ListMode
              words={filteredWords}
              hardSet={hardSet}
              masteredSet={masteredSet}
              onToggleHard={toggleHard}
              onToggleMastered={toggleMastered}
              onResetFilters={handleResetFilters}
            />
          )}
        </div>
      </main>

      <BottomNav activeMode={activeMode} onChangeMode={handleChangeMode} />

      <ImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImport={handleImportVocab}
        onResetDefault={handleResetDefaultVocab}
      />

      <ErrorBookModal
        isOpen={isErrorBookOpen}
        onClose={() => setIsErrorBookOpen(false)}
        errorBook={errorBook}
        allWords={vocabList}
        onPracticeFlashcard={() => {
          handleResetFilters();
          setFilterStatus('error');
          setActiveMode('flashcard');
        }}
        onPracticeQuiz={() => {
          handleResetFilters();
          setFilterStatus('error');
          setQuizTab('mcq');
          setActiveMode('quiz');
        }}
      />
    </div>
  );
}
