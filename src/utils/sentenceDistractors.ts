import { VocabItem } from '../types';
import { shuffleArray } from '../data/vocabData';

export interface DistractorOption {
  uid: string;
  text: string;
  isCorrect: boolean;
  trapLabel?: string; // shown only after answering
}

export interface SentenceCandidate {
  uid: string;
  target: VocabItem;
  jp: string;
  vi: string;
  masked: { before: string; blankText: string; after: string } | null;
}

// Ordered minimal-pair Vietnamese rules: polarity, tense/time, direction, degree, subject
const VI_SWAP_RULES: { pattern: RegExp; replace: string; tag: string }[] = [
  // Negation / polarity flips
  { pattern: /\bkhông thể\b/i, replace: 'có thể', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /\bcó thể\b/i, replace: 'không thể', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /\bkhông được\b/i, replace: 'được phép', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /\bkhông còn\b/i, replace: 'vẫn còn', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /\bvẫn còn\b/i, replace: 'không còn', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /\bkhông cần\b/i, replace: 'nhất thiết phải', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /\bphải\b/i, replace: 'không cần phải', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /\bsẽ không\b/i, replace: 'sẽ', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /\bchưa từng\b/i, replace: 'đã từng', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /\bđã từng\b/i, replace: 'chưa từng', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /\bchưa\b/i, replace: 'đã', tag: 'Đổi thì / phủ định' },
  { pattern: /\bkhông\b/i, replace: 'rất', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /\bchẳng\b/i, replace: 'thường', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /\bđồng ý\b/i, replace: 'phản đối', tag: 'Đổi sắc thái nghĩa' },
  { pattern: /\bphản đối\b/i, replace: 'đồng ý', tag: 'Đổi sắc thái nghĩa' },
  { pattern: /\bthành công\b/i, replace: 'thất bại', tag: 'Đổi sắc thái nghĩa' },
  { pattern: /\bthất bại\b/i, replace: 'thành công', tag: 'Đổi sắc thái nghĩa' },
  { pattern: /\bcho phép\b/i, replace: 'cấm', tag: 'Đổi sắc thái nghĩa' },
  { pattern: /\bđã\b/i, replace: 'chưa', tag: 'Đổi thì / phủ định' },
  { pattern: /\bsẽ\b/i, replace: 'đã', tag: 'Đổi thời gian / thì' },
  { pattern: /\bđang\b/i, replace: 'đã', tag: 'Đổi thời gian / thì' },

  // Time & sequence shifts
  { pattern: /\bhôm nay\b/i, replace: 'hôm qua', tag: 'Đổi mốc thời gian' },
  { pattern: /\bhôm qua\b/i, replace: 'ngày mai', tag: 'Đổi mốc thời gian' },
  { pattern: /\bngày mai\b/i, replace: 'hôm qua', tag: 'Đổi mốc thời gian' },
  { pattern: /\btuần này\b/i, replace: 'tuần trước', tag: 'Đổi mốc thời gian' },
  { pattern: /\btuần trước\b/i, replace: 'tuần sau', tag: 'Đổi mốc thời gian' },
  { pattern: /\btuần sau\b/i, replace: 'tuần trước', tag: 'Đổi mốc thời gian' },
  { pattern: /\btháng này\b/i, replace: 'tháng sau', tag: 'Đổi mốc thời gian' },
  { pattern: /\btháng trước\b/i, replace: 'tháng sau', tag: 'Đổi mốc thời gian' },
  { pattern: /\bnăm nay\b/i, replace: 'năm ngoái', tag: 'Đổi mốc thời gian' },
  { pattern: /\bnăm ngoái\b/i, replace: 'năm sau', tag: 'Đổi mốc thời gian' },
  { pattern: /\btrước khi\b/i, replace: 'sau khi', tag: 'Đổi trình tự' },
  { pattern: /\bsau khi\b/i, replace: 'trước khi', tag: 'Đổi trình tự' },
  { pattern: /\bsáng nay\b/i, replace: 'tối qua', tag: 'Đổi mốc thời gian' },
  { pattern: /\bbuổi sáng\b/i, replace: 'buổi tối', tag: 'Đổi mốc thời gian' },
  { pattern: /\bbuổi tối\b/i, replace: 'buổi sáng', tag: 'Đổi mốc thời gian' },
  { pattern: /\bmỗi ngày\b/i, replace: 'mỗi tuần', tag: 'Đổi tần suất' },
  { pattern: /\bluôn luôn\b/i, replace: 'hiếm khi', tag: 'Đổi tần suất' },
  { pattern: /\bthường xuyên\b/i, replace: 'hiếm khi', tag: 'Đổi tần suất' },

  // Quantity / adjective / direction shifts
  { pattern: /\bnhiều\b/i, replace: 'ít', tag: 'Đổi mức độ / số lượng' },
  { pattern: /\bít\b/i, replace: 'nhiều', tag: 'Đổi mức độ / số lượng' },
  { pattern: /\btăng\b/i, replace: 'giảm', tag: 'Đổi chiều hướng' },
  { pattern: /\bgiảm\b/i, replace: 'tăng', tag: 'Đổi chiều hướng' },
  { pattern: /\bcao\b/i, replace: 'thấp', tag: 'Đổi mức độ' },
  { pattern: /\bthấp\b/i, replace: 'cao', tag: 'Đổi mức độ' },
  { pattern: /\blớn\b/i, replace: 'nhỏ', tag: 'Đổi mức độ' },
  { pattern: /\bnhỏ\b/i, replace: 'lớn', tag: 'Đổi mức độ' },
  { pattern: /\bnhanh\b/i, replace: 'chậm', tag: 'Đổi mức độ' },
  { pattern: /\bchậm\b/i, replace: 'nhanh', tag: 'Đổi mức độ' },
  { pattern: /\bsớm\b/i, replace: 'muộn', tag: 'Đổi thời điểm' },
  { pattern: /\bmuộn\b/i, replace: 'sớm', tag: 'Đổi thời điểm' },
  { pattern: /\bdễ\b/i, replace: 'khó', tag: 'Đổi tính chất' },
  { pattern: /\bkhó\b/i, replace: 'dễ', tag: 'Đổi tính chất' },
  { pattern: /\btốt\b/i, replace: 'tệ', tag: 'Đổi đánh giá' },
  { pattern: /\bxấu\b/i, replace: 'tốt', tag: 'Đổi đánh giá' },
  { pattern: /\bmới\b/i, replace: 'cũ', tag: 'Đổi tính chất' },
  { pattern: /\bbắt đầu\b/i, replace: 'kết thúc', tag: 'Đổi hành động' },
  { pattern: /\bkết thúc\b/i, replace: 'bắt đầu', tag: 'Đổi hành động' },
  { pattern: /\bmở\b/i, replace: 'đóng', tag: 'Đổi hành động' },
  { pattern: /\bđóng\b/i, replace: 'mở', tag: 'Đổi hành động' },
  { pattern: /\btrước\b/i, replace: 'sau', tag: 'Đổi vị trí / trình tự' },
  { pattern: /\bsau\b/i, replace: 'trước', tag: 'Đổi vị trí / trình tự' },
  { pattern: /\btrong\b/i, replace: 'ngoài', tag: 'Đổi vị trí' },
  { pattern: /\bxem xét\b/i, replace: 'từ chối', tag: 'Đổi hành động' },
  { pattern: /\bmua\b/i, replace: 'bán', tag: 'Đổi hành động' },
  { pattern: /\bnhận\b/i, replace: 'gửi', tag: 'Đổi hành động' },
  { pattern: /\bgửi\b/i, replace: 'nhận', tag: 'Đổi hành động' },
  { pattern: /\bxa\b/i, replace: 'gần', tag: 'Đổi khoảng cách' },
  { pattern: /\bgần\b/i, replace: 'xa', tag: 'Đổi khoảng cách' },
  { pattern: /\brất\b/i, replace: 'không mấy', tag: 'Đổi mức độ' },
  { pattern: /\bhoàn toàn\b/i, replace: 'một phần', tag: 'Đổi mức độ' },
  { pattern: /\btất cả\b/i, replace: 'một số', tag: 'Đổi số lượng' },
  { pattern: /\bchỉ\b/i, replace: 'hầu hết', tag: 'Đổi phạm vi' },
  { pattern: /\bgiúp\b/i, replace: 'cản trở', tag: 'Đổi sắc thái nghĩa' },
  { pattern: /\bgiữ\b/i, replace: 'bỏ', tag: 'Đổi hành động' },
  { pattern: /\bchọn\b/i, replace: 'bỏ qua', tag: 'Đổi hành động' },
  { pattern: /\btiếp tục\b/i, replace: 'dừng', tag: 'Đổi hành động' },
  { pattern: /\bdừng\b/i, replace: 'tiếp tục', tag: 'Đổi hành động' },
  { pattern: /\bcó\b/i, replace: 'không có', tag: 'Đổi khẳng định / phủ định' },

  // Subject shifts
  { pattern: /\btôi\b/i, replace: 'anh ấy', tag: 'Đổi chủ thể' },
  { pattern: /\banh ấy\b/i, replace: 'tôi', tag: 'Đổi chủ thể' },
  { pattern: /\bcô ấy\b/i, replace: 'tôi', tag: 'Đổi chủ thể' },
  { pattern: /\bchúng tôi\b/i, replace: 'họ', tag: 'Đổi chủ thể' },
  { pattern: /\bmọi người\b/i, replace: 'chỉ riêng tôi', tag: 'Đổi chủ thể' },
];

