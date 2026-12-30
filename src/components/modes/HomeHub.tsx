import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookX,
  Flame,
  Headphones,
  Keyboard,
  Layers,
  LayoutGrid,
  Link2,
  List,
  Mic,
  Puzzle,
  ShieldCheck,
  SlidersHorizontal,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import kazeHeroImg from '../../assets/images/kaze_academy_hero_1798625288441.jpg';

export interface HomeHubLaunchTarget {
  type:
    | 'flashcard'
    | 'flashcard-due'
    | 'quiz-kanji-type'
    | 'quiz-mcq'
    | 'mock'
    | 'listen-mcq'
    | 'speaking'
    | 'speedrun'
    | 'sentence-build'
    | 'sentence-cloze'
    | 'match'
    | 'memory'
    | 'list'
    | 'error-book'
    | 'multi-lesson';
}

interface HomeHubProps {
  totalWords: number;
  chapterCount: number;
  lessonCount: number;
  masteredCount: number;
  dueCount: number;
  errorCount: number;
  dailyReviewed: number;
  dailyGoal: number;
  streak: number;
  lastModeLabel: string;
  onContinue: () => void;
  onLaunch: (target: HomeHubLaunchTarget['type']) => void;
}

interface SpotlightItem {
  id: HomeHubLaunchTarget['type'];
  title: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
  iconTone: string;
  cardClass?: string;
}

const FLAGSHIP_FEATURES: SpotlightItem[] = [
  {
    id: 'speaking',
    title: 'Shadowing & Thu âm',
    desc: 'Nghe mẫu, đọc đuổi và tự đối chiếu giọng nói.',
    icon: Mic,
    iconTone: 'bg-teal-600 text-white shadow-xs',
    cardClass: 'kaze-spotlight-teal',
  },
  {
    id: 'listen-mcq',
    title: 'Nghe câu bẫy sát nghĩa',
    desc: 'Đổi nhẹ số liệu, thời gian, phủ định để luyện nghe thật.',
    icon: Headphones,
    iconTone: 'bg-sky-600 text-white shadow-xs',
    cardClass: 'kaze-spotlight-sky',
  },
];

const CORE_FEATURES: SpotlightItem[] = [
  {
    id: 'quiz-kanji-type',
    title: 'Tự gõ Hira',
    desc: 'Gõ tay Kanji → Hiragana.',
    icon: Keyboard,
    iconTone: 'bg-emerald-50 text-emerald-700',
  },
  {
    id: 'flashcard',
    title: 'Flashcard SRS',
    desc: 'Tự hẹn lịch ôn từng từ.',
    icon: Layers,
    iconTone: 'bg-sky-50 text-sky-700',
  },
  {
    id: 'mock',
    title: 'Đề thi thử N2',
    desc: '問題1, 2, 4, 8 ★ bấm giờ.',
    icon: Trophy,
    iconTone: 'bg-amber-50 text-amber-700',
  },
  {
    id: 'sentence-build',
    title: 'Ghép câu ★',
    desc: 'Xếp câu sao & điền trống.',
    icon: Puzzle,
    iconTone: 'bg-teal-50 text-teal-700',
  },
  {
    id: 'error-book',
    title: 'Sổ lỗi 3/3',
    desc: 'Đúng 3 lần cách ≥ 4 giờ.',
    icon: ShieldCheck,
    iconTone: 'bg-rose-50 text-rose-700',
  },
  {
    id: 'multi-lesson',
    title: 'Trộn nhiều bài',
    desc: 'Gom bài xuyên chương.',
    icon: SlidersHorizontal,
    iconTone: 'bg-slate-100 text-slate-700',
  },
];

