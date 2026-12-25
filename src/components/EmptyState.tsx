import React from 'react';
import { FilterX } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  onResetFilters: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'Không tìm thấy từ vựng phù hợp',
  description = 'Thử xóa bớt bộ lọc, chọn bài khác hoặc tìm với từ khóa ngắn hơn.',
  onResetFilters,
}) => {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-8 sm:p-10 text-center max-w-md mx-auto mt-6">
      <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-4">
        <FilterX className="w-6 h-6" />
      </div>
      <h2 className="text-base font-semibold text-slate-900 mb-1.5">{title}</h2>
      <p className="text-sm text-slate-500 leading-relaxed mb-5">{description}</p>
      <button
        type="button"
        onClick={onResetFilters}
        className="min-h-[44px] px-5 rounded-xl bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 transition-colors cursor-pointer"
      >
        Hiển thị tất cả từ vựng
      </button>
    </div>
  );
};
