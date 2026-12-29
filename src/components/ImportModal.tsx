import React, { useState } from 'react';
import { X, Upload, RotateCcw, Check } from 'lucide-react';
import { VocabItem, SentenceToken } from '../types';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (items: VocabItem[], replace: boolean) => void;
  onResetDefault: () => void;
}

const PARTICLE_SET = new Set([
  'は',
  'が',
  'を',
  'に',
  'で',
  'へ',
  'と',
  'から',
  'まで',
  'も',
  'の',
  'や',
  'について',
  'によって',
  'として',
  'には',
  'では',
  'ように',
  'なので',
]);

function autoTokenizeSentence(sentence: string): SentenceToken[] {
  const clean = sentence.trim();
  if (!clean) return [];
  // If user already inserted spaces or slashes, use them
  if (clean.includes(' ') || clean.includes('/')) {
    return clean
      .split(/[\s/]+/)
      .filter(Boolean)
      .map((part) => ({
        text: part,
        isParticle: PARTICLE_SET.has(part),
      }));
  }
  // Fallback: split around common single-char particles conservatively
  const parts = clean.split(/(は|が|を|に|で|へ|と|の|も)/).filter(Boolean);
  return parts.map((part) => ({
    text: part,
    isParticle: PARTICLE_SET.has(part),
  }));
}

export const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  onClose,
  onImport,
  onResetDefault,
}) => {
  const [rawText, setRawText] = useState('');
  const [replaceExisting, setReplaceExisting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleImport = () => {
    setError(null);
    setSuccessMsg(null);
    const trimmed = rawText.trim();
    if (!trimmed) {
      setError('Vui lòng dán danh sách từ vựng dạng JSON hoặc từng dòng phân cách bằng dấu |.');
      return;
    }

    const parsed: VocabItem[] = [];
    const ts = Date.now();

    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        const json = JSON.parse(trimmed);
        const list = Array.isArray(json) ? json : [json];
        list.forEach((entry, idx) => {
          if (!entry || (!entry.kanji && !entry.hira) || !entry.meaning) return;
          const exampleJp = String(entry.exampleJp || entry.example || '');
          const tokens: SentenceToken[] = Array.isArray(entry.tokens)
            ? entry.tokens
            : exampleJp
            ? autoTokenizeSentence(exampleJp)
            : [];
          const lessonNum = Number(entry.lesson) || 1;
          parsed.push({
            id: entry.id ? String(entry.id) : `custom-${ts}-${idx}`,
            lesson: lessonNum,
            lessonTitle: String(entry.lessonTitle || `Bài ${lessonNum}`),
            kanji: String(entry.kanji || entry.hira),
            hira: String(entry.hira || entry.kanji),
            hanViet: String(entry.hanViet || ''),
            meaning: String(entry.meaning),
            pos: String(entry.pos || 'Từ vựng N2'),
            note: String(entry.note || ''),
            exampleJp,
            exampleVi: String(entry.exampleVi || ''),
            tokens,
          });
        });
      } catch {
        setError('JSON chưa đúng định dạng. Vui lòng kiểm tra lại dấu ngoặc và dấu phẩy.');
        return;
      }
    } else {
      const lines = trimmed.split('\n').map((l) => l.trim()).filter(Boolean);
      lines.forEach((line, idx) => {
        const cols = line.includes('|')
          ? line.split('|').map((c) => c.trim())
          : line.split('\t').map((c) => c.trim());
        if (cols.length < 3) return;
        const [kanji, hira, meaning, hanViet = '', note = '', exampleJp = '', exampleVi = '', lessonStr = '1'] = cols;
        const lessonNum = Math.max(1, parseInt(lessonStr, 10) || 1);
        parsed.push({
          id: `custom-${ts}-${idx}`,
          lesson: lessonNum,
          lessonTitle: `Bài ${lessonNum}`,
          kanji: kanji || hira,
          hira: hira || kanji,
          hanViet,
          meaning,
          pos: 'Từ vựng N2',
          note,
          exampleJp,
          exampleVi,
          tokens: exampleJp ? autoTokenizeSentence(exampleJp) : [],
        });
      });
    }

    if (parsed.length === 0) {
      setError('Không đọc được từ nào hợp lệ. Hãy kiểm tra lại định dạng mẫu bên dưới.');
      return;
    }

    onImport(parsed, replaceExisting);
    setSuccessMsg(`Đã nhập thành công ${parsed.length} từ vựng.`);
    setRawText('');
    window.setTimeout(() => {
      setSuccessMsg(null);
      onClose();
    }, 900);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Nhập danh sách từ vựng JLPT N2"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 backdrop-blur-xs p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full sm:max-w-xl rounded-t-3xl sm:rounded-2xl max-h-[88dvh] flex flex-col overflow-hidden animate-gentle-in shadow-xl">
        <div className="px-5 py-4 border-b border-slate-200/80 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Nhập danh sách từ vựng</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Hỗ trợ JSON hoặc từng dòng: Kanji | Hiragana | Nghĩa | Hán Việt | Ghi chú | Ví dụ JP | Ví dụ VI | Số bài
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={7}
            placeholder={`Ví dụ:\n合格|ごうかく|đỗ, thi đậu|Hợp cách|Đi với に|試験に合格した。|Tôi đã thi đậu kỳ thi.|1\n調査|ちょうさ|điều tra, khảo sát|Điều tra||実態を調査する。|Khảo sát thực tế.|2`}
            className="w-full rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm font-jp text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
          />

          <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={replaceExisting}
              onChange={(e) => setReplaceExisting(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
            />
            <span>Thay thế toàn bộ danh sách hiện tại (bỏ chọn để thêm nối tiếp)</span>
          </label>

          {error && (
            <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200/80 rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}
          {successMsg && (
            <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200/80 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </p>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
          <button
            type="button"
            onClick={() => {
              onResetDefault();
              onClose();
            }}
            className="min-h-[42px] px-3.5 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-200/70 flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Khôi phục bộ từ mặc định</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-200/70 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleImport}
              className="min-h-[42px] px-4 rounded-xl bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Nhập ngay</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