// Minimal-pair Japanese sentence mutations (polarity, tense, particles)
const JP_SWAP_RULES: { pattern: RegExp; replace: string; tag: string }[] = [
  { pattern: /ませんでした/, replace: 'ました', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /ました/, replace: 'ませんでした', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /ません/, replace: 'ます', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /ます/, replace: 'ません', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /ていません/, replace: 'ています', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /ています/, replace: 'ていません', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /ていました/, replace: 'ています', tag: 'Đổi thì quá khứ / hiện tại' },
  { pattern: /ていない/, replace: 'ている', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /ている/, replace: 'ていない', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /ていた/, replace: 'ている', tag: 'Đổi thì quá khứ / hiện tại' },
  { pattern: /ではありません/, replace: 'です', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /ではない/, replace: 'だ', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /できない/, replace: 'できる', tag: 'Đổi khả năng' },
  { pattern: /できる/, replace: 'できない', tag: 'Đổi khả năng' },
  { pattern: /できなかった/, replace: 'できた', tag: 'Đổi khả năng' },
  { pattern: /なかった/, replace: 'た', tag: 'Đổi khẳng định / phủ định' },
  { pattern: /かもしれない/, replace: 'に違いない', tag: 'Đổi sắc thái dự đoán' },
  { pattern: /に違いない/, replace: 'かもしれない', tag: 'Đổi sắc thái dự đoán' },
  { pattern: /ように/, replace: 'ために', tag: 'Đổi cấu trúc mục đích' },
  { pattern: /ために/, replace: 'ように', tag: 'Đổi cấu trúc mục đích' },
  { pattern: /のに/, replace: 'ので', tag: 'Đổi liên từ' },
  { pattern: /ので/, replace: 'のに', tag: 'Đổi liên từ' },
  { pattern: /前に/, replace: '後に', tag: 'Đổi trình tự' },
  { pattern: /後に/, replace: '前に', tag: 'Đổi trình tự' },
  { pattern: /しか/, replace: 'だけ', tag: 'Đổi trợ từ giới hạn' },
  { pattern: /だけ/, replace: 'しか', tag: 'Đổi trợ từ giới hạn' },
  { pattern: /から/, replace: 'まで', tag: 'Đổi giới hạn' },
  { pattern: /まで/, replace: 'から', tag: 'Đổi giới hạn' },
  { pattern: /より/, replace: 'ほど', tag: 'Đổi so sánh' },
  { pattern: /とても/, replace: 'あまり', tag: 'Đổi phó từ mức độ' },
  { pattern: /必ず/, replace: 'あまり', tag: 'Đổi phó từ' },
  { pattern: /もう/, replace: 'まだ', tag: 'Đổi trạng thái' },
  { pattern: /まだ/, replace: 'もう', tag: 'Đổi trạng thái' },
  { pattern: /よく/, replace: 'ほとんど', tag: 'Đổi tần suất' },
  { pattern: /は/, replace: 'が', tag: 'Đổi trợ từ は / が' },
  { pattern: /が/, replace: 'は', tag: 'Đổi trợ từ が / は' },
  { pattern: /に/, replace: 'で', tag: 'Đổi trợ từ に / で' },
  { pattern: /で/, replace: 'に', tag: 'Đổi trợ từ で / に' },
  { pattern: /を/, replace: 'に', tag: 'Đổi trợ từ を / に' },
  { pattern: /へ/, replace: 'から', tag: 'Đổi trợ từ へ / から' },
  { pattern: /と/, replace: 'や', tag: 'Đổi trợ từ と / や' },
  { pattern: /も/, replace: 'は', tag: 'Đổi trợ từ も / は' },
];

