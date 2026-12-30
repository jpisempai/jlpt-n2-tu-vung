import React from 'react';
import {
  Layers,
  CircleHelp,
  Link2,
  Puzzle,
  LayoutGrid,
  List,
} from 'lucide-react';
import { StudyMode } from '../types';

interface BottomNavProps {
  activeMode: StudyMode;
  onChangeMode: (mode: StudyMode) => void;
}

const NAV_ITEMS: {
  id: StudyMode;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'flashcard', label: 'Flashcard', icon: Layers },
  { id: 'quiz', label: 'Quiz', icon: CircleHelp },
  { id: 'match', label: 'Nối từ', icon: Link2 },
  { id: 'sentence', label: 'Ghép câu', icon: Puzzle },
  { id: 'memory', label: 'Lật hình', icon: LayoutGrid },
  { id: 'list', label: 'Danh sách', icon: List },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeMode,
  onChangeMode,
}) => {
  return (
    <nav
      aria-label="Chế độ học"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/85 pb-safe"
    >
      <div className="max-w-3xl mx-auto grid grid-cols-6 h-14">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeMode === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeMode(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[48px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-500 ${
                isActive
                  ? 'text-teal-700'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <span
                className={`px-3 py-0.5 rounded-xl flex items-center justify-center transition-colors ${
                  isActive ? 'bg-teal-50' : ''
                }`}
              >
                <Icon className="w-[19px] h-[19px] shrink-0" />
              </span>
              <span
                className={`text-[10px] sm:text-[11px] leading-none whitespace-nowrap truncate max-w-full px-1 ${
                  isActive ? 'font-semibold' : 'font-medium'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
