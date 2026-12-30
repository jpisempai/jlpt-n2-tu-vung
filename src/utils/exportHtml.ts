import { VocabItem } from '../types';

export function downloadStandaloneHtml(vocab: VocabItem[]): void {
  const safeDataJson = JSON.stringify(vocab).replace(/<\//g, '<\\/');

  const html = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="referrer" content="no-referrer" />
  <title>Kaze Academy N2 – Học từ vựng JLPT N2, Shadowing &amp; SRS</title>
  <meta name="description" content="Kaze Academy N2: học 1.655 từ vựng JLPT N2 theo 13 chương bằng Flashcard 3D SRS, Shadowing thu âm, nghe câu bẫy sát nghĩa, tự gõ Kanji → Hiragana, ghép câu ★ và Sổ ghi lỗi 3/3." />
  <meta name="keywords" content="Kaze Academy, Kaze Academy N2, từ vựng JLPT N2, học tiếng Nhật N2, shadowing tiếng Nhật, SRS JLPT N2, flashcard N2, luyện thi JLPT N2" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Kaze Academy N2" />
  <meta property="og:locale" content="vi_VN" />
  <meta property="og:title" content="Kaze Academy N2 – Học từ vựng JLPT N2, Shadowing &amp; SRS" />
  <meta property="og:description" content="Học 1.655 từ vựng JLPT N2 với Flashcard 3D SRS, Shadowing thu âm, nghe câu bẫy sát nghĩa, tự gõ Kanji → Hiragana, ghép câu ★ và Sổ ghi lỗi 3/3." />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="Kaze Academy N2 – Học từ vựng JLPT N2, Shadowing &amp; SRS" />
  <meta name="twitter:description" content="Học 1.655 từ vựng JLPT N2 với Flashcard 3D SRS, Shadowing thu âm, nghe câu bẫy sát nghĩa, tự gõ Kanji → Hiragana và Sổ ghi lỗi 3/3." />
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;600;700&family=Outfit:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <script>
    try {
      if (localStorage.getItem('jlpt-n2-theme-v1') === 'dark') {
        document.documentElement.classList.add('dark');
      }
    } catch (e) {}
  </script>
  <style>
    body {
      font-family: 'Plus Jakarta Sans', 'Noto Sans JP', system-ui, sans-serif;
      background-color: #F4F8FA;
      background-image:
        radial-gradient(ellipse 80% 45% at 15% -5%, rgba(20, 184, 166, 0.11), transparent 60%),
        radial-gradient(ellipse 65% 40% at 90% 0%, rgba(56, 189, 248, 0.11), transparent 55%);
      background-repeat: no-repeat;
      color: #0F172A;
    }
    .font-display { font-family: 'Outfit', 'Plus Jakarta Sans', 'Noto Sans JP', system-ui, sans-serif; }
    .font-jp { font-family: 'Noto Sans JP', 'Plus Jakarta Sans', sans-serif; }
    .kaze-brand-mark { background: linear-gradient(135deg, #0D9488 0%, #0EA5E9 100%); box-shadow: 0 4px 12px rgba(13, 148, 136, 0.28); }
    .kaze-hero { background: linear-gradient(125deg, #0F766E 0%, #0D9488 46%, #0284C7 100%); box-shadow: 0 14px 36px -12px rgba(13, 148, 136, 0.38); }
    .kaze-hero-cta { background-color: #FFFFFF; color: #0F766E; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.14); }
    .kaze-hero-cta:hover { background-color: #F0FDFA; }
    .kaze-hero-glass { background-color: rgba(255, 255, 255, 0.14); border: 1px solid rgba(255, 255, 255, 0.24); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
    .kaze-hero-glass:hover { background-color: rgba(255, 255, 255, 0.22); }
    .kaze-spotlight-teal { background: linear-gradient(155deg, #F0FDFA 0%, #E6FFFA 100%); border: 1px solid rgba(20, 184, 166, 0.24); }
    .kaze-spotlight-teal:hover { border-color: rgba(13, 148, 136, 0.5); box-shadow: 0 10px 24px -10px rgba(13, 148, 136, 0.24); }
    .kaze-spotlight-sky { background: linear-gradient(155deg, #F0F9FF 0%, #E0F2FE 100%); border: 1px solid rgba(14, 165, 233, 0.24); }
    .kaze-spotlight-sky:hover { border-color: rgba(2, 132, 199, 0.5); box-shadow: 0 10px 24px -10px rgba(2, 132, 199, 0.22); }
    .kaze-tile { transition: transform 0.18s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.18s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.18s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.18s cubic-bezier(0.16, 1, 0.3, 1); }
    .kaze-tile:hover { transform: translateY(-2px); box-shadow: 0 10px 22px -12px rgba(15, 23, 42, 0.14); }
    .kaze-tile:active { transform: scale(0.98); }
    .perspective { perspective: 1200px; }
    .preserve-3d { transform-style: preserve-3d; }
    .backface-hidden { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
    .rotate-y-180 { transform: rotateY(180deg); }
    .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    html.dark { color-scheme: dark; }
    html.dark body {
      background-color: #090E1A;
      background-image:
        radial-gradient(ellipse 80% 45% at 15% -5%, rgba(20, 184, 166, 0.14), transparent 60%),
        radial-gradient(ellipse 65% 40% at 90% 0%, rgba(56, 189, 248, 0.12), transparent 55%);
      background-repeat: no-repeat;
      color: #E2E8F0;
    }
    html.dark .kaze-hero { background: linear-gradient(125deg, #115E59 0%, #0F3D5E 55%, #172554 100%); box-shadow: 0 16px 38px -12px rgba(0, 0, 0, 0.55); border: 1px solid rgba(45, 212, 191, 0.2); }
    html.dark .kaze-hero-cta { background-color: #5EEAD4; color: #042F2E; }
    html.dark .kaze-hero-cta:hover { background-color: #99F6E4; }
    html.dark .kaze-spotlight-teal { background: linear-gradient(155deg, rgba(13, 148, 136, 0.2) 0%, rgba(17, 24, 39, 0.92) 100%); border-color: rgba(45, 212, 191, 0.3); }
    html.dark .kaze-spotlight-teal:hover { border-color: rgba(94, 234, 212, 0.55); }
    html.dark .kaze-spotlight-sky { background: linear-gradient(155deg, rgba(14, 165, 233, 0.2) 0%, rgba(17, 24, 39, 0.92) 100%); border-color: rgba(56, 189, 248, 0.3); }
    html.dark .kaze-spotlight-sky:hover { border-color: rgba(125, 211, 252, 0.55); }
    html.dark .kaze-tile:hover { box-shadow: 0 10px 24px -12px rgba(0, 0, 0, 0.5); }
    html.dark .bg-white { background-color: #111827 !important; }
    html.dark .bg-white\\/92 { background-color: rgba(17, 24, 39, 0.92) !important; }
    html.dark .bg-white\\/95 { background-color: rgba(17, 24, 39, 0.95) !important; }
    html.dark .bg-slate-50 { background-color: #172033 !important; }
    html.dark .bg-slate-100 { background-color: #1E293B !important; }
    html.dark .bg-slate-200, html.dark .bg-slate-200\\/60, html.dark .bg-slate-200\\/70 { background-color: #273449 !important; }
    html.dark .bg-slate-900 { background-color: #334155 !important; }
    html.dark .bg-slate-900\\/45 { background-color: rgba(2, 6, 23, 0.72) !important; }
    html.dark .bg-teal-50 { background-color: rgba(20, 184, 166, 0.14) !important; }
    html.dark .bg-sky-50 { background-color: rgba(56, 189, 248, 0.14) !important; }
    html.dark .bg-emerald-50 { background-color: rgba(16, 185, 129, 0.14) !important; }
    html.dark .bg-emerald-100 { background-color: rgba(16, 185, 129, 0.22) !important; }
    html.dark .bg-amber-50 { background-color: rgba(245, 158, 11, 0.14) !important; }
    html.dark .bg-rose-50 { background-color: rgba(244, 63, 94, 0.14) !important; }
    html.dark .border-slate-100 { border-color: #1E293B !important; }
    html.dark .border-slate-200, html.dark .border-slate-200\\/80 { border-color: #263348 !important; }
    html.dark .border-slate-300 { border-color: #334155 !important; }
    html.dark .divide-slate-100 > :not(:last-child) { border-color: #1E293B !important; }
    html.dark .border-teal-200, html.dark .border-teal-300 { border-color: rgba(45, 212, 191, 0.35) !important; }
    html.dark .border-sky-200 { border-color: rgba(56, 189, 248, 0.32) !important; }
    html.dark .border-emerald-200, html.dark .border-emerald-300 { border-color: rgba(52, 211, 153, 0.35) !important; }
    html.dark .border-amber-200 { border-color: rgba(251, 191, 36, 0.32) !important; }
    html.dark .border-rose-200, html.dark .border-rose-300 { border-color: rgba(251, 113, 133, 0.35) !important; }
    html.dark .text-slate-900 { color: #F1F5F9 !important; }
    html.dark .text-slate-800 { color: #E2E8F0 !important; }
    html.dark .text-slate-700 { color: #CBD5E1 !important; }
    html.dark .text-slate-600 { color: #94A3B8 !important; }
    html.dark .text-slate-500 { color: #8B9BB4 !important; }
    html.dark .text-slate-400 { color: #64748B !important; }
    html.dark .text-slate-300 { color: #475569 !important; }
    html.dark .text-teal-600, html.dark .text-teal-700 { color: #5EEAD4 !important; }
    html.dark .text-teal-800, html.dark .text-teal-900 { color: #99F6E4 !important; }
    html.dark .text-sky-700, html.dark .text-sky-800 { color: #7DD3FC !important; }
    html.dark .text-emerald-600, html.dark .text-emerald-700, html.dark .text-emerald-800, html.dark .text-emerald-900 { color: #6EE7B7 !important; }
    html.dark .text-amber-500, html.dark .text-amber-600, html.dark .text-amber-700, html.dark .text-amber-800, html.dark .text-amber-900 { color: #FCD34D !important; }
    html.dark .text-rose-600, html.dark .text-rose-700, html.dark .text-rose-800 { color: #FDA4AF !important; }
    html.dark .hover\\:border-teal-300:hover, html.dark .hover\\:border-teal-400:hover { border-color: rgba(45, 212, 191, 0.55) !important; }
    html.dark input, html.dark select, html.dark textarea { color-scheme: dark; }
    html.dark select option { background-color: #111827; color: #E2E8F0; }
  </style>
</head>
<body class="min-h-screen pb-18">
  <header class="sticky top-0 z-30 bg-white/92 backdrop-blur-lg border-b border-slate-200/80">
    <div class="max-w-4xl mx-auto px-4 h-12 flex items-center justify-between gap-2">
      <button id="brandBtn" class="font-display font-bold text-[15px] sm:text-base tracking-tight text-slate-900 whitespace-nowrap flex items-center gap-2 rounded-xl pr-1"><span class="kaze-brand-mark w-7 h-7 rounded-lg text-white font-jp font-bold text-sm flex items-center justify-center shrink-0">風</span><span>Kaze Academy N2</span></button>
      <div class="flex items-center gap-1.5 sm:gap-2">
        <span id="headerStat" class="hidden sm:inline text-xs text-slate-500 tabular-nums whitespace-nowrap"></span>
        <button id="themeToggleBtn" type="button" aria-label="Đổi giao diện sáng tối" class="min-h-[38px] min-w-[38px] rounded-xl bg-slate-100 text-slate-700 text-sm flex items-center justify-center">☾</button>
        <button id="toggleFilterBtn" class="min-h-[38px] px-3 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold whitespace-nowrap">Lọc</button>
      </div>
    </div>
    <div id="filterPanel" class="hidden border-t border-slate-200 bg-white">
      <div class="max-w-4xl mx-auto px-4 py-3 space-y-2.5">
        <input id="searchInput" type="search" placeholder="Tìm Kanji, Hiragana, nghĩa, câu ví dụ..." class="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-teal-500" />
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <select id="chapterSelect" class="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-teal-500"></select>
          <div id="lessonSlot"></div>
        </div>
        <div id="multiLessonPanel" class="hidden"></div>
        <div id="statusBar" class="flex gap-1.5 overflow-x-auto no-scrollbar"></div>
      </div>
    </div>
  </header>

  <div class="max-w-4xl mx-auto px-4 pt-3 space-y-2"><div id="dailyBar"></div><div id="noticeBar"></div></div>
  <main id="app" class="max-w-4xl mx-auto px-4 py-4"></main>
  <div id="errModal"></div>

  <nav class="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 pb-safe">
    <div id="bottomNav" class="max-w-3xl mx-auto grid grid-cols-6 h-14"></div>
  </nav>

  <script>
    const VOCAB = ${safeDataJson};
    const STORAGE_KEY = 'jlpt-n2-progress-v1';
    const SPEED_BEST_KEY = 'jlpt-n2-speedrun-best-v1';
    const LIST_PAGE_SIZE = 60;
    const DISTRACTOR_PARTICLES = ['は','が','を','に','で','へ','と','も','の','から','まで','より','や','だけ','ほど'];
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const chOf = (w) => (w.chapter != null ? w.chapter : w.lesson);
    const lnumOf = (w) => (w.lessonNum != null ? w.lessonNum : w.lesson);
    const lessonShort = (w) => (chOf(w) === 13 ? '' : 'C' + chOf(w) + ' · ') + (lnumOf(w) === 6 ? (w.lessonTitle || 'Bổ sung') : 'Bài ' + lnumOf(w));

    const KANJI_RE = /[\\u4e00-\\u9faf\\u3400-\\u4dbf\\uf900-\\ufaff\\u3005]/;
    const isKanjiWord = (w) => Boolean(w && KANJI_RE.test(w.kanji) && w.kanji.trim() !== w.hira.trim());
    const HIRA_TAIL_RE = /^[\\u3040-\\u309f]{0,3}/;
    const cleanJP = (s) => String(s||'').replace(/[（(][^）)]*[）)]/g, '').replace(/[〜～]/g, '').trim();
    const normJP = (s) => cleanJP(s).replace(/[\\s\\u3000。、.,！？!?「」『』・：:；;"'’‘\\-ー—]/g, '').toLowerCase().replace(/[\\u30a1-\\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

    function checkWordAnswer(input, target, blankText) {
      const u = normJP(input); if (!u) return false;
      const expand = (raw) => {
        const out = [];
        String(raw||'').split(/[／/・,、]/).forEach((p) => {
          const b = normJP(p); if (!b) return; out.push(b);
          if (b.endsWith('する') && b.length > 2) out.push(b.slice(0, -2));
          if (/[なにのと]$/.test(b) && b.length > 2) out.push(b.slice(0, -1));
        });
        return out;
      };
      if (blankText && (u === normJP(blankText) || (normJP(blankText).endsWith('する') && u === normJP(blankText).slice(0, -2)))) return true;
      return expand(target.kanji).includes(u) || expand(target.hira).includes(u);
    }

    function expandReading(hiraRaw) {
      const cleanP = (s) => String(s||'').replace(/[\\s\\u3000。、.,！？!?「」『』・：:；;"'’‘\\-〜～]/g, '').toLowerCase().replace(/[\\u30a1-\\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
      const raw = String(hiraRaw||'').trim(); if (!raw) return [];
      let vars = [''];
      const parts = raw.split(/(\\[[^\\]]*\\]|[（(][^）)]*[）)])/).filter(Boolean);
      parts.forEach((part) => {
        if (/^\\[[^\\]]*\\]$/.test(part) || /^[（(][^）)]*[）)]$/.test(part)) {
          const opts = ['', ...part.slice(1,-1).split(/[／/・,、]/).map(cleanP).filter(Boolean)];
          const next = []; vars.forEach((v) => opts.forEach((o) => next.push(v + o))); vars = next;
        } else if (/^[\\u3040-\\u309f\\u30a0-\\u30ff]\\/[\\u3040-\\u309f\\u30a0-\\u30ff]/.test(part)) {
          const m = part.match(/^([\\u3040-\\u309f\\u30a0-\\u30ff])\\/([\\u3040-\\u309f\\u30a0-\\u30ff])(.*)$/);
          if (m) { const opts = [cleanP(m[1]+m[3]), cleanP(m[2]+m[3])]; const next = []; vars.forEach((v) => opts.forEach((o) => next.push(v + o))); vars = next; }
          else vars = vars.map((v) => v + cleanP(part));
        } else { const seg = cleanP(part); vars = vars.map((v) => v + seg); }
      });
      return [...new Set(vars.filter(Boolean))];
    }
    function checkReading(input, targetHira) {
      const u = String(input||'').replace(/[\\s\\u3000。、.,！？!?「」『』・：:；;"'’‘\\-〜～]/g, '').toLowerCase().replace(/[\\u30a1-\\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
      if (!u) return false;
      return expandReading(targetHira).includes(u);
    }

    function maskSentence(sentence, kanjiRaw, hiraRaw) {
      if (!sentence) return null;
      const kForms = String(kanjiRaw||'').split(/[／/・,、]/).map(cleanJP).filter(Boolean);
      const hForms = String(hiraRaw||'').split(/[／/・,、]/).map(cleanJP).filter(Boolean);
      const exact = [], stems = [];
      kForms.forEach((f) => {
        exact.push(f);
        if (f.endsWith('する') && f.length > 2) exact.push(f.slice(0, -2));
        if (/[なにのと]$/.test(f) && f.length > 2) exact.push(f.slice(0, -1));
        if (/[うくぐすつぬぶむるい]$/.test(f) && f.length >= 2) { const st = f.slice(0, -1); if (KANJI_RE.test(st) || st.length >= 2) stems.push(st); }
      });
      hForms.forEach((f) => { if (f.length >= 2) exact.push(f); if (f.endsWith('する') && f.length > 3) exact.push(f.slice(0, -2)); });
      for (const c of [...new Set(exact)].sort((a,b) => b.length - a.length)) {
        if (!KANJI_RE.test(c) && c.length < 2) continue;
        const idx = sentence.indexOf(c); if (idx !== -1) return { before: sentence.slice(0, idx), blankText: c, after: sentence.slice(idx + c.length) };
      }
      for (const st of [...new Set(stems)].sort((a,b) => b.length - a.length)) {
        const idx = sentence.indexOf(st);
        if (idx !== -1) {
          const tail = (sentence.slice(idx + st.length).match(HIRA_TAIL_RE) || [''])[0];
          const bt = sentence.slice(idx, idx + st.length + tail.length);
          return { before: sentence.slice(0, idx), blankText: bt, after: sentence.slice(idx + bt.length) };
        }
      }
      return null;
    }

    function bigramSim(a, b) {
      const A = normJP(a), B = normJP(b); if (!A || !B) return 0; if (A === B) return 100;
      if (A.length < 2 || B.length < 2) return B.includes(A) ? 100 : 0;
      const m = new Map(); for (let i = 0; i < A.length - 1; i++) { const g = A.slice(i, i+2); m.set(g, (m.get(g)||0)+1); }
      let ov = 0; for (let i = 0; i < B.length - 1; i++) { const g = B.slice(i, i+2); if (m.get(g)) { ov++; m.set(g, m.get(g)-1); } }
      return Math.min(100, Math.round((2 * ov * 100) / (A.length - 1 + B.length - 1)));
    }

    const SRS_KEY = 'jlpt-n2-srs-v1';
    const ERR_KEY = 'jlpt-n2-errorbook-v1';
    const ERR_REQ = 3;
    const ERR_CD = 4 * 3600000;
    const DAILY_KEY = 'jlpt-n2-daily-v1';
    const DAY_MS = 86400000;
    const todayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
    const ydayKey = () => todayKey(new Date(Date.now() - DAY_MS));

    let progress = { hardIds: [], masteredIds: [] };
    try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) progress = JSON.parse(raw); } catch (e) {}
    const hardSet = new Set(progress.hardIds || []);
    const masteredSet = new Set(progress.masteredIds || []);
    const saveProgress = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ hardIds: [...hardSet], masteredIds: [...masteredSet] })); } catch (e) {} };
    let srsMap = {};
    try { const raw = localStorage.getItem(SRS_KEY); if (raw) srsMap = JSON.parse(raw) || {}; } catch (e) {}
    const saveSrs = () => { try { localStorage.setItem(SRS_KEY, JSON.stringify(srsMap)); } catch (e) {} };
    let errorBook = { entries: {}, graduatedCount: 0 };
    try {
      const raw = localStorage.getItem(ERR_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && p.entries && typeof p.entries === 'object') errorBook = { entries: p.entries, graduatedCount: Number(p.graduatedCount) || 0 };
      }
    } catch (e) {}
    const saveErr = () => { try { localStorage.setItem(ERR_KEY, JSON.stringify(errorBook)); } catch (e) {} };
    const errCdLeft = (e, now) => {
      if (!e || e.consecutiveCorrect === 0 || !e.lastCountedCorrectAt) return 0;
      return Math.max(0, e.lastCountedCorrectAt + ERR_CD - (now || Date.now()));
    };
    const fmtCd = (ms) => {
      if (ms <= 0) return 'Sẵn sàng';
      const tm = Math.ceil(ms / 60000), h = Math.floor(tm / 60), m = tm % 60;
      return h > 0 ? (m > 0 ? h + 'g ' + m + 'p' : h + 'g') : m + 'p';
    };
    const applyQuizSrs = (prev, ok) => {
      const now = Date.now();
      if (!ok) return nextSrs(prev, 'again');
      if (!prev || prev.due <= now) return nextSrs(prev, 'good');
      return prev;
    };
    const recordErr = (id, ok, src) => {
      if (!id) return null;
      const now = Date.now(), cur = errorBook.entries[id];
      if (!ok) {
        const srcs = cur && Array.isArray(cur.sources) ? cur.sources.slice() : [];
        if (src && !srcs.includes(src)) srcs.unshift(src);
        errorBook.entries[id] = { id, wrongCount: (cur ? (cur.wrongCount || 0) : 0) + 1, consecutiveCorrect: 0, lastWrongAt: now, lastCountedCorrectAt: null, sources: srcs.slice(0, 4) };
        saveErr();
        return cur ? 'reset' : 'added';
      }
      if (!cur) return null;
      if (cur.consecutiveCorrect > 0 && cur.lastCountedCorrectAt && (now - cur.lastCountedCorrectAt) < ERR_CD) return 'cooldown';
      const ns = cur.consecutiveCorrect + 1;
      if (ns >= ERR_REQ) {
        delete errorBook.entries[id];
        errorBook.graduatedCount = (errorBook.graduatedCount || 0) + 1;
        saveErr();
        return 'graduated';
      }
      errorBook.entries[id] = { ...cur, consecutiveCorrect: ns, lastCountedCorrectAt: now };
      saveErr();
      return 'progressed';
    };
    const showNotice = (msg) => {
      if (!msg) return;
      state.notice = msg;
      if (state.noticeTimer) clearTimeout(state.noticeTimer);
      state.noticeTimer = setTimeout(() => { state.notice = ''; state.noticeTimer = null; const el = document.getElementById('noticeBar'); if (el) el.innerHTML = ''; }, 3200);
    };
    const logResult = (id, ok, src) => {
      if (!id) return;
      srsMap[id] = applyQuizSrs(srsMap[id], ok); saveSrs();
      const ev = recordErr(id, ok, src);
      if (ev === 'graduated') { const w = VOCAB.find((x) => x.id === id); showNotice('Đã xóa tự động "' + (w ? w.kanji : id) + '" khỏi Sổ lỗi (đủ 3/3 lần đúng cách nhau ≥ 4 giờ).'); }
      else if (ev === 'progressed') { const e = errorBook.entries[id]; showNotice('Sổ lỗi tiến bộ: ' + (e ? e.consecutiveCorrect : 0) + '/' + ERR_REQ + ' lần đúng hợp lệ.'); }
      else if (ev === 'cooldown') showNotice('Đúng rồi! Cần chờ đủ 4 giờ kể từ lần đúng trước để được tính thêm.');
      else if (ev === 'reset') showNotice('Sai rồi — chuỗi đúng của từ này trong Sổ lỗi đặt lại 0/3.');
    };
    let daily = { date: todayKey(), reviewed: 0, streak: 0, goal: 20 };
    try {
      const raw = localStorage.getItem(DAILY_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        const keep = p.date === ydayKey() && p.reviewed > 0;
        daily = p.date === todayKey() ? { date: p.date, reviewed: p.reviewed||0, streak: p.streak||0, goal: p.goal||20 } : { date: todayKey(), reviewed: 0, streak: keep ? (p.streak||0) : 0, goal: p.goal||20 };
      }
    } catch (e) {}
    const saveDaily = () => { try { localStorage.setItem(DAILY_KEY, JSON.stringify(daily)); } catch (e) {} };
    const bumpDaily = (n) => {
      const t = todayKey(), y = ydayKey(), same = daily.date === t, prev = same ? daily.reviewed : 0;
      let st = daily.streak || 0;
      if (prev === 0) st = (daily.date === y && st > 0) ? st + 1 : 1;
      daily = { ...daily, date: t, reviewed: prev + (n||1), streak: st }; saveDaily();
    };
    const isDue = (id) => { const e = srsMap[id]; return !!(e && e.due <= Date.now()); };
    const nextSrs = (prev, rating) => {
      const now = Date.now(), ease = prev ? prev.ease : 2.5, reps = prev ? prev.reps : 0, iv = prev ? prev.interval : 0;
      if (rating === 'again') return { interval: 0, ease: Math.max(1.3, +(ease-0.2).toFixed(2)), reps: 0, due: now + 600000 };
      if (rating === 'hard') { const ni = reps === 0 ? 1 : Math.max(1, Math.round(iv*1.2)); return { interval: ni, ease: Math.max(1.3, +(ease-0.12).toFixed(2)), reps: reps+1, due: now + ni*DAY_MS }; }
      if (rating === 'easy') { const ni = reps === 0 ? 4 : Math.max(4, Math.round(Math.max(1,iv)*ease*1.3)); return { interval: ni, ease: Math.min(3, +(ease+0.15).toFixed(2)), reps: reps+1, due: now + ni*DAY_MS }; }
      const ni = reps === 0 ? 1 : (reps === 1 ? 3 : Math.max(4, Math.round(iv*ease)));
      return { interval: ni, ease: +ease.toFixed(2), reps: reps+1, due: now + ni*DAY_MS };
    };
    let speedBest = 0; try { speedBest = Number(localStorage.getItem(SPEED_BEST_KEY)) || 0; } catch (e) {}
    const saveSpeedBest = (v) => { speedBest = v; try { localStorage.setItem(SPEED_BEST_KEY, String(v)); } catch (e) {} };

    let state = {
      mode: 'home', lastStudyMode: 'flashcard', quizTab: 'mcq', lsTab: 'sentence-mcq', lsTarget: 'vi', sentenceTab: 'build',
      chapter: 'all', lesson: 'all', multiLesson: false, lessons: [], status: 'all', query: '', errOpen: false, notice: '', noticeTimer: null,
      fcIdx: 0, fcFlip: false, fcHint: false,
      quizDir: 'jp-vi', quizReadingStyle: 'mcq', quizTyped: '', quizTypedState: 'idle', quizHintLevel: 0, quizSize: 20, quizQs: [], quizIdx: 0, quizPicked: null, quizScore: 0, quizStreak: 0, quizWrong: [],
      mockPhase: 'setup', mockSize: 20, mockTimer: true, mockQs: [], mockAns: {}, mockIdx: 0, mockTotalSec: 0, mockLeft: 0, mockTimerId: null,
      srPhase: 'ready', srTime: 60, srScore: 0, srAnswered: 0, srStreak: 0, srBestStreak: 0, srCard: null, srHira: false, srTimerId: null,
      lsMcqQs: [], lsMcqIdx: 0, lsMcqPicked: null, lsMcqScore: 0,
      dictDeck: [], dictIdx: 0, dictVal: '', dictState: 'idle',
      spkDeck: [], spkIdx: 0, spkTranscript: '', spkMsg: '', spkListening: false, spkRec: null, spkRate: 1,
      matchLeft: [], matchRight: [], matchSelL: null, matchSelR: null, matchDone: new Set(), matchMoves: 0,
      sbDiff: 'medium', sbDeck: [], sbIdx: 0, sbBank: [], sbSel: [], sbState: 'idle', sbIncludeExtra: true, sbColorParticles: false, sbShowTarget: false, sbShowVi: true,
      clQs: [], clIdx: 0, clPicked: null, clScore: 0, clStreak: 0, clWrong: [], clSize: 20, clExtra: true, clHira: false, clShowVi: true, clStyle: 'mcq', clTyped: '', clTypedState: 'idle',
      memCount: 6, memMode: 'jp-vi', memCards: [], memFlip: [], memDone: new Set(), memMoves: 0, memLock: false,
      listVisible: LIST_PAGE_SIZE, readingAll: false, readingId: null, readingIdx: 0,
      ttsToken: 0, currentAudio: null
    };

    function stopAudio() {
      state.ttsToken++;
      if (state.currentAudio) { try { state.currentAudio.pause(); state.currentAudio.src = ''; } catch (e) {} state.currentAudio = null; }
      if ('speechSynthesis' in window) { try { speechSynthesis.cancel(); } catch (e) {} }
    }
    function stopSrTimer() { if (state.srTimerId) { clearInterval(state.srTimerId); state.srTimerId = null; } }
    function stopMockTimer() { if (state.mockTimerId) { clearInterval(state.mockTimerId); state.mockTimerId = null; } }
    function stopMic() { try { state.spkRec && state.spkRec.stop(); } catch (e) {} state.spkListening = false; }

    function tryUrl(url, token, rate) {
      return new Promise((res) => {
        if (token !== state.ttsToken) return res(false);
        const a = new Audio(); a.referrerPolicy = 'no-referrer'; a.setAttribute('referrerpolicy', 'no-referrer'); a.playbackRate = rate || 1; a.src = url; state.currentAudio = a;
        let done = false; const fin = (ok) => { if (done) return; done = true; clearTimeout(t); if (state.currentAudio === a) state.currentAudio = null; res(ok); };
        const t = setTimeout(() => fin(false), 4500); a.onended = () => fin(true); a.onerror = () => fin(false);
        const p = a.play(); if (p && p.catch) p.catch(() => fin(false));
      });
    }
    function cleanTtsAnnotations(raw) {
      let s = String(raw == null ? '' : raw).trim();
      if (!s) return '';
      s = s.replace(/[（(]\\s*[〜～~]\\s*ない\\s*[）)]/g, '');
      s = s.replace(/[（(](?:替|足下|か|あしもと)[）)]/g, '');
      s = s.replace(/^[（(]([^）)]+)[）)]/, '$1');
      s = s.replace(/\\[な\\/に\\]/g, 'に');
      s = s.replace(/い\\/ゆき/g, 'いき');
      s = s.replace(/\\[([^\\]]+)\\]/g, '$1');
      s = s.replace(/^[〜～~]+|[〜～~]+$/g, '');
      return s.trim();
    }
    const WORD_TTS_OVERRIDES = {
      '市場': 'いちば', '大家': 'おおや', '一日': 'いちにち', '今日': 'こんにち', '角': 'かど',
      '後日': 'ごじつ', '一時': 'いちじ', '生物': 'せいぶつ', '工夫': 'くふう', '大半': 'たいはん',
      '大した': 'たいした', '大いに': 'おおいに', '人手': 'ひとで', '人柄': 'ひとがら', '街': 'まち',
      '手前': 'てまえ', '日差し': 'ひざし', '上回る': 'うわまわる', '下回る': 'したまわる',
      '納める': 'おさめる', '治める': 'おさめる', '替える': 'かえる', '切る': 'きる', '切れる': 'きれる',
      '限る': 'かぎる', '携わる': 'たずさわる', '備える': 'そなえる', '間': 'ま', '問': 'ま',
      '生': 'なま', '便': 'びん', '公': 'おおやけ', '器': 'うつわ', '品': 'ひん', '仲': 'なか',
      '奥': 'おく', '元': 'もと', '縁': 'えん', '行方': 'ゆくえ', '気味': 'ぎみ', '方': 'かた', '辛い': 'からい'
    };
    const WORD_HIRA_MAP = Object.assign({}, WORD_TTS_OVERRIDES);
    VOCAB.forEach((w) => {
      const k = cleanTtsAnnotations(w.kanji || '');
      const h = cleanTtsAnnotations(w.hira || '');
      if (k && h) WORD_HIRA_MAP[k] = h;
    });
    const TTS_PHRASE_FIXES = [
      [/後日決めましょう/g, 'ごじつ、きめましょう'],
      [/後日(?=[\\u4E00-\\u9FFF])/g, 'ごじつ、'],
      [/毎朝(?=欠か)/g, '毎朝、'],
      [/毎日(?=続|献立|勉強|残業|一生懸命)/g, '毎日、'],
      [/毎年(?=寄付|業績)/g, '毎年、'],
      [/毎晩(?=寝|居酒屋)/g, '毎晩、'],
      [/毎週(?=月曜)/g, '毎週、'],
      [/一度(?=検査|目が)/g, '一度、'],
      [/直接(?=買)/g, '直接、'],
      [/突然(?=声|雨)/g, '突然、'],
      [/翌朝(?=[は、。])/g, 'よくあさ'],
      [/前日に/g, 'ぜんじつに'],
      [/休日出勤/g, 'きゅうじつしゅっきん'],
      [/明日退職/g, 'あした、たいしょく'],
      [/昨日試験/g, 'きのう、しけん'],
      [/外国の市場/g, '外国のいちば'],
      [/次の角で/g, '次のかどで'],
      [/今日の世界/g, 'こんにちの世界'],
      [/一日中/g, 'いちにちじゅう'],
      [/一日(?=の大半|に何度も|の学習|過ごして)/g, 'いちにち'],
      [/少し[間問]がある/g, '少しまがある'],
      [/生で食べ/g, 'なまで食べ'],
      [/午後の便/g, '午後のびん'],
      [/公の場/g, 'おおやけの場'],
      [/美しい器で/g, '美しいうつわで'],
      [/で一時、/g, 'でいちじ、'],
      [/逃げた車の行方/g, '逃げた車のゆくえ'],
      [/空間を広く見せる工夫/g, '空間を広く見せるくふう'],
      [/工夫すれば/g, 'くふうすれば']
    ];
    function prepareTtsText(raw) {
      let s = cleanTtsAnnotations(raw);
      if (!s) return '';
      if (Object.prototype.hasOwnProperty.call(WORD_HIRA_MAP, s)) return WORD_HIRA_MAP[s];
      for (const [pat, rep] of TTS_PHRASE_FIXES) s = s.replace(pat, rep);
      return s.replace(/、{2,}/g, '、').trim();
    }
    async function speak(text, rate) {
      const q = prepareTtsText(text); if (!q) return; stopAudio(); const tok = state.ttsToken, enc = encodeURIComponent(q);
      if (await tryUrl('https://translate.google.com/translate_tts?ie=UTF-8&tl=ja&client=tw-ob&q=' + enc, tok, rate)) return;
      if (tok !== state.ttsToken) return;
      if (await tryUrl('https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=ja&client=gtx&q=' + enc, tok, rate)) return;
      if (tok !== state.ttsToken || !('speechSynthesis' in window)) return;
      await new Promise((res) => { const u = new SpeechSynthesisUtterance(q); u.lang = 'ja-JP'; u.rate = rate || 1; const v = speechSynthesis.getVoices().find((x) => x.lang.toLowerCase().startsWith('ja')); if (v) u.voice = v; u.onend = () => res(); u.onerror = () => res(); speechSynthesis.speak(u); });
    }
    const speakById = (id, rate) => { const w = VOCAB.find((x) => x.id === id); if (w) speak(w.kanji, rate); };

    function filtered() {
      const q = state.query.trim().toLowerCase();
      return VOCAB.filter((w) => {
        if (state.multiLesson) {
          if (state.lessons.length > 0) { if (!state.lessons.includes(w.lesson)) return false; }
          else if (state.chapter !== 'all' && chOf(w) !== state.chapter) return false;
        } else {
          if (state.chapter !== 'all' && chOf(w) !== state.chapter) return false;
          if (state.lesson !== 'all' && w.lesson !== state.lesson) return false;
        }
        if (state.status === 'due' && !isDue(w.id)) return false;
        if (state.status === 'error' && !errorBook.entries[w.id]) return false;
        if (state.status === 'hard' && !hardSet.has(w.id)) return false;
        if (state.status === 'mastered' && !masteredSet.has(w.id)) return false;
        if (state.status === 'unmastered' && masteredSet.has(w.id)) return false;
        if (q) {
          const exTxt = (w.extraExamples||[]).map((e) => (e.jp||'')+' '+(e.vi||'')).join(' ');
          if (!((w.kanji||'')+' '+(w.hira||'')+' '+(w.hanViet||'')+' '+(w.meaning||'')+' '+(w.exampleJp||'')+' '+(w.exampleVi||'')+' '+exTxt).toLowerCase().includes(q)) return false;
        }
        return true;
      });
    }

    function allSentences(list) {
      const out = [];
      list.forEach((w) => {
        if (w.exampleJp && w.exampleVi) out.push({ uid: w.id+'-m', t: w, jp: w.exampleJp, vi: w.exampleVi, masked: maskSentence(w.exampleJp, w.kanji, w.hira) });
        if (w.extraExamples) w.extraExamples.forEach((ex, i) => { if (ex.jp && ex.vi) out.push({ uid: w.id+'-e'+i, t: w, jp: ex.jp, vi: ex.vi, masked: maskSentence(ex.jp, w.kanji, w.hira) }); });
      });
      return out;
    }

    function getChaptersAndLessons() {
      const chMap = new Map(), lMap = new Map();
      VOCAB.forEach((w) => {
        const c = chOf(w);
        if (chMap.has(c)) chMap.get(c).count++; else chMap.set(c, { id: c, title: w.chapterTitle || w.lessonTitle || ('Chương '+c), count: 1 });
        if (lMap.has(w.lesson)) lMap.get(w.lesson).count++; else lMap.set(w.lesson, { id: w.lesson, chapter: c, lessonNum: lnumOf(w), title: w.lessonTitle || ('Bài '+lnumOf(w)), count: 1 });
      });
      return { chapters: [...chMap.values()].sort((a,b) => a.id-b.id), lessons: [...lMap.values()].sort((a,b) => a.chapter!==b.chapter ? a.chapter-b.chapter : a.lessonNum-b.lessonNum) };
    }

    function renderChrome() {
      const brandBtnEl = document.getElementById('brandBtn');
      if (brandBtnEl) brandBtnEl.innerHTML = '<span class="kaze-brand-mark w-7 h-7 rounded-lg text-white font-jp font-bold text-sm flex items-center justify-center shrink-0">風</span><span class="'+(state.mode==='home'?'inline':'hidden sm:inline')+'">Kaze Academy N2</span>' + (state.mode === 'home' ? '' : '<span class="sm:hidden">Kaze N2</span><span class="text-xs text-teal-600 ml-0.5" aria-hidden="true">⌂</span>');
      const hsEl = document.getElementById('headerStat');
      if (hsEl) {
        hsEl.className = (state.mode === 'home' ? 'hidden sm:inline' : 'inline') + ' text-[11px] sm:text-xs text-slate-500 tabular-nums whitespace-nowrap';
        hsEl.textContent = state.mode === 'home' ? (masteredSet.size + '/' + VOCAB.length + ' đã thuộc') : (masteredSet.size + '/' + VOCAB.length);
      }
      const { chapters, lessons } = getChaptersAndLessons();
      document.getElementById('chapterSelect').innerHTML = '<option value="all">Tất cả chương ('+VOCAB.length+' từ)</option>' + chapters.map((c) => '<option value="'+c.id+'"'+(state.chapter===c.id?' selected':'')+'>'+esc(c.id===13?c.title:'Chương '+c.id+': '+c.title)+' ('+c.count+')</option>').join('');
      const sl = state.chapter === 'all' ? lessons : lessons.filter((l) => l.chapter === state.chapter);
      const slot = document.getElementById('lessonSlot');
      const mp = document.getElementById('multiLessonPanel');
      if (slot) {
        if (state.multiLesson) {
          slot.innerHTML = '<div class="h-10 px-3 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-between gap-2 text-xs"><span class="font-medium text-teal-800 truncate">'+(state.lessons.length?'Đang trộn '+state.lessons.length+' bài':'Chưa chọn bài (lấy tất cả)')+'</span><button onclick="toggleMultiLesson()" class="text-teal-700 font-semibold whitespace-nowrap">Tắt trộn</button></div>';
        } else {
          slot.innerHTML = '<div class="flex gap-1.5"><select id="lessonSelect" class="flex-1 min-w-0 h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-teal-500"><option value="all">'+(state.chapter==='all'?'Tất cả bài học':'Tất cả bài trong Chương '+state.chapter)+'</option>' + sl.map((l) => '<option value="'+l.id+'"'+(state.lesson===l.id?' selected':'')+'>'+esc((state.chapter==='all'?'C'+l.chapter+' · ':'')+(l.lessonNum===6?l.title:'Bài '+l.lessonNum+': '+l.title))+' ('+l.count+')</option>').join('') + '</select><button onclick="toggleMultiLesson()" class="h-10 px-2.5 rounded-xl bg-slate-100 text-slate-700 text-[11px] font-semibold whitespace-nowrap shrink-0">Trộn nhiều bài</button></div>';
          const lsEl = document.getElementById('lessonSelect');
          if (lsEl) lsEl.onchange = (e) => { state.lesson = e.target.value === 'all' ? 'all' : Number(e.target.value); state.listVisible = LIST_PAGE_SIZE; resetModeData(); render(); };
        }
      }
      if (mp) {
        if (state.multiLesson) {
          mp.classList.remove('hidden');
          const pickedObjs = state.lessons.map((id) => lessons.find((l) => l.id === id)).filter(Boolean);
          const chips = pickedObjs.length ? '<div class="flex flex-wrap gap-1 pb-1.5 border-b border-teal-100">' + pickedObjs.map((l) => '<button onclick="toggleMixLesson('+l.id+')" class="px-2 h-6 rounded-md bg-teal-600 text-white text-[11px] font-medium">'+(l.chapter===13?'BS':'C'+l.chapter)+(l.lessonNum===6?'':'·B'+l.lessonNum)+' ×</button>').join('') + '</div>' : '';
          mp.innerHTML = '<div class="rounded-xl border border-teal-200 bg-teal-50/40 p-2.5 space-y-2"><div class="flex flex-wrap items-center justify-between gap-2 text-[11px]"><span class="text-slate-600 font-medium">Chọn nhiều bài (có thể xuyên chương)</span><div class="flex gap-1.5"><button onclick="selectChapterLessons()" class="px-2 h-7 rounded-md bg-white border border-slate-200 text-slate-700 font-medium">'+(state.chapter==='all'?'Chọn tất cả':'Chọn C'+state.chapter)+'</button>'+(state.lessons.length?'<button onclick="clearMixLessons()" class="px-2 h-7 rounded-md bg-white border border-rose-200 text-rose-600 font-medium">Bỏ chọn ('+state.lessons.length+')</button>':'')+'</div></div>'+chips+'<div class="max-h-44 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5">' + sl.map((l) => { const on = state.lessons.includes(l.id); return '<button onclick="toggleMixLesson('+l.id+')" class="min-h-[36px] px-2.5 py-1 rounded-lg border text-left text-xs flex items-center justify-between gap-2 '+(on?'bg-teal-600 border-teal-600 text-white font-semibold':'bg-white border-slate-200 text-slate-700')+'"><span class="truncate">'+esc((state.chapter==='all'?'C'+l.chapter+' · ':'')+(l.lessonNum===6?l.title:'Bài '+l.lessonNum+': '+l.title))+'</span><span class="text-[10px] shrink-0">('+l.count+')'+(on?' ✓':'')+'</span></button>'; }).join('') + '</div></div>';
        } else {
          mp.classList.add('hidden');
          mp.innerHTML = '';
        }
      }
      document.getElementById('statusBar').innerHTML = [['all','Tất cả'],['due','Cần ôn'],['error','Sổ lỗi'],['unmastered','Chưa thuộc'],['hard','Từ khó ★'],['mastered','Đã thuộc ✓']].map(([id,l]) => '<button onclick="setStatus(\\''+id+'\\')" class="px-3 h-9 rounded-lg text-xs font-medium whitespace-nowrap '+(state.status===id?(id==='error'?'bg-rose-600 text-white':'bg-slate-900 text-white'):(id==='error'?'bg-rose-50 text-rose-700 border border-rose-200':'bg-slate-100 text-slate-700'))+'">'+l+'</button>').join('');
      const dueCnt = VOCAB.filter((w) => isDue(w.id)).length;
      const errCnt = Object.keys(errorBook.entries).length;
      const pct = Math.min(100, Math.round(((daily.reviewed||0)/(daily.goal||20))*100));
      document.getElementById('dailyBar').innerHTML = state.mode === 'home' ? '' : '<div class="bg-white border border-slate-200 rounded-2xl px-3.5 py-2 flex items-center justify-between gap-2 text-xs"><div class="flex items-center gap-3 flex-1 min-w-0"><span class="font-semibold text-amber-600 whitespace-nowrap">🔥 '+(daily.streak||0)+' ngày</span><div class="flex-1 max-w-[160px] h-1.5 bg-slate-100 rounded-full overflow-hidden"><div class="h-full '+(pct>=100?'bg-emerald-500':'bg-teal-500')+'" style="width:'+pct+'%"></div></div><span class="text-slate-600 tabular-nums whitespace-nowrap">'+(daily.reviewed||0)+'/'+(daily.goal||20)+'</span></div><div class="flex items-center gap-1.5 shrink-0"><button onclick="openErrModal()" class="px-2.5 h-7 rounded-lg text-[11px] font-semibold whitespace-nowrap '+(errCnt>0?'bg-rose-50 text-rose-700 border border-rose-200':'bg-slate-50 text-slate-500 border border-slate-200')+'">Sổ lỗi: '+errCnt+'</button>'+(dueCnt>0?'<button onclick="setStatus(\\'due\\');setMode(\\'flashcard\\')" class="px-2.5 h-7 rounded-lg bg-sky-50 text-sky-700 text-[11px] font-semibold whitespace-nowrap">Cần ôn: '+dueCnt+'</button>':'')+'</div></div>';
      const nb = document.getElementById('noticeBar');
      if (nb) nb.innerHTML = state.notice ? '<div class="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-3.5 py-2 text-xs font-medium">'+esc(state.notice)+'</div>' : '';
      renderErrModal();
      document.getElementById('bottomNav').innerHTML = [['flashcard','Flashcard'],['quiz','Quiz'],['match','Nối từ'],['sentence','Ghép câu'],['memory','Lật hình'],['list','Danh sách']].map(([id,l]) => '<button onclick="setMode(\\''+id+'\\')" class="flex flex-col items-center justify-center text-[10.5px] sm:text-[11px] font-medium '+(state.mode===id?'text-teal-700 font-semibold':'text-slate-500')+'"><span class="px-2.5 py-1 rounded-xl '+(state.mode===id?'bg-teal-50':'')+'">'+l+'</span></button>').join('');
    }

    function pickDistractors(target, dist, byMeaning) {
      const n = dist.length, picked = [], seen = new Set([target.id]); let tries = 0;
      while (picked.length < 3 && tries < Math.min(n*3, 60) && n > 1) {
        tries++; const c = dist[Math.floor(Math.random()*n)]; if (!c || seen.has(c.id)) continue; seen.add(c.id);
        if (c.kanji !== target.kanji && c.hira !== target.hira && (!byMeaning || c.meaning !== target.meaning) && !picked.some((p) => p.kanji===c.kanji || p.hira===c.hira || (byMeaning && p.meaning===c.meaning))) picked.push(c);
      }
      for (let i = 0; i < n && picked.length < 3; i++) { const c = dist[i]; if (c && c.id!==target.id && !picked.some((p)=>p.id===c.id)) picked.push(c); }
      return shuffle([target, ...picked]);
    }

    function initQuiz(src, isWrong) {
      const isK = state.quizDir === 'kanji-hira' || state.quizDir === 'hira-kanji';
      const rawPool = src || filtered();
      const pool = isK ? rawPool.filter(isKanjiWord) : rawPool;
      const sh = shuffle(pool), limit = isWrong ? 0 : state.quizSize;
      const ord = limit > 0 && sh.length > limit ? sh.slice(0, limit) : sh;
      const distBase = isK ? VOCAB.filter(isKanjiWord) : VOCAB;
      const dist = pool.length >= 4 ? pool : distBase;
      state.quizQs = ord.map((t) => ({ t, opts: pickDistractors(t, dist, !isK) }));
      state.quizIdx = 0; state.quizPicked = null; state.quizTyped = ''; state.quizTypedState = 'idle'; state.quizHintLevel = 0; state.quizScore = 0; state.quizStreak = 0; state.quizWrong = [];
      if (state.mode==='quiz' && state.quizTab==='mcq' && state.quizDir==='listen-vi' && state.quizQs[0]) setTimeout(() => speak(state.quizQs[0].t.kanji), 180);
    }

    const viRe = (p) => new RegExp('(?<![\\p{L}\\p{N}])' + p + '(?![\\p{L}\\p{N}])', 'iu');
    const hasFutVi = (s) => viRe('(?:sẽ|sắp|ngày mai|tuần sau|tháng sau|năm sau)').test(s);
    const hasPastVi = (s) => viRe('(?:đã|hôm qua|tối qua|tuần trước|tháng trước|năm ngoái|rồi)').test(s);
    const VI_RULES = [
      [viRe('không được phép'), 'được phép', 'Đổi khẳng định / phủ định'],
      [viRe('không cần phải'), 'cần phải', 'Đổi khẳng định / phủ định'],
      [viRe('không đồng ý'), 'đồng ý', 'Đổi khẳng định / phủ định'],
      [viRe('không chấp nhận'), 'chấp nhận', 'Đổi khẳng định / phủ định'],
      [viRe('không cho phép'), 'cho phép', 'Đổi khẳng định / phủ định'],
      [viRe('không thể'), 'có thể', 'Đổi khẳng định / phủ định', (s) => !viRe('không thể không').test(s)],
      [viRe('có thể'), 'không thể', 'Đổi khẳng định / phủ định', (s) => !viRe('không có thể|có thể là').test(s) && !s.trim().endsWith('?')],
      [viRe('không còn'), 'vẫn còn', 'Đổi khẳng định / phủ định'],
      [viRe('vẫn còn'), 'không còn', 'Đổi khẳng định / phủ định'],
      [viRe('chưa từng'), 'đã từng', 'Đổi khẳng định / phủ định'],
      [viRe('đã từng'), 'chưa từng', 'Đổi khẳng định / phủ định'],
      [viRe('không muốn'), 'muốn', 'Đổi khẳng định / phủ định', (s) => !viRe('(?:chứ|hay) không muốn').test(s)],
      [viRe('không nên'), 'nên', 'Đổi khẳng định / phủ định'],
      [viRe('không thích'), 'thích', 'Đổi khẳng định / phủ định'],
      [viRe('không hiểu'), 'đã hiểu', 'Đổi khẳng định / phủ định', (s) => !viRe('không hiểu (?:sao|tại sao|làm sao|vì sao)').test(s)],
      [viRe('không nhớ'), 'vẫn nhớ', 'Đổi khẳng định / phủ định', (s) => !viRe('không nhớ rõ|không nhớ là').test(s)],
      [viRe('không biết'), 'đã biết', 'Đổi khẳng định / phủ định', (s) => !viRe('không biết (?:bao nhiêu|mấy|tại sao|làm sao|vì sao|cách nào|là gì|chừng nào|liệu)').test(s)],
      [viRe('sẽ không'), 'sẽ', 'Đổi khẳng định / phủ định', (s) => !viRe('sẽ không (?:nói gì|làm gì|biết gì|bao giờ)').test(s)],
      [viRe('đã không'), 'đã', 'Đổi khẳng định / phủ định', (s) => !viRe('đã không (?:nói gì|làm gì|biết gì|thấy gì|nghe gì|ăn gì|đi đâu|hiểu gì|có gì)').test(s)],
      [viRe('trước khi'), 'sau khi', 'Đổi trình tự thời gian'],
      [viRe('sau khi'), 'trước khi', 'Đổi trình tự thời gian'],
      [viRe('buổi sáng'), 'buổi tối', 'Đổi mốc thời gian'],
      [viRe('buổi tối'), 'buổi sáng', 'Đổi mốc thời gian'],
      [viRe('tuần này'), 'tuần sau', 'Đổi mốc thời gian', (s) => !hasPastVi(s)],
      [viRe('tuần trước'), 'tuần này', 'Đổi mốc thời gian', (s) => !hasFutVi(s)],
      [viRe('tháng trước'), 'tháng này', 'Đổi mốc thời gian', (s) => !hasFutVi(s)],
      [viRe('năm ngoái'), 'năm nay', 'Đổi mốc thời gian', (s) => !hasFutVi(s)],
      [viRe('sáng nay'), 'tối qua', 'Đổi mốc thời gian', (s) => !hasFutVi(s)],
      [viRe('mỗi ngày'), 'mỗi tuần', 'Đổi tần suất'],
      [viRe('mỗi tuần'), 'mỗi tháng', 'Đổi tần suất'],
      [viRe('mỗi tháng'), 'mỗi năm', 'Đổi tần suất'],
      [viRe('thường xuyên'), 'hiếm khi', 'Đổi tần suất'],
      [viRe('luôn luôn'), 'hiếm khi', 'Đổi tần suất'],
      [viRe('tăng giá'), 'giảm giá', 'Đổi chiều hướng'],
      [viRe('giảm giá'), 'tăng giá', 'Đổi chiều hướng'],
      [viRe('tăng cân'), 'giảm cân', 'Đổi chiều hướng'],
      [viRe('giảm cân'), 'tăng cân', 'Đổi chiều hướng'],
      [viRe('mở cửa'), 'đóng cửa', 'Đổi hành động', (s) => !viRe('mở cửa sổ').test(s)],
      [viRe('đóng cửa'), 'mở cửa', 'Đổi hành động'],
      [viRe('bật đèn'), 'tắt đèn', 'Đổi hành động'],
      [viRe('tắt đèn'), 'bật đèn', 'Đổi hành động'],
      [viRe('bên trong'), 'bên ngoài', 'Đổi vị trí'],
      [viRe('bên ngoài'), 'bên trong', 'Đổi vị trí'],
      [viRe('bên trái'), 'bên phải', 'Đổi vị trí'],
      [viRe('bên phải'), 'bên trái', 'Đổi vị trí'],
      [viRe('phía trước'), 'phía sau', 'Đổi vị trí'],
      [viRe('phía sau'), 'phía trước', 'Đổi vị trí'],
      [viRe('đồng ý với'), 'phản đối', 'Đổi sắc thái nghĩa', (s) => !viRe('(?:không|chưa) đồng ý').test(s)],
      [viRe('đồng ý'), 'phản đối', 'Đổi sắc thái nghĩa', (s) => !viRe('(?:không|chưa) đồng ý').test(s)],
      [viRe('phản đối'), 'đồng ý', 'Đổi sắc thái nghĩa', (s) => !viRe('(?:không|chưa) phản đối').test(s)],
      [viRe('thành công'), 'thất bại', 'Đổi sắc thái nghĩa', (s) => !viRe('(?:không|chưa) thành công').test(s)],
      [viRe('thất bại'), 'thành công', 'Đổi sắc thái nghĩa', (s) => !viRe('(?:không|chưa) thất bại').test(s)],
      [viRe('từ chối'), 'chấp nhận', 'Đổi hành động', (s) => !viRe('(?:không|chưa) từ chối').test(s)],
      [viRe('chấp nhận'), 'từ chối', 'Đổi hành động', (s) => !viRe('(?:không|chưa) chấp nhận').test(s)],
      [viRe('anh ấy'), 'cô ấy', 'Đổi chủ thể', (s) => !viRe('(?:cô ấy|bạn trai|chồng|ông|bố|anh trai|em trai|đàn ông)').test(s)],
      [viRe('cô ấy'), 'anh ấy', 'Đổi chủ thể', (s) => !viRe('(?:anh ấy|bạn gái|vợ|bà|mẹ|chị gái|em gái|phụ nữ)').test(s)],
      [viRe('bố tôi'), 'mẹ tôi', 'Đổi chủ thể', (s) => !viRe('(?:mẹ tôi|ông|chú|bác)').test(s)],
      [viRe('mẹ tôi'), 'bố tôi', 'Đổi chủ thể', (s) => !viRe('(?:bố tôi|bà|dì|cô)').test(s)]
    ];
    const JP_RULES = [
      [/ていませんでした([。！？!?]?)$/, 'ていました$1', 'Đổi khẳng định / phủ định'],
      [/ていました([。！？!?]?)$/, 'ていませんでした$1', 'Đổi khẳng định / phủ định'],
      [/ていません([。！？!?]?)$/, 'ています$1', 'Đổi khẳng định / phủ định'],
      [/ています([。！？!?]?)$/, 'ていません$1', 'Đổi khẳng định / phủ định'],
      [/ていなかった([。！？!?]?)$/, 'ていた$1', 'Đổi khẳng định / phủ định'],
      [/ていない([。！？!?]?)$/, 'ている$1', 'Đổi khẳng định / phủ định'],
      [/ている([。！？!?]?)$/, 'ていない$1', 'Đổi khẳng định / phủ định'],
      [/ませんでした([。！？!?]?)$/, 'ました$1', 'Đổi khẳng định / phủ định'],
      [/ました([。！？!?]?)$/, 'ませんでした$1', 'Đổi khẳng định / phủ định'],
      [/できませんでした([。！？!?]?)$/, 'できました$1', 'Đổi khả năng'],
      [/できました([。！？!?]?)$/, 'できませんでした$1', 'Đổi khả năng'],
      [/できません([。！？!?]?)$/, 'できます$1', 'Đổi khả năng'],
      [/できます([。！？!?]?)$/, 'できません$1', 'Đổi khả năng'],
      [/できなかった([。！？!?]?)$/, 'できた$1', 'Đổi khả năng'],
      [/できない([。！？!?]?)$/, 'できる$1', 'Đổi khả năng'],
      [/ではありません([。！？!?]?)$/, 'です$1', 'Đổi khẳng định / phủ định'],
      [/じゃありません([。！？!?]?)$/, 'です$1', 'Đổi khẳng định / phủ định'],
      [/ではない([。！？!?]?)$/, 'だ$1', 'Đổi khẳng định / phủ định'],
      [/ませんでしたか([。！？!?]?)$/, 'ましたか$1', 'Đổi khẳng định / phủ định'],
      [/ません([。！？!?]?)$/, 'ます$1', 'Đổi khẳng định / phủ định'],
      [/ます([。！？!?]?)$/, 'ません$1', 'Đổi khẳng định / phủ định'],
      [/前に、/, '後に、', 'Đổi trình tự'],
      [/後に、/, '前に、', 'Đổi trình tự'],
      [/午前/, '午後', 'Đổi mốc thời gian', (s) => !s.includes('午後')],
      [/午後/, '午前', 'Đổi mốc thời gian', (s) => !s.includes('午前')],
      [/入口/, '出口', 'Đổi vị trí', (s) => !s.includes('出口')],
      [/出口/, '入口', 'Đổi vị trí', (s) => !s.includes('入口')],
      [/左側/, '右側', 'Đổi vị trí', (s) => !s.includes('右側')],
      [/右側/, '左側', 'Đổi vị trí', (s) => !s.includes('左側')],
      [/彼女/, '彼', 'Đổi chủ thể', (s) => !/彼(?!女)/.test(s)],
      [/彼(?!女|ら|氏)/, '彼女', 'Đổi chủ thể', (s) => !s.includes('彼女')]
    ];
    const applyCase = (orig, rep) => { if (!orig || !rep) return rep; const c = orig[0]; return (c === c.toUpperCase() && c !== c.toLowerCase()) ? rep[0].toUpperCase() + rep.slice(1) : rep; };
    const swapSafe = (s, rule) => { const [re, rep, , guard] = rule; const m = s.match(re); if (!m || m.index == null) return null; if (guard && !guard(s)) return null; const r = applyCase(m[0], rep.replace(/\\$1/g, m[1] || '')); const out = s.slice(0, m.index) + r + s.slice(m.index + m[0].length); return out === s ? null : out; };
    const VI_NUM_RE = /(?<![\\p{L}\\p{N}])(\\d{1,3}(?:[.,]\\d{3})+|\\d+)\\s+(yên|giờ|phút|giây|ngày|tuần|tháng|năm|lần|người|cái|chiếc|cuốn|quyển|chai|ly|tầng|%|km|m|kg)(?![\\p{L}\\p{N}])/iu;
    const JP_NUM_RE = /(\\d{1,3}(?:,\\d{3})+|\\d+)(万円|千円|円|時間|年間|週間|か月|ヶ月|カ月|分|秒|日|年|回|人|枚|本|冊|台|階|%|キロ|メートル)/;
    const mutateNum = (s, re) => { const m = s.match(re); if (!m || m.index == null) return null; const raw = m[1], n = Number(raw.replace(/[.,]/g, '')); if (!isFinite(n) || n <= 0) return null; const alt = n >= 10000 ? n + 5000 : n >= 1000 ? n + 500 : n >= 100 ? n + 100 : n >= 10 ? n + 5 : n + 1; const altStr = raw.includes('.') ? alt.toLocaleString('vi-VN') : raw.includes(',') ? alt.toLocaleString('en-US') : String(alt); return s.slice(0, m.index) + m[0].replace(raw, altStr) + s.slice(m.index + m[0].length); };
    const VI_STOP = new Set(['tôi','bạn','anh','cô','ấy','này','kia','đó','đây','là','và','của','có','không','được','cho','với','trong','ngoài','một','những','các','rất','quá','lắm','đã','đang','sẽ','vẫn','cũng','nhưng','nên','vì','nếu','thì','mà','để','vào','ra','lên','xuống','đến','từ','về','khi','lúc','đều','hãy','phải','bị','làm','việc','người','rồi','thôi']);
    const viTokens = (s) => new Set(String(s||'').toLowerCase().replace(/[^\\p{L}\\p{N}\\s]/gu, ' ').split(/\\s+/).filter((x)=>x.length>=2 && !VI_STOP.has(x)));
    const jpKanji = (s) => new Set([...String(s||'')].filter((c) => /[\\u4e00-\\u9faf]/.test(c)));
    const jpStyle = (s) => { const t = String(s||'').trim(); if (/[？?]$|ですか。?$|ますか。?$/.test(t)) return 'q'; if (/ました。?$|ませんでした。?$/.test(t)) return 'pp'; if (/ます。?$|ません。?$|です。?$/.test(t)) return 'p'; if (/た。?$|だ。?$/.test(t)) return 'np'; return 'n'; };
    const genViDistractors = (entry, pool) => {
      const out = [], seen = new Set([entry.vi.trim().toLowerCase()]), tags = new Set();
      const add = (text, trap) => { const k = String(text||'').trim().toLowerCase(); if (!k || k.length < 4 || seen.has(k) || out.length >= 3) return false; seen.add(k); out.push({ uid: 'd'+out.length, text: String(text).trim(), trap, isCorrect: false }); return true; };
      const nm = mutateNum(entry.vi, VI_NUM_RE);
      if (nm && add(nm, 'Đổi số liệu / thời gian')) tags.add('Đổi số liệu / thời gian');
      for (const rule of VI_RULES) { if (out.length >= 2) break; if (tags.has(rule[2])) continue; const v = swapSafe(entry.vi, rule); if (v && add(v, rule[2])) tags.add(rule[2]); }
      if (out.length < 3) {
        const baseTok = viTokens(entry.vi), isQ = /\\?$/.test(entry.vi.trim());
        const scored = pool.filter((p) => p.uid !== entry.uid && !seen.has(p.vi.trim().toLowerCase())).map((p) => {
          const pt = viTokens(p.vi); let ov = 0; pt.forEach((x) => { if (baseTok.has(x)) ov++; });
          const score = (p.t.lesson === entry.t.lesson ? 8 : (chOf(p.t) === chOf(entry.t) ? 4 : 0)) + (/\\?$/.test(p.vi.trim()) === isQ ? 2 : 0) + ov * 3 + Math.max(0, 4 - Math.floor(Math.abs(p.vi.length - entry.vi.length) / 10));
          return { p, score };
        }).sort((a,b) => b.score - a.score).slice(0, 12);
        for (const it of shuffle(scored)) { if (out.length >= 3) break; add(it.p.vi, 'Câu cùng chủ đề'); }
      }
      return shuffle([{ uid: 'correct', text: entry.vi, trap: '', isCorrect: true }, ...out]);
    };
    const genJpDistractors = (entry, pool) => {
      const out = [], seen = new Set([entry.jp.trim()]), tags = new Set();
      const add = (text, trap) => { const k = String(text||'').trim(); if (!k || seen.has(k) || out.length >= 3) return false; seen.add(k); out.push({ uid: 'j'+out.length, text: k, trap, isCorrect: false }); return true; };
      const nm = mutateNum(entry.jp, JP_NUM_RE);
      if (nm && add(nm, 'Đổi số liệu / thời gian')) tags.add('Đổi số liệu / thời gian');
      for (const rule of JP_RULES) { if (out.length >= 2) break; if (tags.has(rule[2])) continue; const v = swapSafe(entry.jp, rule); if (v && add(v, rule[2])) tags.add(rule[2]); }
      if (out.length < 3) {
        const ck = jpKanji(entry.jp), cs = jpStyle(entry.jp);
        const scored = pool.filter((p) => p.uid !== entry.uid && !seen.has(p.jp.trim())).map((p) => {
          const pk = jpKanji(p.jp); let ov = 0; pk.forEach((x) => { if (ck.has(x)) ov++; });
          const score = (p.t.lesson === entry.t.lesson ? 8 : (chOf(p.t) === chOf(entry.t) ? 4 : 0)) + (jpStyle(p.jp) === cs ? 2.5 : 0) + ov * 2.5 + Math.max(0, 4 - Math.floor(Math.abs(p.jp.length - entry.jp.length) / 5));
          return { p, score };
        }).sort((a,b) => b.score - a.score).slice(0, 12);
        for (const it of shuffle(scored)) { if (out.length >= 3) break; add(it.p.jp, 'Câu cùng chủ đề'); }
      }
      return shuffle([{ uid: 'correct', text: entry.jp, trap: '', isCorrect: true }, ...out]);
    };

    function initListenSpeak() {
      const sents = allSentences(filtered());
      const fb = sents.length >= 4 ? sents : allSentences(VOCAB);
      const picked = shuffle(sents).slice(0, 15);
      state.lsMcqQs = picked.map((entry) => ({
        entry,
        opts: state.lsTarget === 'jp' ? genJpDistractors(entry, fb) : genViDistractors(entry, fb)
      }));
      state.lsMcqIdx = 0; state.lsMcqPicked = null; state.lsMcqScore = 0;
      state.dictDeck = shuffle(sents.filter((s) => s.masked)); state.dictIdx = 0; state.dictVal = ''; state.dictState = 'idle';
      state.spkDeck = shuffle(sents); state.spkIdx = 0; state.spkTranscript = ''; state.spkMsg = '';
    }

    function initMatch() {
      let picked = shuffle(filtered()).slice(0, 6);
      if (picked.length < 6) picked = picked.concat(shuffle(VOCAB.filter((w) => !picked.some((p)=>p.id===w.id))).slice(0, 6-picked.length));
      state.matchLeft = shuffle(picked); state.matchRight = shuffle(picked); state.matchSelL = null; state.matchSelR = null; state.matchDone = new Set(); state.matchMoves = 0;
    }

    function buildSentenceExercises(list, includeExtra) {
      const out = [];
      list.forEach((w) => {
        if (w.tokens && w.tokens.length >= 3) out.push({ id: w.id+'-p', wordId: w.id, kanji: w.kanji, hira: w.hira, label: lessonShort(w), jp: w.exampleJp, vi: w.exampleVi, tokens: w.tokens, isExtra: false });
        if (includeExtra && w.extraExamples) w.extraExamples.forEach((ex, i) => { if (ex.tokens && ex.tokens.length >= 3) out.push({ id: w.id+'-e'+i, wordId: w.id, kanji: w.kanji, hira: w.hira, label: lessonShort(w), jp: ex.jp, vi: ex.vi, tokens: ex.tokens, isExtra: true }); });
      });
      return out;
    }
    function initSentence() { state.sbDeck = shuffle(buildSentenceExercises(filtered(), state.sbIncludeExtra)); state.sbIdx = 0; loadSentence(); }
    function loadSentence() {
      const cur = state.sbDeck[state.sbIdx]; if (!cur) { state.sbBank = []; state.sbSel = []; return; }
      const raw = cur.tokens.map((t, i) => ({ uid: 't'+i, text: t.text, p: !!t.isParticle, d: false }));
      const distCount = state.sbDiff === 'easy' ? 0 : (state.sbDiff === 'medium' ? 2 : 3);
      if (distCount > 0) {
        const used = new Set(cur.tokens.map((t) => t.text));
        shuffle(DISTRACTOR_PARTICLES.filter((p) => !used.has(p))).slice(0, distCount).forEach((p, i) => raw.push({ uid: 'd'+i, text: p, p: true, d: true }));
      }
      state.sbBank = shuffle(raw); state.sbSel = []; state.sbState = 'idle';
    }

    function initCloze(src, isWrong) {
      const list = filtered();
      let pool = src || allSentences(list).filter((s) => s.masked).map((s) => ({ uid: s.uid, t: s.t, jp: s.jp, vi: s.vi, ...s.masked }));
      const sh = shuffle(pool), limit = isWrong ? 0 : state.clSize, ord = limit > 0 && sh.length > limit ? sh.slice(0, limit) : sh;
      const dist = list.length >= 4 ? list : VOCAB;
      state.clQs = ord.map((ex) => ({ ex, opts: pickDistractors(ex.t, dist, false) }));
      state.clIdx = 0; state.clPicked = null; state.clTyped = ''; state.clTypedState = 'idle'; state.clScore = 0; state.clStreak = 0; state.clWrong = [];
    }

    function initMemory() {
      let pool = shuffle(filtered()); if (state.memMode === 'kanji-kana') pool = pool.filter((w) => w.kanji !== w.hira);
      let picked = pool.slice(0, state.memCount);
      if (picked.length < state.memCount) picked = picked.concat(shuffle(VOCAB.filter((w) => !picked.some((p)=>p.id===w.id) && (state.memMode!=='kanji-kana'||w.kanji!==w.hira))).slice(0, state.memCount-picked.length));
      const cards = [];
      picked.forEach((w) => { cards.push({ uid: w.id+'-a', pid: w.id, lbl: w.kanji, jp: true, spk: w.kanji }); cards.push({ uid: w.id+'-b', pid: w.id, lbl: state.memMode==='jp-vi'?w.meaning:w.hira, jp: state.memMode!=='jp-vi', spk: w.kanji }); });
      state.memCards = shuffle(cards); state.memFlip = []; state.memDone = new Set(); state.memMoves = 0; state.memLock = false;
    }

    function resetModeData() {
      state.fcIdx = 0; state.fcFlip = false; stopSrTimer(); stopMic();
      if (state.mode === 'quiz') { if (state.quizTab==='mcq') initQuiz(); else if (state.quizTab==='ls') initListenSpeak(); else state.srPhase='ready'; }
      if (state.mode === 'match') initMatch();
      if (state.mode === 'sentence') { if (state.sentenceTab==='build') initSentence(); else initCloze(); }
      if (state.mode === 'memory') initMemory();
    }

    window.setStatus = (s) => { state.status = s; state.listVisible = LIST_PAGE_SIZE; resetModeData(); render(); };
    window.toggleMultiLesson = () => {
      if (!state.multiLesson) { state.multiLesson = true; state.lessons = state.lesson !== 'all' ? [state.lesson] : []; }
      else { state.lesson = state.lessons.length === 1 ? state.lessons[0] : 'all'; state.multiLesson = false; state.lessons = []; }
      state.listVisible = LIST_PAGE_SIZE; resetModeData(); render();
    };
    window.toggleMixLesson = (id) => {
      const i = state.lessons.indexOf(id);
      if (i >= 0) state.lessons.splice(i, 1); else state.lessons.push(id);
      state.listVisible = LIST_PAGE_SIZE; resetModeData(); render();
    };
    window.selectChapterLessons = () => {
      const { lessons } = getChaptersAndLessons();
      const ids = (state.chapter === 'all' ? lessons : lessons.filter((l) => l.chapter === state.chapter)).map((l) => l.id);
      state.lessons = [...new Set([...state.lessons, ...ids])];
      state.listVisible = LIST_PAGE_SIZE; resetModeData(); render();
    };
    window.clearMixLessons = () => { state.lessons = []; state.listVisible = LIST_PAGE_SIZE; resetModeData(); render(); };
    window.setMode = (m) => { state.readingAll = false; stopAudio(); stopSrTimer(); stopMockTimer(); stopMic(); state.mode = m; if (m !== 'home') state.lastStudyMode = m; resetModeData(); render(); window.scrollTo(0, 0); };
    window.homeLaunch = (t) => {
      stopAudio(); stopSrTimer(); stopMockTimer(); stopMic();
      if (t === 'error-book') { window.openErrModal(); return; }
      if (t === 'due-srs') { state.status = 'due'; state.mode = 'flashcard'; state.lastStudyMode = 'flashcard'; resetModeData(); render(); return; }
      if (t === 'multi-lesson') { state.multiLesson = true; const fp = document.getElementById('filterPanel'); if (fp) fp.classList.remove('hidden'); render(); window.scrollTo(0, 0); return; }
      if (t === 'continue') { window.setMode(state.lastStudyMode || 'flashcard'); return; }
      if (t === 'shadowing') { state.mode = 'quiz'; state.lastStudyMode = 'quiz'; state.quizTab = 'ls'; state.lsTab = 'speaking'; initListenSpeak(); render(); return; }
      if (t === 'listen-trap') { state.mode = 'quiz'; state.lastStudyMode = 'quiz'; state.quizTab = 'ls'; state.lsTab = 'sentence-mcq'; initListenSpeak(); render(); return; }
      if (t === 'quiz-type-hira') { state.mode = 'quiz'; state.lastStudyMode = 'quiz'; state.quizTab = 'mcq'; state.quizDir = 'kanji-hira'; state.quizReadingStyle = 'type'; initQuiz(); render(); return; }
      if (t === 'mock-exam') { state.mode = 'quiz'; state.lastStudyMode = 'quiz'; state.quizTab = 'mock'; state.mockPhase = 'setup'; render(); return; }
      if (t === 'speedrun') { state.mode = 'quiz'; state.lastStudyMode = 'quiz'; state.quizTab = 'speed'; state.srPhase = 'ready'; render(); return; }
      if (t === 'cloze') { state.mode = 'sentence'; state.lastStudyMode = 'sentence'; state.sentenceTab = 'cloze'; initCloze(); render(); return; }
      if (t === 'sentence') { state.mode = 'sentence'; state.lastStudyMode = 'sentence'; state.sentenceTab = 'build'; initSentence(); render(); return; }
      window.setMode(t);
    };
    window.setQuizTab = (t) => { stopAudio(); stopSrTimer(); stopMockTimer(); stopMic(); state.quizTab = t; if (t==='mcq') initQuiz(); else if (t==='mock') state.mockPhase='setup'; else if (t==='ls') initListenSpeak(); else state.srPhase='ready'; render(); };
    window.setLsTab = (t) => { stopAudio(); stopMic(); state.lsTab = t; state.spkTranscript=''; state.spkMsg=''; render(); };
    window.lsSetTarget = (tg) => { stopAudio(); state.lsTarget = tg; initListenSpeak(); render(); };
    window.openErrModal = () => { state.errOpen = true; renderErrModal(); };
    window.closeErrModal = () => { state.errOpen = false; renderErrModal(); };
    window.practiceErrMode = (m) => { state.errOpen = false; state.status = 'error'; state.mode = m; if (m==='quiz') state.quizTab='mcq'; resetModeData(); render(); };
    window.setSentenceTab = (t) => { stopAudio(); state.sentenceTab = t; if (t==='build') initSentence(); else initCloze(); render(); };
    window.toggleHard = (id) => { hardSet.has(id) ? hardSet.delete(id) : hardSet.add(id); saveProgress(); render(); };
    window.toggleMaster = (id) => { masteredSet.has(id) ? masteredSet.delete(id) : masteredSet.add(id); saveProgress(); render(); };
    window.rateWord = (id, r) => {
      srsMap[id] = nextSrs(srsMap[id], r); saveSrs(); bumpDaily(1);
      if (r==='again') { hardSet.add(id); saveProgress(); }
      const ev = recordErr(id, r!=='again', 'Flashcard');
      if (ev === 'graduated') { const w = VOCAB.find((x) => x.id === id); showNotice('Đã xóa tự động "' + (w ? w.kanji : id) + '" khỏi Sổ lỗi (đủ 3/3 lần đúng cách nhau ≥ 4 giờ).'); }
      else if (ev === 'progressed') { const e = errorBook.entries[id]; showNotice('Sổ lỗi tiến bộ: ' + (e ? e.consecutiveCorrect : 0) + '/' + ERR_REQ + ' lần đúng hợp lệ.'); }
      else if (ev === 'cooldown') showNotice('Đúng rồi! Cần chờ đủ 4 giờ kể từ lần đúng trước để được tính thêm.');
      else if (ev === 'reset') showNotice('Sai rồi — chuỗi đúng của từ này trong Sổ lỗi đặt lại 0/3.');
      const l = filtered(); if (l.length) { state.fcFlip=false; state.fcIdx=(state.fcIdx+1)%l.length; } render();
    };
    window.exportBackup = () => {
      const payload = { version: 2, exportedAt: new Date().toISOString(), hardIds: [...hardSet], masteredIds: [...masteredSet], srsMap, errorBook, dailyStats: daily, speedRunBest: speedBest };
      const b = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
      const u = URL.createObjectURL(b), a = document.createElement('a'); a.href=u; a.download='jlpt-n2-tien-do-'+todayKey()+'.json'; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(u);
      const m = document.getElementById('backupMsg'); if (m) m.textContent = 'Đã tải file sao lưu!';
    };
    const fmtClock = (s) => { s=Math.max(0,s); return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'); };
    window.mockStart = () => {
      stopMockTimer(); const pool = filtered(), fb = VOCAB.length>=8?VOCAB:pool;
      const secs = ['kanji-hira','hira-kanji','cloze','star'], base = Math.floor(state.mockSize/4), rem = state.mockSize%4, qs = [];
      secs.forEach((sec, si) => {
        const cnt = base + (si<rem?1:0);
        if (sec==='kanji-hira'||sec==='hira-kanji') {
          const kp = pool.filter(isKanjiWord), fbk = fb.filter(isKanjiWord);
          const cand = shuffle(kp);
          const src = cand.length>=cnt?cand:shuffle(fbk);
          src.slice(0,cnt).forEach((w,i)=>{ const dist=pickDistractors(w,kp.length>=4?kp:fbk,false); qs.push({id:sec+i+w.id,sec,t:w,prompt:sec==='kanji-hira'?w.kanji:w.hira,opts:dist.map((o)=>({id:o.id,lbl:sec==='kanji-hira'?o.hira:o.kanji})),ok:w.id}); });
        } else if (sec==='cloze') {
          let cp = shuffle(allSentences(pool).filter((s)=>s.masked)); if (cp.length<cnt) cp = shuffle(allSentences(fb).filter((s)=>s.masked));
          cp.slice(0,cnt).forEach((s,i)=>{ const dist=pickDistractors(s.t,pool.length>=6?pool:fb,false); qs.push({id:'cl'+i+s.uid,sec,t:s.t,before:s.masked.before,after:s.masked.after,blank:s.masked.blankText,jp:s.jp,vi:s.vi,opts:dist.map((o)=>({id:o.id,lbl:o.kanji})),ok:s.t.id}); });
        } else {
          const mkStar = (toks) => {
            const tx = toks.map((x) => (x && x.text ? x.text.trim() : '')).filter(Boolean), n = tx.length;
            if (n < 5) return null;
            const pts = new Set(['は','が','を','に','で','へ','と','も','の','や','か','ね','よ','から','まで','より']);
            let best = null;
            for (let s = 0; s <= n - 5; s++) {
              const pre = tx.slice(0, s).join(''), ch = tx.slice(s, s + 4), suf = tx.slice(s + 4).join('');
              if (new Set(ch).size < 4 || ch.some((c) => /[。？！?!]$/.test(c))) continue;
              if (suf.replace(/[。、？！?!\\s]/g, '').length < 1) continue;
              let sc = (pre.length >= 2 && suf.length >= 2) ? 100 : (suf.length >= 3 ? 60 : (pre.length >= 2 ? 40 : 0));
              const ml = Math.max(...ch.map((c) => c.length));
              sc += ml <= 6 ? 30 : (ml <= 9 ? 15 : -(ml - 9) * 5);
              ch.forEach((c) => { if (/[、,]$/.test(c)) sc -= 12; if (/^[ぁ-ん]$/.test(c) && !pts.has(c)) sc -= 12; });
              sc -= Math.abs(s - (n - 4) / 2) * 3;
              if (!best || sc > best.sc) best = { s, sc };
            }
            if (!best) return null;
            return { pre: tx.slice(0, best.s).join(''), ch: tx.slice(best.s, best.s + 4), suf: tx.slice(best.s + 4).join(''), stIdx: Math.floor(Math.random() * 4) };
          };
          const buildSp = (src) => {
            const raw = buildSentenceExercises(src, true).map((e) => ({ e, st: mkStar(e.tokens) })).filter((x) => x.st);
            return [...shuffle(raw.filter((x) => x.st.pre && x.st.suf)), ...shuffle(raw.filter((x) => !x.st.pre || !x.st.suf))];
          };
          let sp = buildSp(pool); if (sp.length < cnt) sp = buildSp(fb);
          sp.slice(0,cnt).forEach(({e,st},i)=>{ qs.push({id:'st'+i+e.id,sec,t:{id:e.wordId||e.id,kanji:e.kanji},jp:e.jp,vi:e.vi,pre:st.pre,suf:st.suf,stIdx:st.stIdx,opts:shuffle(st.ch.map((txt,ci)=>({id:'c'+ci,lbl:txt}))),ok:'c'+st.stIdx}); });
        }
      });
      if (!qs.length) return;
      const budget = qs.reduce((s,q)=>s+(q.sec==='star'?45:(q.sec==='cloze'?28:22)),0);
      state.mockQs=qs; state.mockAns={}; state.mockIdx=0; state.mockTotalSec=budget; state.mockLeft=budget; state.mockPhase='running';
      if (state.mockTimer) state.mockTimerId = setInterval(()=>{ state.mockLeft--; if (state.mockLeft<=0) { stopMockTimer(); window.mockSubmit(); } else render(); }, 1000);
      render();
    };
    window.mockPick = (qid, oid) => { state.mockAns[qid] = oid; render(); };
    window.mockSubmit = () => {
      stopMockTimer();
      const answered = state.mockQs.filter((q) => state.mockAns[q.id] != null);
      if (answered.length > 0) {
        bumpDaily(answered.length);
        answered.forEach((q) => logResult(q.t.id, state.mockAns[q.id] === q.ok, 'Đề JLPT'));
      }
      state.mockPhase='result'; render();
    };
    window.clToggleVi = () => { state.clShowVi=!state.clShowVi; render(); };
    window.speakWordById = (id, r) => speakById(id, r);
    window.speakLs = (r) => { const q = state.lsMcqQs[state.lsMcqIdx]; if (q) speak(q.entry.jp, r); };
    window.speakDict = (r) => { const d = state.dictDeck[state.dictIdx]; if (d) speak(d.jp, r); };
    window.speakSpk = () => { const s = state.spkDeck[state.spkIdx]; if (s) speak(s.jp, state.spkRate); };
    window.speakCurrentSb = () => { const c = state.sbDeck[state.sbIdx]; if (c) speak(c.jp); };
    window.speakCurrentCl = () => { const q = state.clQs[state.clIdx]; if (q) speak(q.ex.jp); };

    window.fcNext = () => { const l = filtered(); if (!l.length) return; state.fcFlip=false; state.fcIdx=(state.fcIdx+1)%l.length; render(); };
    window.fcPrev = () => { const l = filtered(); if (!l.length) return; state.fcFlip=false; state.fcIdx=(state.fcIdx-1+l.length)%l.length; render(); };
    window.fcFlipToggle = () => { state.fcFlip=!state.fcFlip; render(); };

    window.quizSetDir = (d) => { state.quizDir=d; initQuiz(); render(); };
    window.quizSetReadingStyle = (st) => { state.quizReadingStyle=st; state.quizPicked=null; state.quizTyped=''; state.quizTypedState='idle'; state.quizHintLevel=0; render(); };
    window.quizSetSize = (sz) => { state.quizSize=sz; initQuiz(); render(); };
    window.quizShowHint = () => { state.quizHintLevel = Math.min(2, (state.quizHintLevel||0)+1); render(); };
    window.quizCheckTyped = () => {
      const el = document.getElementById('quizTypeIn'); const val = el ? el.value : '';
      if (!val.trim() || state.quizTypedState !== 'idle') return;
      const q = state.quizQs[state.quizIdx]; if (!q) return;
      const ok = checkReading(val, q.t.hira);
      state.quizTyped = val; state.quizTypedState = ok ? 'correct' : 'wrong';
      if (ok) { state.quizScore++; state.quizStreak++; } else { state.quizStreak = 0; if (!state.quizWrong.some((x)=>x.id===q.t.id)) state.quizWrong.push(q.t); }
      logResult(q.t.id, ok, 'Quiz tự gõ'); speak(q.t.kanji); render();
    };
    window.quizGiveUp = () => {
      if (state.quizTypedState !== 'idle') return;
      const q = state.quizQs[state.quizIdx]; if (!q) return;
      state.quizTypedState = 'wrong'; state.quizStreak = 0;
      if (!state.quizWrong.some((x)=>x.id===q.t.id)) state.quizWrong.push(q.t);
      logResult(q.t.id, false, 'Quiz tự gõ'); speak(q.t.kanji); render();
    };
    window.quizAnswer = (id) => { if (state.quizPicked) return; const q=state.quizQs[state.quizIdx], ok=(id===q.t.id); state.quizPicked=id; if (ok) { state.quizScore++; state.quizStreak++; } else { state.quizStreak=0; if (!state.quizWrong.some((x)=>x.id===q.t.id)) state.quizWrong.push(q.t); } logResult(q.t.id, ok, state.quizDir==='listen-vi'?'Nghe từ':'Quiz'); if (state.quizDir!=='listen-vi') speak(q.t.kanji); render(); };
    window.quizNext = () => { state.quizIdx++; state.quizPicked=null; state.quizTyped=''; state.quizTypedState='idle'; state.quizHintLevel=0; render(); if (state.quizDir==='listen-vi' && state.quizQs[state.quizIdx]) setTimeout(()=>speak(state.quizQs[state.quizIdx].t.kanji), 160); else if (state.quizDir==='kanji-hira' && state.quizReadingStyle==='type') setTimeout(()=>{ const el=document.getElementById('quizTypeIn'); if (el) el.focus(); }, 60); };
    window.quizRetryWrong = () => { initQuiz(state.quizWrong, true); render(); };
    window.quizRestart = () => { initQuiz(); render(); };

    window.lsMcqPick = (uid) => { if (state.lsMcqPicked) return; state.lsMcqPicked=uid; const q=state.lsMcqQs[state.lsMcqIdx], ok=(uid==='correct'); if (ok) state.lsMcqScore++; logResult(q.entry.t.id, ok, state.lsTarget==='vi'?'Nghe câu VI':'Nghe câu JP'); render(); };
    window.lsMcqNext = () => { state.lsMcqIdx++; state.lsMcqPicked=null; render(); if (state.lsMcqQs[state.lsMcqIdx]) setTimeout(()=>speak(state.lsMcqQs[state.lsMcqIdx].entry.jp), 180); };
    window.dictCheck = () => { const el=document.getElementById('dictIn'); const val=el?el.value:''; const d=state.dictDeck[state.dictIdx]; if (!d||!val.trim()) return; state.dictVal=val; const ok=checkWordAnswer(val, d.t, d.masked&&d.masked.blankText); state.dictState=ok?'correct':'wrong'; logResult(d.t.id, ok, 'Chép từ'); render(); };
    window.dictGiveUp = () => { const d=state.dictDeck[state.dictIdx]; state.dictState='wrong'; if (d) logResult(d.t.id, false, 'Chép từ'); render(); };
    window.dictNext = () => { state.dictIdx=(state.dictIdx+1)%state.dictDeck.length; state.dictVal=''; state.dictState='idle'; render(); if (state.dictDeck[state.dictIdx]) setTimeout(()=>speak(state.dictDeck[state.dictIdx].jp), 180); };
    window.spkToggleMic = () => {
      if (state.spkListening) { stopMic(); render(); return; }
      const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Ctor) { state.spkMsg = 'Trình duyệt chưa hỗ trợ nhận diện giọng nói. Hãy mở bằng Chrome/Edge/Safari.'; render(); return; }
      try {
        const rec = new Ctor(); rec.lang = 'ja-JP'; rec.interimResults = true; state.spkTranscript = ''; state.spkMsg = '';
        rec.onresult = (ev) => { let t=''; for (let i=0; i<ev.results.length; i++) t += (ev.results[i][0]&&ev.results[i][0].transcript)||''; state.spkTranscript=t; render(); };
        rec.onerror = () => { state.spkListening=false; state.spkMsg='Không truy cập được micro hoặc chưa có giọng nói.'; render(); };
        rec.onend = () => { state.spkListening=false; render(); };
        state.spkRec = rec; state.spkListening = true; rec.start(); render();
      } catch (e) { state.spkListening=false; state.spkMsg='Không mở được micro.'; render(); }
    };
    window.spkPrev = () => { stopMic(); state.spkTranscript=''; state.spkMsg=''; state.spkIdx=(state.spkIdx-1+state.spkDeck.length)%state.spkDeck.length; render(); };
    window.spkNext = () => { stopMic(); state.spkTranscript=''; state.spkMsg=''; state.spkIdx=(state.spkIdx+1)%state.spkDeck.length; render(); };

    window.srStart = () => {
      const list = filtered(); if (!list.length) return; stopSrTimer();
      state.srPhase='playing'; state.srTime=60; state.srScore=0; state.srAnswered=0; state.srStreak=0; state.srBestStreak=0;
      const cands = list; const pick = () => { const t = cands[Math.floor(Math.random()*cands.length)]; const dist = cands.length>=6?cands:VOCAB; if (Math.random()<0.5||dist.length<2) return {t,shown:t.meaning,ok:true}; const f = dist[Math.floor(Math.random()*dist.length)]; return {t,shown:f.meaning,ok:f.meaning===t.meaning}; };
      state.srCard = pick(); state.srPick = pick;
      state.srTimerId = setInterval(() => { state.srTime--; if (state.srTime<=0) { stopSrTimer(); state.srPhase='done'; if (state.srScore>speedBest) saveSpeedBest(state.srScore); } render(); }, 1000);
      render();
    };
    window.srAnswer = (yes) => { if (state.srPhase!=='playing'||!state.srCard) return; state.srAnswered++; if (yes===state.srCard.ok) { state.srScore++; state.srStreak++; if (state.srStreak>state.srBestStreak) state.srBestStreak=state.srStreak; } else state.srStreak=0; state.srCard=state.srPick(); render(); };

    window.sbSetDiff = (d) => { state.sbDiff=d; state.sbColorParticles=(d==='easy'); state.sbShowTarget=(d==='easy'); state.sbShowVi=(d!=='hard'); loadSentence(); render(); };
    window.sbToggleVi = () => { state.sbShowVi=!state.sbShowVi; render(); };
    window.sbPick = (uid) => { if (state.sbState==='correct') return; const i=state.sbBank.findIndex((t)=>t.uid===uid); if (i>=0) { state.sbSel.push(state.sbBank.splice(i,1)[0]); state.sbState='idle'; render(); } };
    window.sbUnpick = (uid) => { if (state.sbState==='correct') return; const i=state.sbSel.findIndex((t)=>t.uid===uid); if (i>=0) { state.sbBank.push(state.sbSel.splice(i,1)[0]); state.sbState='idle'; render(); } };
    window.sbCheck = () => { const cur=state.sbDeck[state.sbIdx]; const ok=state.sbSel.length===cur.tokens.length && state.sbSel.every((t,i)=>t.text===cur.tokens[i].text); state.sbState=ok?'correct':'wrong'; if (cur && cur.wordId) logResult(cur.wordId, ok, 'Ghép câu'); if (ok) speak(cur.jp); render(); };
    window.sbPrev = () => { state.sbIdx=(state.sbIdx-1+state.sbDeck.length)%state.sbDeck.length; loadSentence(); render(); };
    window.sbNext = () => { state.sbIdx=(state.sbIdx+1)%state.sbDeck.length; loadSentence(); render(); };
    window.sbShuffle = () => { state.sbDeck=shuffle(state.sbDeck); state.sbIdx=0; loadSentence(); render(); };

    window.clSetStyle = (st) => { state.clStyle=st; state.clPicked=null; state.clTyped=''; state.clTypedState='idle'; render(); };
    window.clAnswer = (id) => { if (state.clPicked) return; const q=state.clQs[state.clIdx], ok=(id===q.ex.t.id); state.clPicked=id; if (ok) state.clScore++; else state.clWrong.push(q.ex); logResult(q.ex.t.id, ok, 'Điền trống'); speak(q.ex.jp); render(); };
    window.clCheckTyped = () => { const el=document.getElementById('clIn'); const val=el?el.value:''; const q=state.clQs[state.clIdx]; if (!q||!val.trim()) return; state.clTyped=val; const ok=checkWordAnswer(val,q.ex.t,q.ex.blankText); state.clTypedState=ok?'correct':'wrong'; if (ok) state.clScore++; logResult(q.ex.t.id, ok, 'Điền trống'); speak(q.ex.jp); render(); };
    window.clNext = () => { state.clIdx++; state.clPicked=null; state.clTyped=''; state.clTypedState='idle'; render(); };
    window.clRestart = () => { initCloze(); render(); };

    window.tapMatchL = (id) => { if (state.matchDone.has(id)) return; const w=state.matchLeft.find((x)=>x.id===id); if (w) speak(w.kanji); state.matchSelL=id; if (state.matchSelR) { state.matchMoves++; if (state.matchSelL===state.matchSelR) state.matchDone.add(id); state.matchSelL=null; state.matchSelR=null; } render(); };
    window.tapMatchR = (id) => { if (state.matchDone.has(id)) return; state.matchSelR=id; if (state.matchSelL) { state.matchMoves++; if (state.matchSelL===state.matchSelR) state.matchDone.add(id); state.matchSelL=null; state.matchSelR=null; } render(); };
    window.resetMatch = () => { initMatch(); render(); };
    window.memCfg = (c,m) => { state.memCount=c; state.memMode=m; initMemory(); render(); };
    window.memTap = (uid) => { if (state.memLock) return; const c=state.memCards.find((x)=>x.uid===uid); if (!c||state.memDone.has(c.pid)||state.memFlip.includes(uid)) return; if (c.jp) speak(c.spk); state.memFlip.push(uid); render(); if (state.memFlip.length===2) { state.memMoves++; const a=state.memCards.find((x)=>x.uid===state.memFlip[0]), b=state.memCards.find((x)=>x.uid===state.memFlip[1]); if (a.pid===b.pid) { state.memDone.add(a.pid); state.memFlip=[]; render(); } else { state.memLock=true; setTimeout(()=>{ state.memFlip=[]; state.memLock=false; render(); }, 650); } } };
    window.listMore = () => { state.listVisible+=LIST_PAGE_SIZE; render(); };
    window.listAll = () => { state.listVisible=filtered().length; render(); };
    window.toggleReadAll = async () => { if (state.readingAll) { state.readingAll=false; state.readingId=null; stopAudio(); render(); return; } const list=filtered(); state.readingAll=true; render(); for (let i=0; i<list.length; i++) { if (!state.readingAll) break; const w=list[i]; state.readingId=w.id; state.readingIdx=i+1; if (i>=state.listVisible) state.listVisible=Math.min(list.length,i+20); render(); const el=document.getElementById('row-'+w.id); if (el) el.scrollIntoView({behavior:'smooth',block:'center'}); await speak(w.kanji); if (!state.readingAll) break; await new Promise((r)=>setTimeout(r,450)); } state.readingAll=false; state.readingId=null; render(); };

    function renderErrModal() {
      const box = document.getElementById('errModal');
      if (!box) return;
      if (!state.errOpen) { box.innerHTML = ''; return; }
      const now = Date.now();
      const rows = Object.values(errorBook.entries).map((e) => ({ e, w: VOCAB.find((x) => x.id === e.id) })).filter((x) => x.w).sort((a,b) => (b.e.lastWrongAt||0) - (a.e.lastWrongAt||0));
      const readyCnt = rows.filter((x) => errCdLeft(x.e, now) === 0).length;
      box.innerHTML = '<div class="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4" onclick="closeErrModal()">' +
        '<div class="bg-white w-full sm:max-w-lg max-h-[88vh] rounded-t-3xl sm:rounded-3xl border border-slate-200 flex flex-col overflow-hidden" onclick="event.stopPropagation()">' +
          '<div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3"><div><h2 class="text-base font-bold text-slate-900">Sổ ghi lỗi ('+rows.length+')</h2><p class="text-[11px] text-slate-500 mt-0.5">'+readyCnt+' từ sẵn sàng · Đã tự xóa '+(errorBook.graduatedCount||0)+' từ</p></div><button onclick="closeErrModal()" class="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 font-semibold text-sm">✕</button></div>' +
          '<div class="px-5 py-3 bg-rose-50/70 border-b border-rose-100 text-xs text-rose-900 space-y-1"><p class="font-semibold">Điều kiện tự xóa khỏi sổ lỗi (không cho xóa thủ công)</p><ul class="list-disc pl-4 space-y-0.5 text-[11px] text-rose-800"><li>Làm đúng liên tiếp <strong>'+ERR_REQ+' lần</strong> ở các thời điểm ôn khác nhau.</li><li>Mỗi lần đúng phải cách lần đúng trước <strong>ít nhất 4 giờ</strong> (lần đúng đầu tiên được tính ngay).</li><li>Làm sai bất kỳ lúc nào sẽ đặt lại tiến độ về <strong>0/'+ERR_REQ+'</strong> và cập nhật lịch ôn SRS.</li></ul></div>' +
          (rows.length ? '<div class="px-5 py-3 border-b border-slate-100 grid grid-cols-2 gap-2"><button onclick="practiceErrMode(\\'flashcard\\')" class="h-10 rounded-xl bg-teal-600 text-white text-xs font-semibold">Ôn Flashcard sổ lỗi</button><button onclick="practiceErrMode(\\'quiz\\')" class="h-10 rounded-xl bg-slate-900 text-white text-xs font-semibold">Làm Quiz sổ lỗi</button></div>' : '') +
          '<div class="flex-1 overflow-y-auto divide-y divide-slate-100">' +
            (rows.length ? rows.map(({e,w}) => {
              const cd = errCdLeft(e, now);
              const pips = [0,1,2].map((i) => '<span class="w-2.5 h-2.5 rounded-full '+(i<(e.consecutiveCorrect||0)?'bg-emerald-500':'bg-slate-200')+'"></span>').join('');
              return '<div class="px-5 py-3.5 flex items-start justify-between gap-3"><div class="min-w-0 flex-1 space-y-1"><div class="flex items-baseline gap-2 flex-wrap"><span class="font-jp text-lg font-semibold text-slate-900">'+esc(w.kanji)+'</span><span class="font-jp text-xs text-slate-500">'+esc(w.hira)+'</span><span class="text-[10px] font-semibold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded">Sai '+(e.wrongCount||1)+' lần</span></div><p class="text-xs text-slate-700">'+esc(w.meaning)+'</p><div class="flex items-center flex-wrap gap-2.5 pt-0.5"><div class="flex items-center gap-1">'+pips+'<span class="text-[11px] font-semibold text-slate-600 ml-1 tabular-nums">'+(e.consecutiveCorrect||0)+'/'+ERR_REQ+'</span></div><span class="text-[11px] '+(cd>0?'text-amber-700':'text-emerald-700')+'">'+(cd>0?'Chờ '+fmtCd(cd):'Sẵn sàng tính lần đúng tiếp')+'</span>'+(e.sources&&e.sources.length?'<span class="text-[10px] text-slate-400">· '+esc(e.sources.join(', '))+'</span>':'')+'</div></div><button onclick="speakWordById(\\''+w.id+'\\')" class="w-9 h-9 rounded-lg bg-sky-50 text-sky-700 text-xs shrink-0">♪</button></div>';
            }).join('') : '<div class="p-8 text-center text-sm text-slate-500">Chưa có từ nào trong sổ lỗi. Khi làm sai ở Flashcard, Quiz, Nghe câu, Chép từ, Điền chỗ trống, Ghép câu hoặc Đề JLPT, từ sẽ tự động được ghi lại ở đây.</div>') +
          '</div></div></div>';
    }

    function render() {
      renderChrome();
      const app = document.getElementById('app');
      const list = filtered();
      if (!list.length) { app.innerHTML = '<div class="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">Không có từ vựng phù hợp bộ lọc.</div>'; return; }

      if (state.mode === 'home') {
        const dueCnt = VOCAB.filter((w) => isDue(w.id)).length;
        const errCnt = Object.keys(errorBook.entries).length;
        const pct = Math.min(100, Math.round(((daily.reviewed||0)/(daily.goal||20))*100));
        const masteredPct = VOCAB.length > 0 ? Math.round((masteredSet.size / VOCAB.length) * 100) : 0;
        const r = 19, circ = 2 * Math.PI * r, off = circ * (1 - pct / 100);
        const modeLbls = { flashcard:'Flashcard', quiz:'Quiz & Nghe nói', match:'Nối từ', sentence:'Ghép câu', memory:'Lật hình', list:'Danh sách' };
        const micSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>';
        const hpSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/></svg>';
        const flagship = [
          ['shadowing','Shadowing & Thu âm','Nghe mẫu, đọc đuổi và tự đối chiếu giọng nói.','kaze-spotlight-teal','bg-teal-600 text-white',micSvg],
          ['listen-trap','Nghe câu bẫy sát nghĩa','Đổi nhẹ số liệu, thời gian, phủ định để luyện nghe thật.','kaze-spotlight-sky','bg-sky-600 text-white',hpSvg],
        ];
        const features = [
          ['quiz-type-hira','Tự gõ Hira','Gõ tay Kanji → Hiragana.'],
          ['flashcard','Flashcard SRS','Tự hẹn lịch ôn từng từ.'],
          ['mock-exam','Đề thi thử N2','問題1, 2, 4, 8 ★ bấm giờ.'],
          ['cloze','Ghép câu ★','Xếp câu sao & điền trống.'],
          ['error-book','Sổ lỗi 3/3','Đúng 3 lần cách ≥ 4 giờ.'],
          ['multi-lesson','Trộn nhiều bài','Gom bài xuyên chương.'],
        ];
        const games = [
          ['match','Nối từ','Cặp Nhật – Việt'],
          ['memory','Lật hình','6–8 cặp thẻ'],
          ['speedrun','Phản xạ 60s','Đúng / Sai nhanh'],
          ['list','Danh sách','Đọc tự động'],
        ];
        app.innerHTML = '<div class="max-w-4xl mx-auto space-y-3 sm:space-y-4">' +
          '<section class="kaze-hero rounded-2xl p-3.5 sm:p-5 text-white space-y-2.5 sm:space-y-3">' +
            '<div class="flex items-start justify-between gap-2.5">' +
              '<div class="min-w-0 space-y-1">' +
                '<p class="text-[11px] font-medium tracking-wide text-teal-100">Kaze Academy · JLPT N2</p>' +
                '<h1 class="font-display text-[20px] sm:text-[26px] font-bold tracking-tight leading-tight text-white">Học '+VOCAB.length.toLocaleString('vi-VN')+' từ N2 nhớ sâu, phản xạ thật</h1>' +
                '<p class="text-[11.5px] sm:text-xs text-teal-100 tabular-nums">Thuộc '+masteredSet.size+'/'+VOCAB.length+' ('+masteredPct+'%) · <strong class="text-amber-200 whitespace-nowrap">🔥 '+(daily.streak||0)+' ngày</strong></p>' +
              '</div>' +
              '<div class="relative w-12 h-12 shrink-0 rounded-full" style="background:rgba(255,255,255,0.14)">' +
                '<svg viewBox="0 0 46 46" class="w-full h-full -rotate-90">' +
                  '<circle cx="23" cy="23" r="'+r+'" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="4" />' +
                  '<circle cx="23" cy="23" r="'+r+'" fill="none" stroke="'+(pct>=100?'#A7F3D0':'#FFFFFF')+'" stroke-width="4" stroke-linecap="round" stroke-dasharray="'+circ+'" stroke-dashoffset="'+off+'" />' +
                '</svg>' +
                '<span class="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white tabular-nums">'+(daily.reviewed||0)+'/'+(daily.goal||20)+'</span>' +
              '</div>' +
            '</div>' +
            '<div class="flex items-center gap-1.5 sm:gap-2">' +
              '<button onclick="homeLaunch(\\'continue\\')" class="kaze-hero-cta flex-1 sm:flex-none min-h-[40px] px-3.5 sm:px-4 rounded-xl text-[12.5px] sm:text-sm font-semibold whitespace-nowrap"><span class="sm:hidden">'+((daily.reviewed||0)>0?'Học tiếp':'Bắt đầu học')+'</span><span class="hidden sm:inline">'+((daily.reviewed||0)>0?'Tiếp: '+esc(modeLbls[state.lastStudyMode]||'Flashcard'):'Bắt đầu học')+'</span> →</button>' +
              (dueCnt>0?'<button onclick="homeLaunch(\\'due-srs\\')" class="kaze-hero-glass min-h-[40px] px-2.5 sm:px-3 rounded-xl text-white text-xs font-semibold tabular-nums whitespace-nowrap"><span class="sm:hidden">Ôn '+dueCnt+'</span><span class="hidden sm:inline">Cần ôn: '+dueCnt+'</span></button>':'') +
              '<button onclick="homeLaunch(\\'error-book\\')" class="kaze-hero-glass min-h-[40px] px-2.5 sm:px-3 rounded-xl text-white text-xs font-semibold tabular-nums whitespace-nowrap"><span class="sm:hidden">Lỗi '+errCnt+'</span><span class="hidden sm:inline">Sổ lỗi: '+errCnt+'</span></button>' +
            '</div>' +
          '</section>' +
          '<section class="space-y-2"><div class="flex items-baseline justify-between px-0.5"><h2 class="font-display text-[15px] sm:text-base font-bold text-slate-900">Tính năng nổi bật</h2><span class="text-[11px] text-slate-500">Chạm để mở ngay</span></div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">' +
              flagship.map(([id,t,d,cls,icls,svg]) => '<button onclick="homeLaunch(\\''+id+'\\')" class="kaze-tile rounded-2xl px-3 py-2.5 sm:p-3.5 text-left flex items-center gap-3 '+cls+'"><span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 '+icls+'">'+svg+'</span><div class="min-w-0 flex-1"><p class="text-[13.5px] sm:text-[14px] font-semibold text-slate-900 leading-tight">'+t+'</p><p class="text-[11.5px] text-slate-600 leading-snug mt-0.5">'+d+'</p></div><span class="text-teal-700 text-sm shrink-0">↗</span></button>').join('') +
            '</div>' +
            '<div class="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">' +
              features.map(([id,t,d]) => '<button onclick="homeLaunch(\\''+id+'\\')" class="kaze-tile rounded-2xl p-2.5 sm:p-3 text-left bg-white border border-slate-200 hover:border-teal-300 space-y-0.5"><p class="text-[12.5px] sm:text-[13px] font-semibold text-slate-900 leading-tight">'+t+'</p><p class="text-[10.5px] sm:text-[11px] text-slate-500 leading-snug">'+d+'</p></button>').join('') +
            '</div>' +
          '</section>' +
          '<section class="space-y-1.5 sm:space-y-2"><h2 class="font-display text-[15px] sm:text-base font-bold text-slate-900 px-0.5">Luyện nhanh</h2>' +
            '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">' +
              games.map(([id,t,d]) => '<button onclick="homeLaunch(\\''+id+'\\')" class="kaze-tile bg-white border border-slate-200 hover:border-teal-300 rounded-2xl px-2.5 py-2 sm:px-3 sm:py-2.5 text-left"><p class="text-xs sm:text-[13px] font-semibold text-slate-900 leading-tight">'+t+'</p><p class="text-[10.5px] text-slate-500 truncate">'+d+'</p></button>').join('') +
            '</div>' +
          '</section>' +
        '</div>';
        return;
      }

      if (state.mode === 'flashcard') {
        const w = list[state.fcIdx % list.length], isH = hardSet.has(w.id), isM = masteredSet.has(w.id);
        app.innerHTML = '<div class="max-w-xl mx-auto space-y-2.5"><div class="flex justify-between text-xs text-slate-500 tabular-nums"><span>Thẻ '+((state.fcIdx%list.length)+1)+'/'+list.length+' · '+esc(lessonShort(w))+'</span><button onclick="state.fcHint=!state.fcHint;render();" class="px-2.5 h-8 rounded-lg bg-white border border-slate-200">'+(state.fcHint?'Ẩn Hira':'Hiện Hira')+'</button></div>' +
          '<div class="perspective" onclick="fcFlipToggle()"><div class="relative min-h-[250px] sm:min-h-[300px] preserve-3d transition-transform duration-500 cursor-pointer '+(state.fcFlip?'rotate-y-180':'')+'"><div class="absolute inset-0 backface-hidden bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 flex flex-col justify-between text-center"><div><span class="text-xs text-slate-400">'+esc(w.pos)+'</span></div><div>'+(state.fcHint?'<p class="font-jp text-lg text-teal-600 mb-1.5">'+esc(w.hira)+'</p>':'')+'<h2 class="font-jp text-4xl sm:text-5xl font-semibold text-slate-900">'+esc(w.kanji)+'</h2><button onclick="event.stopPropagation();speakWordById(\\''+w.id+'\\')" class="mt-3.5 px-4 h-9 rounded-xl bg-sky-50 text-sky-700 text-xs font-medium">Phát âm</button></div><p class="text-[11px] text-slate-400">Chạm để lật thẻ</p></div>' +
          '<div class="absolute inset-0 backface-hidden rotate-y-180 bg-white border border-teal-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between overflow-y-auto"><div class="space-y-2"><div class="border-b border-slate-100 pb-1.5"><span class="font-jp text-xl font-semibold">'+esc(w.kanji)+'</span> <span class="font-jp text-sm text-slate-500">'+esc(w.hira)+'</span></div><p class="text-lg font-semibold text-slate-900">'+esc(w.meaning)+'</p>'+(w.exampleJp?'<div class="bg-teal-50/60 rounded-xl p-2.5"><p class="font-jp text-sm font-medium">'+esc(w.exampleJp)+'</p><p class="text-xs text-slate-600 mt-0.5">'+esc(w.exampleVi)+'</p></div>':'')+'</div><div class="flex gap-2 pt-2" onclick="event.stopPropagation()"><button onclick="toggleHard(\\''+w.id+'\\')" class="flex-1 h-9 rounded-xl text-xs font-medium '+(isH?'bg-amber-500 text-white':'bg-amber-50 text-amber-700')+'">'+(isH?'★ Từ khó':'Đánh dấu ★')+'</button><button onclick="toggleMaster(\\''+w.id+'\\')" class="flex-1 h-9 rounded-xl text-xs font-medium '+(isM?'bg-emerald-600 text-white':'bg-emerald-50 text-emerald-700')+'">'+(isM?'✓ Đã thuộc':'Đánh dấu ✓')+'</button></div></div></div></div>' +
          (state.fcFlip?'<div class="grid grid-cols-4 gap-1.5"><button onclick="rateWord(\\''+w.id+'\\',\\'again\\')" class="h-10 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">Quên</button><button onclick="rateWord(\\''+w.id+'\\',\\'hard\\')" class="h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">Khó</button><button onclick="rateWord(\\''+w.id+'\\',\\'good\\')" class="h-10 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold">Nhớ</button><button onclick="rateWord(\\''+w.id+'\\',\\'easy\\')" class="h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">Dễ</button></div>':'') +
          '<div class="grid grid-cols-3 gap-2"><button onclick="fcPrev()" class="h-10 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-medium">Trước</button><button onclick="fcFlipToggle()" class="h-10 rounded-xl bg-teal-600 text-white text-xs sm:text-sm font-medium">Lật thẻ</button><button onclick="fcNext()" class="h-10 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-medium">Sau</button></div></div>';
      } else if (state.mode === 'quiz') {
        const subTabs = '<div class="max-w-lg mx-auto grid grid-cols-4 gap-1 p-1 bg-slate-200/70 rounded-xl mt-4"><button onclick="setQuizTab(\\'mcq\\')" class="h-9 min-w-0 px-0.5 sm:px-2 rounded-lg text-[10.5px] sm:text-xs font-semibold whitespace-nowrap '+(state.quizTab==='mcq'?'bg-white text-slate-900':'text-slate-600')+'">Trắc nghiệm</button><button onclick="setQuizTab(\\'mock\\')" class="h-9 min-w-0 px-0.5 sm:px-2 rounded-lg text-[10.5px] sm:text-xs font-semibold whitespace-nowrap '+(state.quizTab==='mock'?'bg-white text-teal-700':'text-slate-600')+'">Đề JLPT</button><button onclick="setQuizTab(\\'ls\\')" class="h-9 min-w-0 px-0.5 sm:px-2 rounded-lg text-[10.5px] sm:text-xs font-semibold whitespace-nowrap '+(state.quizTab==='ls'?'bg-white text-slate-900':'text-slate-600')+'">Nghe & Nói</button><button onclick="setQuizTab(\\'speed\\')" class="h-9 min-w-0 px-0.5 sm:px-2 rounded-lg text-[10.5px] sm:text-xs font-semibold whitespace-nowrap '+(state.quizTab==='speed'?'bg-white text-slate-900':'text-slate-600')+'">Phản xạ</button></div>';
        if (state.quizTab === 'mock') {
          if (state.mockPhase === 'setup') {
            app.innerHTML = '<div class="max-w-xl mx-auto bg-white border border-slate-200 rounded-3xl p-6 text-center space-y-4"><h2 class="text-xl font-bold">Luyện đề mô phỏng JLPT N2</h2><p class="text-sm text-slate-500">Trộn Kanji→Hira, Hira→Kanji, Điền chỗ trống (ẩn nghĩa Việt), và Sắp xếp câu ★ N2.</p><div class="flex justify-center gap-2">'+[12,20,32].map((sz)=>'<button onclick="state.mockSize='+sz+';render();" class="px-4 h-9 rounded-lg text-xs font-semibold '+(state.mockSize===sz?'bg-teal-600 text-white':'bg-slate-100 text-slate-700')+'">'+sz+' câu</button>').join('')+'</div><div class="flex justify-center gap-2"><button onclick="state.mockTimer=true;render();" class="px-4 h-9 rounded-lg text-xs font-semibold '+(state.mockTimer?'bg-slate-900 text-white':'bg-slate-100 text-slate-700')+'">Bật đồng hồ</button><button onclick="state.mockTimer=false;render();" class="px-4 h-9 rounded-lg text-xs font-semibold '+(!state.mockTimer?'bg-slate-900 text-white':'bg-slate-100 text-slate-700')+'">Tắt (Tự do)</button></div><button onclick="mockStart()" class="w-full h-12 rounded-2xl bg-teal-600 text-white font-semibold text-sm">Bắt đầu làm đề</button></div>' + subTabs;
          } else if (state.mockPhase === 'result') {
            const ok = state.mockQs.filter((q)=>state.mockAns[q.id]===q.ok).length;
            app.innerHTML = '<div class="max-w-2xl mx-auto space-y-3"><div class="bg-white border border-slate-200 rounded-3xl p-6 text-center space-y-3"><h2 class="text-2xl font-bold">'+ok+'/'+state.mockQs.length+' câu đúng ('+Math.round((ok/Math.max(1,state.mockQs.length))*100)+'%)</h2><div class="flex justify-center gap-2"><button onclick="mockStart()" class="px-5 h-10 rounded-xl bg-teal-600 text-white text-xs font-semibold">Đề mới</button><button onclick="state.mockPhase=\\'setup\\';render();" class="px-4 h-10 rounded-xl bg-slate-100 text-xs font-medium">Cấu hình</button></div></div><div class="bg-white border border-slate-200 rounded-3xl divide-y divide-slate-100">'+state.mockQs.map((q,i)=>{ const p=state.mockAns[q.id], g=p===q.ok, cl=q.opts.find((o)=>o.id===q.ok)?.lbl||''; return '<div class="p-4 text-sm space-y-1"><p class="text-xs font-semibold '+(g?'text-emerald-700':'text-rose-600')+'">Câu '+(i+1)+' · '+(g?'✓ Đúng':'✗ Sai')+'</p><p class="font-jp">'+esc(q.sec==='cloze'?(q.before+q.blank+q.after):(q.prompt||q.jp))+'</p>'+(q.vi?'<p class="text-xs text-slate-500">'+esc(q.vi)+'</p>':'')+'<p class="text-xs text-slate-600">Đáp án: <strong class="font-jp">'+esc(cl)+'</strong></p></div>'; }).join('')+'</div></div>' + subTabs;
          } else {
            const q = state.mockQs[state.mockIdx]; if (!q) return;
            const pk = state.mockAns[q.id];
            const ansCnt = state.mockQs.filter((x)=>!!state.mockAns[x.id]).length;
            const body = (q.sec==='kanji-hira'||q.sec==='hira-kanji') ? '<p class="font-jp text-4xl font-semibold text-center py-3">'+esc(q.prompt)+'</p>' : (q.sec==='cloze' ? '<p class="font-jp text-xl py-2">'+esc(q.before)+'<span class="inline-block min-w-[60px] border-b-2 border-teal-500 text-center text-teal-600 mx-1">'+(pk?esc(q.opts.find((o)=>o.id===pk)?.lbl||''):'（　）')+'</span>'+esc(q.after)+'</p>' : '<div class="font-jp text-lg sm:text-xl leading-loose flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2 py-2">'+(q.pre?'<span class="font-medium">'+esc(q.pre)+'</span>':'')+[0,1,2,3].map((sl)=>'<span class="inline-flex items-center justify-center min-w-[54px] px-2 h-9 border-b-2 text-sm sm:text-base font-semibold '+(sl===q.stIdx?'border-amber-500 bg-amber-50 text-amber-800 rounded-t-lg':'border-slate-400 text-slate-300')+'">'+(sl===q.stIdx?(pk?'★ '+esc(q.opts.find((o)=>o.id===pk)?.lbl||''):'★'):'　')+'</span>').join('')+(q.suf?'<span class="font-medium">'+esc(q.suf)+'</span>':'')+'</div>');
            app.innerHTML = '<div class="max-w-2xl mx-auto space-y-2.5"><div class="flex justify-between items-center gap-2 bg-white border border-slate-200 rounded-2xl px-3.5 py-2 text-xs"><div class="flex items-center gap-2"><span class="font-semibold tabular-nums">Câu '+(state.mockIdx+1)+'/'+state.mockQs.length+'</span>'+(state.mockTimer?'<span class="font-bold tabular-nums px-2 py-0.5 rounded bg-slate-100">'+fmtClock(state.mockLeft)+'</span>':'')+'</div><div class="flex items-center gap-1.5"><button onclick="if(state.mockIdx>0){state.mockIdx--;render();}" class="px-2.5 h-8 rounded-lg bg-slate-100 text-slate-700 font-medium '+(state.mockIdx===0?'opacity-40':'')+'">Trước</button><button onclick="if(state.mockIdx+1<state.mockQs.length){state.mockIdx++;render();}else mockSubmit();" class="px-3 h-8 rounded-lg bg-teal-600 text-white font-semibold">'+(state.mockIdx+1<state.mockQs.length?'Câu tiếp →':'Nộp bài')+'</button></div></div><div class="bg-white border border-slate-200 rounded-3xl p-5 space-y-3.5">'+body+'<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">'+q.opts.map((o,oi)=>'<button onclick="mockPick(\\''+q.id+'\\',\\''+o.id+'\\')" class="min-h-[48px] px-4 rounded-2xl border text-left font-jp '+(pk===o.id?'bg-teal-50 border-teal-500 font-semibold':'bg-white border-slate-200')+'">'+(oi+1)+'. '+esc(o.lbl)+'</button>').join('')+'</div></div><div class="flex justify-between items-center bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs"><span class="text-slate-500 tabular-nums">Đã làm: '+ansCnt+'/'+state.mockQs.length+'</span><button onclick="mockSubmit()" class="px-3.5 h-8 rounded-lg bg-slate-900 text-white font-semibold">Nộp bài & Chấm điểm</button></div></div>' + subTabs;
          }
          return;
        }
        if (state.quizTab === 'ls') {
          if (!state.lsMcqQs.length && !state.spkDeck.length) initListenSpeak();
          const lsBar = '<div class="max-w-xl mx-auto grid grid-cols-3 gap-1 p-1 bg-slate-200/60 rounded-xl mt-3 text-xs"><button onclick="setLsTab(\\'sentence-mcq\\')" class="h-9 rounded-lg font-medium '+(state.lsTab==='sentence-mcq'?'bg-white text-teal-700':'text-slate-600')+'">Nghe câu</button><button onclick="setLsTab(\\'dictation\\')" class="h-9 rounded-lg font-medium '+(state.lsTab==='dictation'?'bg-white text-teal-700':'text-slate-600')+'">Chép từ</button><button onclick="setLsTab(\\'speaking\\')" class="h-9 rounded-lg font-medium '+(state.lsTab==='speaking'?'bg-white text-teal-700':'text-slate-600')+'">Luyện nói</button></div>';
          if (state.lsTab === 'sentence-mcq') {
            const tgBar = '<div class="max-w-xs mx-auto grid grid-cols-2 gap-1 p-0.5 bg-slate-200/60 rounded-lg mt-3 text-xs"><button onclick="lsSetTarget(\\'vi\\')" class="h-8 rounded-md font-medium '+(state.lsTarget==='vi'?'bg-white text-teal-700':'text-slate-600')+'">Chọn nghĩa Việt</button><button onclick="lsSetTarget(\\'jp\\')" class="h-8 rounded-md font-medium '+(state.lsTarget==='jp'?'bg-white text-teal-700':'text-slate-600')+'">Chọn câu tiếng Nhật</button></div>';
            if (state.lsMcqIdx >= state.lsMcqQs.length) { app.innerHTML = '<div class="max-w-lg mx-auto bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-3"><h2 class="text-xl font-bold">Hoàn thành: '+state.lsMcqScore+'/'+state.lsMcqQs.length+'</h2><button onclick="initListenSpeak();render();" class="px-5 h-11 rounded-xl bg-teal-600 text-white text-sm font-medium">Nghe lượt mới</button></div>' + tgBar + lsBar + subTabs; return; }
            const q = state.lsMcqQs[state.lsMcqIdx];
            app.innerHTML = '<div class="max-w-xl mx-auto space-y-2.5"><div class="flex justify-between items-center gap-2 text-xs text-slate-600 tabular-nums px-1"><span>Câu '+(state.lsMcqIdx+1)+'/'+state.lsMcqQs.length+' · Điểm: <strong>'+state.lsMcqScore+'</strong></span>'+(state.lsMcqPicked?'<button onclick="lsMcqNext()" class="px-3.5 h-8 rounded-lg bg-slate-900 text-white font-semibold">Câu tiếp →</button>':'')+'</div><div class="bg-white border border-slate-200 rounded-3xl p-5 text-center space-y-3">'+(state.lsMcqPicked?'<p class="font-jp text-lg font-semibold">'+esc(q.entry.jp)+'</p>'+(state.lsTarget==='jp'?'<p class="text-sm text-slate-600">'+esc(q.entry.vi)+'</p>':'')+'<p class="text-xs text-slate-500">'+esc(q.entry.t.kanji)+' ('+esc(q.entry.t.hira)+')</p>':'<div class="flex justify-center gap-2"><button onclick="speakLs()" class="px-5 h-11 rounded-xl bg-sky-600 text-white text-sm font-medium">♪ Nghe câu</button><button onclick="speakLs(0.72)" class="px-4 h-11 rounded-xl bg-slate-100 text-slate-700 text-sm font-medium">Chậm 0.7x</button></div>')+'</div><div class="grid gap-2">'+q.opts.map((o) => { let c='bg-white border-slate-200 text-slate-800'; if (state.lsMcqPicked) c=o.isCorrect?'bg-emerald-50 border-emerald-500 text-emerald-900':(o.uid===state.lsMcqPicked?'bg-rose-50 border-rose-500 text-rose-900':'bg-slate-50 text-slate-400'); return '<button onclick="lsMcqPick(\\''+o.uid+'\\')" class="min-h-[50px] px-4 py-2 rounded-2xl border text-left text-sm space-y-1 '+c+'"><p class="'+(state.lsTarget==='jp'?'font-jp text-[15px] leading-relaxed':'')+'">'+esc(o.text)+'</p>'+(state.lsMcqPicked&&!o.isCorrect&&o.trap?'<p class="text-[11px] font-medium text-amber-700">Bẫy: '+esc(o.trap)+'</p>':'')+'</button>'; }).join('')+'</div></div>' + tgBar + lsBar + subTabs;
          } else if (state.lsTab === 'dictation') {
            const d = state.dictDeck[state.dictIdx];
            if (!d || !d.masked) { app.innerHTML = '<div class="text-center text-sm text-slate-500 p-8">Chưa có câu phù hợp.</div>' + lsBar + subTabs; return; }
            app.innerHTML = '<div class="max-w-xl mx-auto space-y-2.5"><div class="flex justify-between items-center gap-2 text-xs text-slate-600 tabular-nums px-1"><span>Câu '+(state.dictIdx+1)+'/'+state.dictDeck.length+'</span>'+(state.dictState!=='idle'?'<button onclick="dictNext()" class="px-3.5 h-8 rounded-lg bg-slate-900 text-white font-semibold">Câu tiếp →</button>':'')+'</div><div class="bg-white border border-slate-200 rounded-3xl p-5 text-center space-y-3"><div class="flex justify-center gap-2"><button onclick="speakDict()" class="px-4 h-10 rounded-xl bg-sky-600 text-white text-xs font-medium">♪ Nghe câu</button><button onclick="speakDict(0.72)" class="px-4 h-10 rounded-xl bg-slate-100 text-xs font-medium">Chậm 0.7x</button></div><p class="font-jp text-lg">'+esc(d.masked.before)+(state.dictState!=='idle'?'<span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">'+esc(d.masked.blankText)+'</span>':'<span class="inline-block min-w-[60px] border-b-2 border-dashed border-teal-500 text-teal-600">（　）</span>')+esc(d.masked.after)+'</p><p class="text-sm text-slate-600">'+esc(d.vi)+'</p></div><input id="dictIn" value="'+esc(state.dictVal)+'" '+(state.dictState!=='idle'?'disabled':'')+' placeholder="Gõ Kanji hoặc Hiragana..." class="w-full h-12 px-4 rounded-2xl border border-slate-300 font-jp text-lg" />'+(state.dictState==='idle'?'<div class="grid grid-cols-2 gap-2"><button onclick="dictGiveUp()" class="h-11 rounded-xl bg-slate-100 text-sm font-medium">Xem đáp án</button><button onclick="dictCheck()" class="h-11 rounded-xl bg-teal-600 text-white text-sm font-medium">Kiểm tra</button></div>':'<div class="p-3.5 rounded-2xl border '+(state.dictState==='correct'?'bg-emerald-50 border-emerald-200':'bg-rose-50 border-rose-200')+' text-sm font-semibold">'+(state.dictState==='correct'?'Chính xác! ':'Đáp án: ')+esc(d.t.kanji)+' ('+esc(d.t.hira)+')</div>')+'</div>' + lsBar + subTabs;
          } else {
            const s = state.spkDeck[state.spkIdx]; if (!s) return;
            const sim = state.spkTranscript ? bigramSim(state.spkTranscript, s.jp) : 0;
            app.innerHTML = '<div class="max-w-xl mx-auto space-y-2.5"><div class="flex justify-between items-center gap-2 text-xs text-slate-600 tabular-nums px-1"><span>Câu '+(state.spkIdx+1)+'/'+state.spkDeck.length+'</span><div class="flex gap-1.5"><button onclick="spkPrev()" class="px-2.5 h-8 rounded-lg bg-white border border-slate-200 text-slate-700 font-medium">Trước</button><button onclick="spkNext()" class="px-3 h-8 rounded-lg bg-slate-900 text-white font-semibold">Sau →</button></div></div><div class="bg-white border border-slate-200 rounded-3xl p-5 text-center space-y-4"><p class="font-jp text-xl font-semibold">'+esc(s.jp)+'</p><p class="text-sm text-slate-600">'+esc(s.vi)+'</p><div class="grid grid-cols-2 gap-2"><button onclick="speakSpk()" class="h-11 rounded-xl bg-sky-50 text-sky-700 text-xs font-medium">♪ Nghe mẫu</button><button onclick="spkToggleMic()" class="h-11 rounded-xl text-xs font-medium '+(state.spkListening?'bg-rose-600 text-white':'bg-amber-50 text-amber-800 border border-amber-200')+'">'+(state.spkListening?'Đang nghe...':'Nói (Mic)')+'</button></div>'+(state.spkMsg?'<p class="text-xs text-rose-700 bg-rose-50 p-2.5 rounded-xl">'+esc(state.spkMsg)+'</p>':'')+(state.spkTranscript?'<div class="p-3 rounded-xl border '+(sim>=70?'bg-emerald-50 border-emerald-200':'bg-amber-50 border-amber-200')+' text-left text-xs"><p class="font-semibold">Độ khớp: '+sim+'%</p><p class="font-jp text-sm mt-1">Nghe được: '+esc(state.spkTranscript)+'</p></div>':'')+'</div></div>' + lsBar + subTabs;
          }
          return;
        }
        if (state.quizTab === 'speed') {
          if (state.srPhase==='ready') app.innerHTML = '<div class="max-w-lg mx-auto bg-white border border-slate-200 rounded-3xl p-7 text-center space-y-4"><h2 class="text-xl font-bold">Phản xạ Đúng / Sai 60 giây</h2><p class="text-sm text-slate-500">Kỷ lục: <strong class="text-amber-600">'+speedBest+'</strong></p><button onclick="srStart()" class="px-8 h-12 rounded-xl bg-teal-600 text-white font-semibold text-sm">Bắt đầu</button></div>' + subTabs;
          else if (state.srPhase==='done') app.innerHTML = '<div class="max-w-lg mx-auto bg-white border border-slate-200 rounded-3xl p-7 text-center space-y-4"><h2 class="text-xl font-bold">Hết giờ! '+state.srScore+' câu đúng</h2><button onclick="srStart()" class="px-7 h-11 rounded-xl bg-teal-600 text-white text-sm font-medium">Chơi lại</button></div>' + subTabs;
          else app.innerHTML = '<div class="max-w-lg mx-auto space-y-3"><div class="flex justify-between text-xs tabular-nums px-1"><span class="font-bold">'+state.srTime+'s</span><span>Điểm: '+state.srScore+' · Streak: '+state.srStreak+'</span></div><div class="bg-white border border-slate-200 rounded-3xl p-7 text-center"><p class="font-jp text-4xl font-semibold">'+esc(state.srCard.t.kanji)+'</p><div class="w-12 h-px bg-slate-200 mx-auto my-4"></div><p class="text-lg font-medium">'+esc(state.srCard.shown)+'</p></div><div class="grid grid-cols-2 gap-3"><button onclick="srAnswer(false)" class="h-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold">✗ Sai</button><button onclick="srAnswer(true)" class="h-14 rounded-2xl bg-emerald-600 text-white font-semibold">✓ Đúng</button></div></div>' + subTabs;
          return;
        }
        const dirs = [['jp-vi','Nhật→Việt'],['listen-vi','Nghe→Việt'],['vi-jp','Việt→Nhật'],['kanji-hira','Kanji→Hira'],['hira-kanji','Hira→Kanji']];
        const dirBar = '<div class="grid grid-cols-6 sm:grid-cols-5 gap-1 p-1 bg-slate-200/60 rounded-xl mt-3">' + dirs.map(([d,l],idx) => '<button onclick="quizSetDir(\\''+d+'\\')" class="min-h-[36px] min-w-0 px-1.5 sm:px-2 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap '+(idx<3?'col-span-2 sm:col-span-1':'col-span-3 sm:col-span-1')+' '+(state.quizDir===d?'bg-white text-teal-700':'text-slate-600')+'">'+l+'</button>').join('') + '</div>';
        const isKanjiDir = state.quizDir==='kanji-hira'||state.quizDir==='hira-kanji';
        if (!state.quizQs.length) {
          const elig = isKanjiDir ? list.filter(isKanjiWord) : list;
          if (!elig.length) { app.innerHTML = '<div class="max-w-xl mx-auto space-y-3"><div class="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-3"><p class="text-sm font-medium text-slate-700">Bộ lọc hiện tại không có từ nào chứa Kanji.</p><button onclick="quizSetDir(\\'jp-vi\\')" class="px-4 h-10 rounded-xl bg-teal-600 text-white text-xs font-semibold">Chuyển sang Nhật → Việt</button></div>'+dirBar+'</div>' + subTabs; return; }
          initQuiz();
        }
        const readStyleBar = state.quizDir==='kanji-hira' ? '<div class="max-w-xs mx-auto grid grid-cols-2 gap-1 p-0.5 bg-slate-200/60 rounded-lg mt-2.5 text-xs"><button onclick="quizSetReadingStyle(\\'mcq\\')" class="h-8 rounded-md font-medium '+(state.quizReadingStyle==='mcq'?'bg-white text-teal-700':'text-slate-600')+'">4 đáp án</button><button onclick="quizSetReadingStyle(\\'type\\')" class="h-8 rounded-md font-medium '+(state.quizReadingStyle==='type'?'bg-white text-teal-700':'text-slate-600')+'">Tự gõ</button></div>' : '';
        if (state.quizIdx >= state.quizQs.length) { app.innerHTML = '<div class="max-w-lg mx-auto space-y-3"><div class="bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-4"><h2 class="text-xl font-bold">Hoàn thành: '+state.quizScore+'/'+state.quizQs.length+'</h2><div class="flex justify-center gap-2">'+(state.quizWrong.length?'<button onclick="quizRetryWrong()" class="px-4 h-11 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">Làm lại '+state.quizWrong.length+' câu sai</button>':'')+'<button onclick="quizRestart()" class="px-5 h-11 rounded-xl bg-teal-600 text-white text-sm font-medium">Làm bài mới</button></div></div>'+dirBar+readStyleBar+'</div>' + subTabs; return; }
        const q = state.quizQs[state.quizIdx], isL = state.quizDir==='listen-vi', isTypeHira = state.quizDir==='kanji-hira' && state.quizReadingStyle==='type';
        const doneQ = isTypeHira ? state.quizTypedState !== 'idle' : !!state.quizPicked;
        const prompt = isL||state.quizDir==='jp-vi'?q.t.kanji:state.quizDir==='vi-jp'?q.t.meaning:state.quizDir==='kanji-hira'?q.t.kanji:q.t.hira;
        const optTxt = (o) => isL||state.quizDir==='jp-vi'?o.meaning:state.quizDir==='vi-jp'?o.kanji+' ('+o.hira+')':state.quizDir==='kanji-hira'?o.hira:o.kanji;
        const cleanH = (q.t.hira||'').replace(/[（(][^）)]*[）)]|\\[[^\\]]*\\]/g,'').trim();
        const hintTxt = state.quizHintLevel===1 ? (cleanH.slice(0,1)+'...') : (state.quizHintLevel>=2 ? (cleanH.slice(0,Math.max(1,Math.ceil(cleanH.length/2)))+'...') : '');
        const answerArea = isTypeHira
          ? '<form onsubmit="event.preventDefault();'+(doneQ?'quizNext()':'quizCheckTyped()')+'" class="space-y-2">' +
              '<input id="quizTypeIn" value="'+esc(state.quizTyped)+'" '+(doneQ?'disabled':'')+' autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Gõ cách đọc bằng Hiragana..." class="w-full h-11 px-4 rounded-xl border bg-white border-slate-300 font-jp text-base sm:text-lg focus:outline-none focus:border-teal-500" />' +
              (hintTxt && !doneQ ? '<p class="text-xs text-teal-700 px-1">Gợi ý: <span class="font-jp font-semibold">'+esc(hintTxt)+'</span></p>' : '') +
              (!doneQ
                ? '<div class="grid grid-cols-3 gap-2"><button type="button" onclick="quizShowHint()" class="h-10 rounded-xl bg-slate-100 text-slate-700 text-xs font-medium">Gợi ý</button><button type="button" onclick="quizGiveUp()" class="h-10 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">Không nhớ</button><button type="submit" class="h-10 rounded-xl bg-teal-600 text-white text-sm font-semibold">Kiểm tra</button></div>'
                : '<div class="p-2.5 rounded-xl border '+(state.quizTypedState==='correct'?'bg-emerald-50 border-emerald-200 text-emerald-900':'bg-rose-50 border-rose-200 text-rose-900')+' space-y-0.5 text-sm"><p class="font-semibold">'+(state.quizTypedState==='correct'?'Chính xác!':'Đáp án đúng:')+' <span class="font-jp text-base font-bold ml-1">'+esc(q.t.hira)+'</span></p><p class="text-xs opacity-80">'+esc(q.t.meaning)+'</p></div>') +
            '</form>'
          : '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">'+q.opts.map((o)=>{ let cls='bg-white border-slate-200'; if (state.quizPicked) cls=o.id===q.t.id?'bg-emerald-50 border-emerald-500':(o.id===state.quizPicked?'bg-rose-50 border-rose-500':'bg-slate-50 text-slate-400'); return '<button onclick="quizAnswer(\\''+o.id+'\\')" class="min-h-[44px] px-3.5 py-2 rounded-xl border text-left text-sm font-medium '+cls+'">'+esc(optTxt(o))+'</button>'; }).join('')+'</div>';
        app.innerHTML = '<div class="max-w-xl mx-auto space-y-2"><div class="flex justify-between items-center gap-2 text-xs text-slate-600 tabular-nums px-1"><span>Câu '+(state.quizIdx+1)+'/'+state.quizQs.length+' · Điểm: <strong>'+state.quizScore+'</strong> · Streak: '+state.quizStreak+'</span>'+(doneQ?'<button onclick="quizNext()" class="px-3.5 h-8 rounded-lg bg-slate-900 text-white font-semibold">Câu tiếp →</button>':'')+'</div><div class="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 text-center">'+(isL&&!state.quizPicked?'<button onclick="speakWordById(\\''+q.t.id+'\\')" class="px-4 h-10 rounded-xl bg-sky-600 text-white text-sm font-medium">♪ Nghe từ</button> <button onclick="speakWordById(\\''+q.t.id+'\\',0.72)" class="px-3.5 h-10 rounded-xl bg-slate-100 text-sm">0.7x</button>':'<p class="'+(state.quizDir==='vi-jp'?'text-xl':'font-jp text-3xl sm:text-4xl')+' font-semibold">'+esc(prompt)+'</p>'+((isTypeHira&&!doneQ)?'<p class="mt-1.5 text-[11px] text-slate-400">Tự gõ cách đọc trước khi nghe phát âm</p>':'<button onclick="speakWordById(\\''+q.t.id+'\\')" class="mt-2 px-3.5 h-8 rounded-xl bg-sky-50 text-sky-700 text-xs font-medium">Phát âm</button>'))+'</div>'+answerArea+dirBar+readStyleBar+'</div>' + subTabs;
      } else if (state.mode === 'sentence') {
        const subTabs = '<div class="max-w-sm mx-auto grid grid-cols-2 gap-1 p-1 bg-slate-200/70 rounded-xl mt-4"><button onclick="setSentenceTab(\\'build\\')" class="h-9 rounded-lg text-xs font-semibold '+(state.sentenceTab==='build'?'bg-white text-slate-900':'text-slate-600')+'">Sắp xếp câu</button><button onclick="setSentenceTab(\\'cloze\\')" class="h-9 rounded-lg text-xs font-semibold '+(state.sentenceTab==='cloze'?'bg-white text-slate-900':'text-slate-600')+'">Điền chỗ trống</button></div>';
        if (state.sentenceTab === 'cloze') {
          if (!state.clQs.length) initCloze(); const q = state.clQs[state.clIdx]; if (!q) { app.innerHTML = '<div class="text-center p-8 text-sm text-slate-500">Hoàn thành hoặc không có câu phù hợp. <button onclick="clRestart()" class="underline">Làm lại</button></div>' + subTabs; return; }
          const styleBar = '<div class="flex flex-wrap items-center justify-center gap-2 mt-3"><div class="flex gap-1 p-0.5 bg-slate-200/60 rounded-lg flex-1 max-w-xs text-xs"><button onclick="clSetStyle(\\'mcq\\')" class="flex-1 h-8 rounded-md font-medium '+(state.clStyle==='mcq'?'bg-white text-teal-700':'text-slate-600')+'">4 đáp án</button><button onclick="clSetStyle(\\'type\\')" class="flex-1 h-8 rounded-md font-medium '+(state.clStyle==='type'?'bg-white text-teal-700':'text-slate-600')+'">Tự gõ</button></div><button onclick="clToggleVi()" class="h-8 px-2.5 rounded-lg border text-[11px] font-medium '+(state.clShowVi?'bg-white border-slate-200 text-slate-600':'bg-amber-50 border-amber-200 text-amber-800')+'">'+(state.clShowVi?'Ẩn nghĩa Việt':'Hiện nghĩa Việt')+'</button></div>';
          const ansDone = state.clStyle==='mcq' ? !!state.clPicked : state.clTypedState!=='idle';
          const blankHtml = ansDone ? '<span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">'+esc(q.ex.blankText)+'</span>' : '<span class="inline-block min-w-[60px] border-b-2 border-dashed border-teal-500 text-teal-600">（　）</span>';
          const bodyHtml = state.clStyle==='mcq'
            ? '<div class="grid grid-cols-2 gap-2">'+q.opts.map((o)=>{ let c='bg-white border-slate-200'; if (state.clPicked) c=o.id===q.ex.t.id?'bg-emerald-50 border-emerald-500':(o.id===state.clPicked?'bg-rose-50 border-rose-500':'bg-slate-50 text-slate-400'); return '<button onclick="clAnswer(\\''+o.id+'\\')" class="min-h-[50px] px-3 rounded-2xl border text-left font-jp text-lg '+c+'">'+esc(o.kanji)+'</button>'; }).join('')+'</div>'
            : '<input id="clIn" value="'+esc(state.clTyped)+'" '+(ansDone?'disabled':'')+' placeholder="Nhập Kanji hoặc Hiragana..." class="w-full h-12 px-4 rounded-2xl border border-slate-300 font-jp text-lg" />'+(!ansDone?'<button onclick="clCheckTyped()" class="w-full h-11 rounded-xl bg-teal-600 text-white text-sm font-medium mt-2">Kiểm tra</button>':'');
          app.innerHTML = '<div class="max-w-xl mx-auto space-y-2.5"><div class="flex justify-between items-center gap-2 text-xs text-slate-600 tabular-nums px-1"><span>Câu '+(state.clIdx+1)+'/'+state.clQs.length+' · Điểm: <strong>'+state.clScore+'</strong></span>'+(ansDone?'<button onclick="clNext()" class="px-3.5 h-8 rounded-lg bg-slate-900 text-white font-semibold">Câu tiếp →</button>':'')+'</div><div class="bg-white border border-slate-200 rounded-3xl p-5 space-y-2.5"><p class="font-jp text-xl">'+esc(q.ex.before)+blankHtml+esc(q.ex.after)+'</p>'+((state.clShowVi||ansDone)?'<p class="text-sm text-slate-600">'+esc(q.ex.vi)+'</p>':'<p class="text-xs italic text-slate-400">Đã ẩn nghĩa tiếng Việt — chọn theo ngữ cảnh câu</p>')+'</div>'+bodyHtml+styleBar+'</div>' + subTabs;
          return;
        }
        if (!state.sbDeck.length) initSentence(); const cur = state.sbDeck[state.sbIdx]; if (!cur) return;
        const diffBar = '<div class="flex flex-wrap items-center justify-center gap-2 mt-3"><div class="flex gap-1 p-0.5 bg-slate-200/60 rounded-lg flex-1 max-w-xs text-xs">'+[['easy','Dễ'],['medium','Vừa (+2 bẫy)'],['hard','Khó (+3 bẫy)']].map(([d,l])=>'<button onclick="sbSetDiff(\\''+d+'\\')" class="flex-1 h-8 rounded-md font-medium '+(state.sbDiff===d?'bg-white text-teal-700':'text-slate-600')+'">'+l+'</button>').join('')+'</div><button onclick="sbToggleVi()" class="h-8 px-2.5 rounded-lg border text-[11px] font-medium '+(state.sbShowVi?'bg-white border-slate-200 text-slate-700':'bg-amber-50 border-amber-200 text-amber-800')+'">'+(state.sbShowVi?'Ẩn nghĩa Việt':'Hiện nghĩa Việt')+'</button></div>';
        app.innerHTML = '<div class="max-w-2xl mx-auto space-y-2.5"><div class="flex items-center justify-between gap-2 text-xs text-slate-600 tabular-nums px-1"><span>Câu '+(state.sbIdx+1)+'/'+state.sbDeck.length+' · Cần '+cur.tokens.length+' thẻ</span><div class="flex gap-1.5"><button onclick="sbPrev()" class="px-2.5 h-8 rounded-lg bg-white border border-slate-200 text-slate-700 font-medium">Trước</button><button onclick="sbNext()" class="px-3 h-8 rounded-lg font-semibold '+(state.sbState==='correct'?'bg-emerald-600 text-white':'bg-white border border-slate-200 text-slate-700')+'">'+(state.sbState==='correct'?'Câu tiếp →':'Sau →')+'</button></div></div><div class="bg-white border border-slate-200 rounded-3xl p-5 space-y-3.5">'+(state.sbShowVi?'<h2 class="text-lg font-semibold">'+esc(cur.vi)+'</h2>':'<p class="text-sm italic text-slate-500 bg-slate-50 border border-dashed border-slate-200 rounded-xl px-3.5 py-2">Đã ẩn nghĩa tiếng Việt — tự sắp xếp theo cấu trúc tiếng Nhật</p>')+'<div class="min-h-[70px] p-3 rounded-2xl border-2 border-dashed flex flex-wrap gap-2 bg-slate-50">'+state.sbSel.map((t)=>'<button onclick="sbUnpick(\\''+t.uid+'\\')" class="px-3 h-10 rounded-xl border font-jp text-base '+((state.sbColorParticles&&t.p)?'bg-sky-50 border-sky-200 text-sky-800':'bg-white border-slate-200')+'">'+esc(t.text)+'</button>').join('')+'</div><div class="flex flex-wrap gap-2">'+state.sbBank.map((t)=>'<button onclick="sbPick(\\''+t.uid+'\\')" class="px-3 h-11 rounded-xl border font-jp text-base '+((state.sbColorParticles&&t.p)?'bg-sky-50 border-sky-200 text-sky-800':'bg-white border-slate-200')+'">'+esc(t.text)+'</button>').join('')+'</div>'+(state.sbState==='correct'?'<div class="p-3 rounded-xl bg-emerald-50 text-emerald-900 text-sm space-y-1"><p class="font-jp">'+esc(cur.jp)+'</p>'+(!state.sbShowVi?'<p class="text-xs text-emerald-800">'+esc(cur.vi)+'</p>':'')+'</div>':'')+(state.sbState==='wrong'?'<p class="text-xs text-rose-600">Chưa đúng thứ tự hoặc còn dính thẻ bẫy.</p>':'')+'<div class="grid grid-cols-2 gap-2">'+(state.sbState==='correct'?'<button onclick="sbNext()" class="h-11 rounded-xl bg-emerald-600 text-white text-sm font-medium col-span-2">Câu tiếp</button>':'<button onclick="sbShuffle()" class="h-11 rounded-xl bg-slate-100 text-sm font-medium">Trộn câu</button><button onclick="sbCheck()" class="h-11 rounded-xl bg-teal-600 text-white text-sm font-medium">Kiểm tra</button>')+'</div></div>'+diffBar+'</div>' + subTabs;
      } else if (state.mode === 'match') {
        if (!state.matchLeft.length) initMatch(); const done = state.matchDone.size === state.matchLeft.length;
        app.innerHTML = '<div class="max-w-3xl mx-auto space-y-3">'+(done?'<div class="bg-white border border-emerald-200 rounded-3xl p-8 text-center"><h2 class="text-xl font-bold mb-3">Hoàn thành!</h2><button onclick="resetMatch()" class="px-5 h-11 rounded-xl bg-teal-600 text-white text-sm font-medium">Chơi lại</button></div>':'<div class="grid grid-cols-2 gap-2.5"><div class="space-y-2">'+state.matchLeft.map((w)=>'<button onclick="tapMatchL(\\''+w.id+'\\')" class="w-full min-h-[60px] rounded-2xl border font-jp text-lg font-semibold '+(state.matchDone.has(w.id)?'bg-emerald-50 opacity-60':state.matchSelL===w.id?'bg-teal-50 border-teal-500':'bg-white border-slate-200')+'">'+esc(w.kanji)+'</button>').join('')+'</div><div class="space-y-2">'+state.matchRight.map((w)=>'<button onclick="tapMatchR(\\''+w.id+'\\')" class="w-full min-h-[60px] px-3 rounded-2xl border text-xs sm:text-sm font-medium '+(state.matchDone.has(w.id)?'bg-emerald-50 opacity-60':state.matchSelR===w.id?'bg-teal-50 border-teal-500':'bg-white border-slate-200')+'">'+esc(w.meaning)+'</button>').join('')+'</div></div>')+'<div class="flex justify-between items-center bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-sm tabular-nums"><span>Cặp: '+state.matchDone.size+'/6 · Lượt: '+state.matchMoves+'</span><button onclick="resetMatch()" class="px-3 h-9 rounded-lg bg-slate-100 text-xs font-medium">Đổi ván</button></div></div>';
      } else if (state.mode === 'memory') {
        if (!state.memCards.length) initMemory(); const done = state.memDone.size === Math.floor(state.memCards.length/2);
        app.innerHTML = '<div class="max-w-3xl mx-auto space-y-3">'+(done?'<div class="bg-white border border-emerald-200 rounded-3xl p-8 text-center"><h2 class="text-xl font-bold mb-3">Tìm đủ tất cả cặp thẻ!</h2><button onclick="memCfg('+state.memCount+',\\''+state.memMode+'\\')" class="px-5 h-11 rounded-xl bg-teal-600 text-white text-sm">Chơi lại</button></div>':'<div class="grid gap-2.5 '+(state.memCount===6?'grid-cols-3 sm:grid-cols-4':'grid-cols-4')+'">'+state.memCards.map((c)=>{ const up=state.memDone.has(c.pid)||state.memFlip.includes(c.uid); return '<button onclick="memTap(\\''+c.uid+'\\')" class="aspect-[4/4.2] rounded-2xl border p-2 flex items-center justify-center text-center '+(up?'bg-white border-teal-300':'bg-teal-600 text-white')+'">'+(up?'<span class="'+(c.jp?'font-jp text-lg font-semibold':'text-xs')+'">'+esc(c.lbl)+'</span>':'<span class="font-jp">二</span>')+'</button>'; }).join('')+'</div>')+'<div class="flex gap-2 justify-between items-center bg-white border border-slate-200 rounded-2xl p-2.5 text-xs"><div class="flex gap-1"><button onclick="memCfg(6,\\''+state.memMode+'\\')" class="px-2.5 h-8 rounded-lg '+(state.memCount===6?'bg-teal-600 text-white':'bg-slate-100')+'">6 cặp</button><button onclick="memCfg(8,\\''+state.memMode+'\\')" class="px-2.5 h-8 rounded-lg '+(state.memCount===8?'bg-teal-600 text-white':'bg-slate-100')+'">8 cặp</button></div><span>Lượt: '+state.memMoves+'</span></div></div>';
      } else {
        const visible = list.slice(0, state.listVisible), rem = Math.max(0, list.length - visible.length);
        app.innerHTML = '<div class="max-w-3xl mx-auto space-y-3"><button onclick="toggleReadAll()" class="h-11 px-4 rounded-xl text-sm font-medium '+(state.readingAll?'bg-rose-600 text-white':'bg-teal-600 text-white')+'">'+(state.readingAll?'⏸ Dừng đọc ('+state.readingIdx+'/'+list.length+')':'▶ Đọc cả danh sách ('+list.length+')')+'</button><div class="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">'+visible.map((w,i)=>'<div id="row-'+w.id+'" class="px-4 py-3 flex items-center justify-between gap-3 '+(state.readingId===w.id?'bg-teal-50':'')+'"><div><p><span class="text-xs text-slate-400 mr-2">'+(i+1)+'</span><span class="font-jp text-lg font-semibold">'+esc(w.kanji)+'</span> <span class="font-jp text-xs text-slate-500">'+esc(w.hira)+'</span></p><p class="text-sm text-slate-700">'+esc(w.meaning)+'</p></div><div class="flex gap-1 shrink-0"><button onclick="speakWordById(\\''+w.id+'\\')" class="w-9 h-9 rounded-lg bg-sky-50 text-sky-700 text-xs">♪</button><button onclick="toggleHard(\\''+w.id+'\\')" class="w-9 h-9 rounded-lg '+(hardSet.has(w.id)?'bg-amber-50 text-amber-500':'text-slate-300')+'">★</button><button onclick="toggleMaster(\\''+w.id+'\\')" class="w-9 h-9 rounded-lg '+(masteredSet.has(w.id)?'bg-emerald-50 text-emerald-600':'text-slate-300')+'">✓</button></div></div>').join('')+'</div>'+(rem>0?'<div class="flex gap-2 justify-center"><button onclick="listMore()" class="h-11 px-4 rounded-xl bg-white border border-slate-200 text-sm">Xem thêm '+Math.min(LIST_PAGE_SIZE,rem)+'</button><button onclick="listAll()" class="h-11 px-4 rounded-xl bg-slate-100 text-sm">Hiện tất cả</button></div>':'')+'</div>';
      }
    }

    document.getElementById('toggleFilterBtn').onclick = () => document.getElementById('filterPanel').classList.toggle('hidden');
    document.getElementById('brandBtn').onclick = () => window.setMode('home');
    const themeBtn = document.getElementById('themeToggleBtn');
    const syncThemeBtn = () => {
      const dark = document.documentElement.classList.contains('dark');
      themeBtn.textContent = dark ? '☀' : '☾';
      themeBtn.title = dark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';
    };
    syncThemeBtn();
    themeBtn.onclick = () => {
      const nextDark = document.documentElement.classList.toggle('dark');
      try { localStorage.setItem('jlpt-n2-theme-v1', nextDark ? 'dark' : 'light'); } catch (e) {}
      syncThemeBtn();
    };
    document.getElementById('searchInput').oninput = (e) => { state.query = e.target.value; state.listVisible = LIST_PAGE_SIZE; resetModeData(); render(); };
    document.getElementById('chapterSelect').onchange = (e) => { state.chapter = e.target.value === 'all' ? 'all' : Number(e.target.value); if (!state.multiLesson) state.lesson = 'all'; state.listVisible = LIST_PAGE_SIZE; resetModeData(); render(); };
    const backupFileEl = document.getElementById('backupFile');
    if (backupFileEl) backupFileEl.onchange = async (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return; e.target.value = '';
      const msg = document.getElementById('backupMsg');
      try {
        const p = JSON.parse(await f.text());
        if (!Array.isArray(p.hardIds) || !Array.isArray(p.masteredIds)) throw new Error('bad');
        hardSet.clear(); p.hardIds.forEach((id) => hardSet.add(id));
        masteredSet.clear(); p.masteredIds.forEach((id) => masteredSet.add(id)); saveProgress();
        if (p.srsMap && typeof p.srsMap === 'object') { srsMap = p.srsMap; saveSrs(); }
        if (p.errorBook && p.errorBook.entries && typeof p.errorBook.entries === 'object') { errorBook = { entries: p.errorBook.entries, graduatedCount: Number(p.errorBook.graduatedCount) || 0 }; saveErr(); }
        if (p.dailyStats && typeof p.dailyStats === 'object') { daily = p.dailyStats; saveDaily(); }
        if (msg) msg.textContent = 'Đã khôi phục ' + masteredSet.size + ' đã thuộc, ' + Object.keys(errorBook.entries).length + ' sổ lỗi!';
        render();
      } catch (err) { if (msg) { msg.className='text-[11px] text-rose-600 font-medium'; msg.textContent='File JSON không hợp lệ.'; } }
    };
    resetModeData();
    render();
  </script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'kaze-academy-n2.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