const QUICK_GAMES: {
  id: HomeHubLaunchTarget['type'];
  title: string;
  sub: string;
  icon: React.FC<{ className?: string }>;
  tone: string;
}[] = [
  {
    id: 'match',
    title: 'Nối từ',
    sub: 'Cặp Nhật – Việt',
    icon: Link2,
    tone: 'bg-teal-50 text-teal-700',
  },
  {
    id: 'memory',
    title: 'Lật hình',
    sub: '6–8 cặp thẻ',
    icon: LayoutGrid,
    tone: 'bg-sky-50 text-sky-700',
  },
  {
    id: 'speedrun',
    title: 'Phản xạ 60s',
    sub: 'Đúng / Sai nhanh',
    icon: Zap,
    tone: 'bg-amber-50 text-amber-700',
  },
  {
    id: 'list',
    title: 'Danh sách',
    sub: 'Đọc tự động',
    icon: List,
    tone: 'bg-emerald-50 text-emerald-700',
  },
];

export const HomeHub: React.FC<HomeHubProps> = ({
  totalWords,
  chapterCount,
  lessonCount,
  masteredCount,
  dueCount,
  errorCount,
  dailyReviewed,
  dailyGoal,
  streak,
  lastModeLabel,
  onContinue,
  onLaunch,
}) => {
  const goalPct = Math.min(100, dailyGoal > 0 ? Math.round((dailyReviewed / dailyGoal) * 100) : 0);
  const ringRadius = 19;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - goalPct / 100);
  const masteredPct = totalWords > 0 ? Math.round((masteredCount / totalWords) * 100) : 0;

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Vibrant Kaze coastal-breeze compact Hero */}
      <section className="kaze-hero relative rounded-2xl overflow-hidden text-white">
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_185px] lg:grid-cols-[1fr_260px] items-stretch">
          <div className="relative z-10 p-3.5 sm:p-5 flex flex-col justify-between gap-2.5 sm:gap-3">
            <div className="flex items-start justify-between gap-2.5">
              <div className="min-w-0 space-y-1">
                <p className="text-[11px] font-medium tracking-wide text-teal-100">
                  Kaze Academy · JLPT N2
                </p>
                <h1 className="font-display text-[20px] sm:text-[26px] font-bold tracking-[-0.02em] leading-[1.15] text-white text-balance">
                  Học {totalWords.toLocaleString('vi-VN')} từ N2 nhớ sâu, phản xạ thật
                </h1>
                <p className="text-[11.5px] sm:text-xs text-teal-50/90 leading-snug tabular-nums">
                  {chapterCount} chương · {lessonCount} bài · Thuộc {masteredCount} ({masteredPct}%)
                  <span className="mx-1.5 text-white/40" aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-0.5 font-semibold text-amber-200 whitespace-nowrap">
                    <Flame className="w-3 h-3 fill-amber-300 text-amber-300" />
                    {streak} ngày
                  </span>
                </p>
              </div>

              {/* Frosted glass progress dial */}
              <div
                className="relative w-12 h-12 shrink-0 rounded-full bg-white/12 backdrop-blur-xs"
                title={`Mục tiêu hôm nay: ${dailyReviewed}/${dailyGoal}`}
                aria-label={`Tiến độ hôm nay ${dailyReviewed}/${dailyGoal}`}
              >
                <svg viewBox="0 0 46 46" className="w-full h-full -rotate-90">
                  <circle
                    cx="23"
                    cy="23"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.24)"
                    strokeWidth="4"
                  />
                  <circle
                    cx="23"
                    cy="23"
                    r={ringRadius}
                    fill="none"
                    stroke={goalPct >= 100 ? '#A7F3D0' : '#FFFFFF'}
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-500"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white tabular-nums">
                  {dailyReviewed}/{dailyGoal}
                </span>
              </div>
            </div>

            {/* Single-row high-contrast action strip (fits cleanly at 360px) */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={onContinue}
                className="kaze-hero-cta flex-1 sm:flex-none justify-center min-h-[40px] px-3.5 sm:px-4 rounded-xl text-[12.5px] sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.97]"
              >
                <span className="sm:hidden">{dailyReviewed > 0 ? 'Học tiếp' : 'Bắt đầu học'}</span>
                <span className="hidden sm:inline">
                  {dailyReviewed > 0 ? `Tiếp: ${lastModeLabel}` : 'Bắt đầu học'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>

              {dueCount > 0 && (
                <button
                  type="button"
                  onClick={() => onLaunch('flashcard-due')}
                  className="kaze-hero-glass min-h-[40px] px-2.5 sm:px-3 rounded-xl text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
                >
                  <Timer className="w-3.5 h-3.5 shrink-0" />
                  <span className="sm:hidden">Ôn {dueCount}</span>
                  <span className="hidden sm:inline">Cần ôn: {dueCount}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onLaunch('error-book')}
                className="kaze-hero-glass min-h-[40px] px-2.5 sm:px-3 rounded-xl text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
              >
                <BookX className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">Lỗi {errorCount}</span>
                <span className="hidden sm:inline">Sổ lỗi: {errorCount}</span>
              </button>
            </div>
          </div>

          {/* Right visual panel with seamless coastal scrim */}
          <div className="hidden sm:block relative overflow-hidden">
            <img
              src={kazeHeroImg}
              alt="Góc học tiếng Nhật JLPT N2 tại Kaze Academy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-right"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-sky-600/75 via-sky-600/20 to-transparent pointer-events-none"
            />
          </div>
        </div>
      </section>

      {/* Feature Hierarchy: 2 flagship horizontal spotlights + symmetric 6-card grid */}
      <section className="space-y-2">
        <div className="flex items-baseline justify-between px-0.5">
          <h2 className="font-display text-[15px] sm:text-base font-bold tracking-tight text-slate-900">
            Tính năng nổi bật
          </h2>
          <span className="text-[11px] text-slate-500">Chạm để mở ngay</span>
        </div>

        {/* Flagship 2-card spotlight (full-width rows on mobile = zero truncation) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
          {FLAGSHIP_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <button
                key={feat.id}
                type="button"
                onClick={() => onLaunch(feat.id)}
                className={`kaze-tile group text-left rounded-2xl px-3 py-2.5 sm:p-3.5 flex items-center gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${feat.cardClass}`}
              >
                <span
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${feat.iconTone}`}
                >
                  <Icon className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[13.5px] sm:text-[14px] font-semibold text-slate-900 leading-tight">
                    {feat.title}
                  </h3>
                  <p className="text-[11.5px] text-slate-600 leading-snug line-clamp-1 sm:line-clamp-2 mt-0.5">
                    {feat.desc}
                  </p>
                </div>
                <ArrowUpRight className="w-4 h-4 shrink-0 text-teal-700 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            );
          })}
        </div>

        {/* 6 core study features — perfectly balanced 2×3 mobile / 3×2 desktop */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">
          {CORE_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <button
                key={feat.id}
                type="button"
                onClick={() => onLaunch(feat.id)}
                className="kaze-tile group text-left rounded-2xl bg-white border border-slate-200/85 hover:border-teal-300 px-2.5 py-2.5 sm:p-3 flex items-start gap-2 sm:gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
              >
                <span
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${feat.iconTone}`}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[12.5px] sm:text-[13px] font-semibold text-slate-900 leading-tight">
                    {feat.title}
                  </h3>
                  <p className="text-[10.5px] sm:text-[11px] text-slate-500 leading-snug line-clamp-2 mt-0.5">
                    {feat.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Practice Mini-Deck */}
      <section className="space-y-1.5 sm:space-y-2">
        <h2 className="font-display text-[15px] sm:text-base font-bold tracking-tight text-slate-900 px-0.5">
          Luyện nhanh
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
          {QUICK_GAMES.map((g) => {
            const Icon = g.icon;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => onLaunch(g.id)}
                className="kaze-tile text-left bg-white border border-slate-200/85 hover:border-teal-300 rounded-2xl px-2.5 py-2 sm:px-3 sm:py-2.5 flex items-center gap-2 sm:gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
              >
                <span
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${g.tone}`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs sm:text-[13px] font-semibold text-slate-900 leading-tight">
                    {g.title}
                  </p>
                  <p className="text-[10.5px] text-slate-500 truncate">{g.sub}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

    </div>
  );
};