function applyCaseMatch(original: string, replacement: string): string {
  if (!original) return replacement;
  const first = original[0];
  if (first === first.toUpperCase() && first !== first.toLowerCase()) {
    return replacement[0].toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

function swapSinglePhrase(sentence: string, pattern: RegExp, replacement: string): string | null {
  const m = sentence.match(pattern);
  if (!m || m.index === undefined) return null;
  const rep = applyCaseMatch(m[0], replacement);
  const mutated = sentence.slice(0, m.index) + rep + sentence.slice(m.index + m[0].length);
  return mutated === sentence ? null : mutated;
}

function cleanMeaningPart(raw: string): string {
  return raw
    .split(/[,;/]/)[0]
    .replace(/\([^)]*\)/g, '')
    .trim();
}

function tokenSetVi(s: string): Set<string> {
  return new Set(
    s
      .toLowerCase()
      .replace(/[.,!?;:"'()]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 2)
  );
}

export function generateViSentenceDistractors(
  entry: SentenceCandidate,
  allEntries: SentenceCandidate[],
  allWords: VocabItem[]
): DistractorOption[] {
  const correctVi = entry.vi.trim();
  const distractors: { text: string; tag: string }[] = [];
  const used = new Set<string>([correctVi.toLowerCase()]);

  const tryAdd = (text: string, tag: string) => {
    const clean = text.trim();
    const key = clean.toLowerCase();
    if (!clean || used.has(key) || clean.length < 4) return false;
    used.add(key);
    distractors.push({ text: clean, tag });
    return true;
  };

  // 1) Minimal-pair Vietnamese mutations (polarity, tense, time, direction, subject)
  const shuffledRules = shuffleArray(VI_SWAP_RULES);
  const usedTags = new Set<string>();
  // Pass A: distinct mutation types first so options feel natural & varied
  for (const rule of shuffledRules) {
    if (distractors.length >= 3) break;
    if (usedTags.has(rule.tag)) continue;
    const mutated = swapSinglePhrase(correctVi, rule.pattern, rule.replace);
    if (mutated && tryAdd(mutated, rule.tag)) {
      usedTags.add(rule.tag);
    }
  }
  // Pass B: allow same tag if still < 3
  if (distractors.length < 3) {
    for (const rule of shuffledRules) {
      if (distractors.length >= 3) break;
      const mutated = swapSinglePhrase(correctVi, rule.pattern, rule.replace);
      if (mutated) tryAdd(mutated, rule.tag);
    }
  }

  // 2) Replace the target word's Vietnamese meaning inside the sentence with a same-lesson/POS word
  if (distractors.length < 3) {
    const baseMeaning = cleanMeaningPart(entry.target.meaning);
    if (baseMeaning.length >= 2) {
      const escaped = baseMeaning.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`(?<=^|[\\s,.;:("'])${escaped}(?=$|[\\s,.;:)"'])`, 'i');
      if (re.test(correctVi)) {
        const siblings = shuffleArray(
          allWords.filter(
            (w) =>
              w.id !== entry.target.id &&
              w.pos === entry.target.pos &&
              cleanMeaningPart(w.meaning).length >= 2
          )
        );
        for (const sib of siblings) {
          if (distractors.length >= 3) break;
          const alt = cleanMeaningPart(sib.meaning).toLowerCase();
          if (alt === baseMeaning.toLowerCase()) continue;
          const mutated = swapSinglePhrase(correctVi, re, alt);
          if (mutated) tryAdd(mutated, 'Đổi từ khóa chính');
        }
      }
    }
  }

  // 3) Smart fallback: closest real sentences (same lesson + shared words + similar length)
  if (distractors.length < 3) {
    const cTokens = tokenSetVi(correctVi);
    const scored = allEntries
      .filter((c) => c.uid !== entry.uid && !used.has(c.vi.trim().toLowerCase()))
      .map((c) => {
        let score = 0;
        if (c.target.lesson === entry.target.lesson) score += 4;
        else if (c.target.chapter && c.target.chapter === entry.target.chapter) score += 2;
        if (c.target.pos === entry.target.pos) score += 2;
        const lenDiff = Math.abs(c.vi.length - correctVi.length);
        score += Math.max(0, 3 - Math.floor(lenDiff / 12));
        for (const t of tokenSetVi(c.vi)) {
          if (cTokens.has(t)) score += 1.5;
        }
        return { item: c, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);

    for (const s of shuffleArray(scored)) {
      if (distractors.length >= 3) break;
      tryAdd(s.item.vi, 'Câu cùng chủ đề');
    }
  }

  const options: DistractorOption[] = [
    { uid: `${entry.uid}-ok`, text: correctVi, isCorrect: true },
    ...distractors.slice(0, 3).map((d, i) => ({
      uid: `${entry.uid}-d${i}`,
      text: d.text,
      isCorrect: false,
      trapLabel: d.tag,
    })),
  ];
  return shuffleArray(options);
}

export function generateJpSentenceDistractors(
  entry: SentenceCandidate,
  allEntries: SentenceCandidate[],
  allWords: VocabItem[]
): DistractorOption[] {
  const correctJp = entry.jp.trim();
  const distractors: { text: string; tag: string }[] = [];
  const used = new Set<string>([correctJp]);

  const tryAdd = (text: string, tag: string) => {
    const clean = text.trim();
    if (!clean || used.has(clean)) return false;
    used.add(clean);
    distractors.push({ text: clean, tag });
    return true;
  };

  // 1) Swap target word inside sentence with another word of same POS (very realistic JLPT trap!)
  if (entry.masked && entry.masked.blankText) {
    const siblings = shuffleArray(
      allWords.filter(
        (w) =>
          w.id !== entry.target.id &&
          w.kanji !== entry.target.kanji &&
          w.pos === entry.target.pos &&
          w.kanji.length >= 1 &&
          w.kanji.length <= entry.masked!.blankText.length + 2
      )
    );
    const sameLessonFirst = [
      ...siblings.filter((w) => w.lesson === entry.target.lesson),
      ...siblings.filter((w) => w.lesson !== entry.target.lesson),
    ];
    if (sameLessonFirst[0]) {
      const candidate =
        entry.masked.before + sameLessonFirst[0].kanji + entry.masked.after;
      tryAdd(candidate, 'Đổi từ trọng tâm');
    }
  }

  // 2) Minimal-pair Japanese grammar/tense/particle swaps
  const shuffledRules = shuffleArray(JP_SWAP_RULES);
  const usedTags = new Set<string>();
  for (const rule of shuffledRules) {
    if (distractors.length >= 3) break;
    if (usedTags.has(rule.tag)) continue;
    const mutated = swapSinglePhrase(correctJp, rule.pattern, rule.replace);
    if (mutated && tryAdd(mutated, rule.tag)) {
      usedTags.add(rule.tag);
    }
  }
  if (distractors.length < 3) {
    for (const rule of shuffledRules) {
      if (distractors.length >= 3) break;
      const mutated = swapSinglePhrase(correctJp, rule.pattern, rule.replace);
      if (mutated) tryAdd(mutated, rule.tag);
    }
  }

  // 3) Closest real Japanese sentences fallback
  if (distractors.length < 3) {
    const scored = allEntries
      .filter((c) => c.uid !== entry.uid && !used.has(c.jp.trim()))
      .map((c) => {
        let score = 0;
        if (c.target.lesson === entry.target.lesson) score += 3;
        score += Math.max(0, 3 - Math.floor(Math.abs(c.jp.length - correctJp.length) / 6));
        return { item: c, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    for (const s of shuffleArray(scored)) {
      if (distractors.length >= 3) break;
      tryAdd(s.item.jp, 'Câu gần độ dài');
    }
  }

  const options: DistractorOption[] = [
    { uid: `${entry.uid}-ok`, text: correctJp, isCorrect: true },
    ...distractors.slice(0, 3).map((d, i) => ({
      uid: `${entry.uid}-d${i}`,
      text: d.text,
      isCorrect: false,
      trapLabel: d.tag,
    })),
  ];
  return shuffleArray(options);
}
