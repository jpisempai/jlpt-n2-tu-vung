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

interface SafeSwapRule {
  pattern: RegExp;
  replace: string;
  tag: string;
  // Optional guard against tense / double-negation / idiom collisions
  guard?: (sentence: string, match: RegExpMatchArray) => boolean;
}

const VI_BOUNDARY_L = '(?<![\\p{L}\\p{N}])';
const VI_BOUNDARY_R = '(?![\\p{L}\\p{N}])';
const viPhrase = (phrase: string) =>
  new RegExp(`${VI_BOUNDARY_L}${phrase}${VI_BOUNDARY_R}`, 'iu');

const hasFutureVi = (s: string) =>
  viPhrase('(?:sẽ|sắp|ngày mai|tuần sau|tháng sau|năm sau)').test(s);
const hasPastVi = (s: string) =>
  viPhrase('(?:đã|hôm qua|tối qua|tuần trước|tháng trước|năm ngoái|rồi)').test(s);

// Strictly safe, unambiguous Vietnamese minimal-pair rules.
// Ordered longest / most-specific first; NEVER matches inside compounds or creates nonsense.
const VI_SAFE_RULES: SafeSwapRule[] = [
  // Multi-word polarity / modal flips (always grammatical in natural Vietnamese)
  {
    pattern: viPhrase('không được phép'),
    replace: 'được phép',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: viPhrase('không cần phải'),
    replace: 'cần phải',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: viPhrase('không đồng ý'),
    replace: 'đồng ý',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: viPhrase('không chấp nhận'),
    replace: 'chấp nhận',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: viPhrase('không cho phép'),
    replace: 'cho phép',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: viPhrase('không thể'),
    replace: 'có thể',
    tag: 'Đổi khẳng định / phủ định',
    guard: (s) => !viPhrase('không thể không').test(s),
  },
  {
    pattern: viPhrase('có thể'),
    replace: 'không thể',
    tag: 'Đổi khẳng định / phủ định',
    guard: (s) =>
      !viPhrase('không có thể|có thể là').test(s) && !s.trim().endsWith('?'),
  },
  {
    pattern: viPhrase('không còn'),
    replace: 'vẫn còn',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: viPhrase('vẫn còn'),
    replace: 'không còn',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: viPhrase('chưa từng'),
    replace: 'đã từng',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: viPhrase('đã từng'),
    replace: 'chưa từng',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: viPhrase('không muốn'),
    replace: 'muốn',
    tag: 'Đổi khẳng định / phủ định',
    guard: (s) => !viPhrase('(?:chứ|hay) không muốn').test(s),
  },
  {
    pattern: viPhrase('không nên'),
    replace: 'nên',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: viPhrase('không thích'),
    replace: 'thích',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: viPhrase('không hiểu'),
    replace: 'đã hiểu',
    tag: 'Đổi khẳng định / phủ định',
    guard: (s) => !viPhrase('không hiểu (?:sao|tại sao|làm sao|vì sao)').test(s),
  },
  {
    pattern: viPhrase('không nhớ'),
    replace: 'vẫn nhớ',
    tag: 'Đổi khẳng định / phủ định',
    guard: (s) => !viPhrase('không nhớ rõ|không nhớ là').test(s),
  },
  {
    pattern: viPhrase('không biết'),
    replace: 'đã biết',
    tag: 'Đổi khẳng định / phủ định',
    guard: (s) =>
      !viPhrase(
        'không biết (?:bao nhiêu|mấy|tại sao|làm sao|vì sao|cách nào|là gì|chừng nào|liệu)'
      ).test(s),
  },
  {
    pattern: viPhrase('sẽ không'),
    replace: 'sẽ',
    tag: 'Đổi khẳng định / phủ định',
    guard: (s) => !viPhrase('sẽ không (?:nói gì|làm gì|biết gì|bao giờ)').test(s),
  },
  {
    pattern: viPhrase('đã không'),
    replace: 'đã',
    tag: 'Đổi khẳng định / phủ định',
    guard: (s) =>
      !viPhrase('đã không (?:nói gì|làm gì|biết gì|thấy gì|nghe gì|ăn gì|đi đâu|hiểu gì|có gì)').test(s),
  },

  // Safe time & sequence shifts (with tense consistency guards)
  {
    pattern: viPhrase('trước khi'),
    replace: 'sau khi',
    tag: 'Đổi trình tự thời gian',
  },
  {
    pattern: viPhrase('sau khi'),
    replace: 'trước khi',
    tag: 'Đổi trình tự thời gian',
  },
  {
    pattern: viPhrase('buổi sáng'),
    replace: 'buổi tối',
    tag: 'Đổi mốc thời gian',
  },
  {
    pattern: viPhrase('buổi tối'),
    replace: 'buổi sáng',
    tag: 'Đổi mốc thời gian',
  },
  {
    pattern: viPhrase('tuần này'),
    replace: 'tuần sau',
    tag: 'Đổi mốc thời gian',
    guard: (s) => !hasPastVi(s),
  },
  {
    pattern: viPhrase('tuần trước'),
    replace: 'tuần này',
    tag: 'Đổi mốc thời gian',
    guard: (s) => !hasFutureVi(s),
  },
  {
    pattern: viPhrase('tháng trước'),
    replace: 'tháng này',
    tag: 'Đổi mốc thời gian',
    guard: (s) => !hasFutureVi(s),
  },
  {
    pattern: viPhrase('năm ngoái'),
    replace: 'năm nay',
    tag: 'Đổi mốc thời gian',
    guard: (s) => !hasFutureVi(s),
  },
  {
    pattern: viPhrase('sáng nay'),
    replace: 'tối qua',
    tag: 'Đổi mốc thời gian',
    guard: (s) => !hasFutureVi(s),
  },
  {
    pattern: viPhrase('mỗi ngày'),
    replace: 'mỗi tuần',
    tag: 'Đổi tần suất',
  },
  {
    pattern: viPhrase('mỗi tuần'),
    replace: 'mỗi tháng',
    tag: 'Đổi tần suất',
  },
  {
    pattern: viPhrase('mỗi tháng'),
    replace: 'mỗi năm',
    tag: 'Đổi tần suất',
  },
  {
    pattern: viPhrase('thường xuyên'),
    replace: 'hiếm khi',
    tag: 'Đổi tần suất',
  },
  {
    pattern: viPhrase('luôn luôn'),
    replace: 'hiếm khi',
    tag: 'Đổi tần suất',
  },

  // Safe multi-word semantic opposites (no broken Vietnamese compounds)
  {
    pattern: viPhrase('tăng giá'),
    replace: 'giảm giá',
    tag: 'Đổi chiều hướng',
  },
  {
    pattern: viPhrase('giảm giá'),
    replace: 'tăng giá',
    tag: 'Đổi chiều hướng',
  },
  {
    pattern: viPhrase('tăng cân'),
    replace: 'giảm cân',
    tag: 'Đổi chiều hướng',
  },
  {
    pattern: viPhrase('giảm cân'),
    replace: 'tăng cân',
    tag: 'Đổi chiều hướng',
  },
  {
    pattern: viPhrase('mở cửa'),
    replace: 'đóng cửa',
    tag: 'Đổi hành động',
    guard: (s) => !viPhrase('mở cửa sổ').test(s),
  },
  {
    pattern: viPhrase('đóng cửa'),
    replace: 'mở cửa',
    tag: 'Đổi hành động',
  },
  {
    pattern: viPhrase('bật đèn'),
    replace: 'tắt đèn',
    tag: 'Đổi hành động',
  },
  {
    pattern: viPhrase('tắt đèn'),
    replace: 'bật đèn',
    tag: 'Đổi hành động',
  },
  {
    pattern: viPhrase('bên trong'),
    replace: 'bên ngoài',
    tag: 'Đổi vị trí',
  },
  {
    pattern: viPhrase('bên ngoài'),
    replace: 'bên trong',
    tag: 'Đổi vị trí',
  },
  {
    pattern: viPhrase('bên trái'),
    replace: 'bên phải',
    tag: 'Đổi vị trí',
  },
  {
    pattern: viPhrase('bên phải'),
    replace: 'bên trái',
    tag: 'Đổi vị trí',
  },
  {
    pattern: viPhrase('phía trước'),
    replace: 'phía sau',
    tag: 'Đổi vị trí',
  },
  {
    pattern: viPhrase('phía sau'),
    replace: 'phía trước',
    tag: 'Đổi vị trí',
  },
  {
    pattern: viPhrase('đồng ý với'),
    replace: 'phản đối',
    tag: 'Đổi sắc thái nghĩa',
    guard: (s) => !viPhrase('(?:không|chưa) đồng ý').test(s),
  },
  {
    pattern: viPhrase('đồng ý'),
    replace: 'phản đối',
    tag: 'Đổi sắc thái nghĩa',
    guard: (s) => !viPhrase('(?:không|chưa) đồng ý').test(s),
  },
  {
    pattern: viPhrase('phản đối'),
    replace: 'đồng ý',
    tag: 'Đổi sắc thái nghĩa',
    guard: (s) => !viPhrase('(?:không|chưa) phản đối').test(s),
  },
  {
    pattern: viPhrase('thành công'),
    replace: 'thất bại',
    tag: 'Đổi sắc thái nghĩa',
    guard: (s) => !viPhrase('(?:không|chưa) thành công').test(s),
  },
  {
    pattern: viPhrase('thất bại'),
    replace: 'thành công',
    tag: 'Đổi sắc thái nghĩa',
    guard: (s) => !viPhrase('(?:không|chưa) thất bại').test(s),
  },
  {
    pattern: viPhrase('từ chối'),
    replace: 'chấp nhận',
    tag: 'Đổi hành động',
    guard: (s) => !viPhrase('(?:không|chưa) từ chối').test(s),
  },
  {
    pattern: viPhrase('chấp nhận'),
    replace: 'từ chối',
    tag: 'Đổi hành động',
    guard: (s) => !viPhrase('(?:không|chưa) chấp nhận').test(s),
  },

  // Safe subject swaps (with basic gender consistency guards)
  {
    pattern: viPhrase('anh ấy'),
    replace: 'cô ấy',
    tag: 'Đổi chủ thể',
    guard: (s) => !viPhrase('(?:cô ấy|bạn trai|chồng|ông|bố|anh trai|em trai|đàn ông)').test(s),
  },
  {
    pattern: viPhrase('cô ấy'),
    replace: 'anh ấy',
    tag: 'Đổi chủ thể',
    guard: (s) => !viPhrase('(?:anh ấy|bạn gái|vợ|bà|mẹ|chị gái|em gái|phụ nữ)').test(s),
  },
  {
    pattern: viPhrase('bố tôi'),
    replace: 'mẹ tôi',
    tag: 'Đổi chủ thể',
    guard: (s) => !viPhrase('(?:mẹ tôi|ông|chú|bác)').test(s),
  },
  {
    pattern: viPhrase('mẹ tôi'),
    replace: 'bố tôi',
    tag: 'Đổi chủ thể',
    guard: (s) => !viPhrase('(?:bố tôi|bà|dì|cô)').test(s),
  },
  {
    pattern: viPhrase('anh trai tôi'),
    replace: 'em trai tôi',
    tag: 'Đổi chủ thể',
    guard: (s) => !viPhrase('em trai tôi').test(s),
  },
  {
    pattern: viPhrase('chị gái tôi'),
    replace: 'em gái tôi',
    tag: 'Đổi chủ thể',
    guard: (s) => !viPhrase('em gái tôi').test(s),
  },
];

// Strictly safe Japanese minimal-pair rules: ONLY clause/sentence endings, unambiguous nouns, or numbers.
// NO blind single-kana particle swaps (は/が/に/で/を/へ/と/も) and NO ungrammatical grammar swaps!
const JP_SAFE_RULES: SafeSwapRule[] = [
  {
    pattern: /ていませんでした([。！？!?]?)$/,
    replace: 'ていました$1',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: /ていました([。！？!?]?)$/,
    replace: 'ていませんでした$1',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: /ていません([。！？!?]?)$/,
    replace: 'ています$1',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: /ています([。！？!?]?)$/,
    replace: 'ていません$1',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: /ていなかった([。！？!?]?)$/,
    replace: 'ていた$1',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: /ていない([。！？!?]?)$/,
    replace: 'ている$1',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: /ている([。！？!?]?)$/,
    replace: 'ていない$1',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: /ませんでした([。！？!?]?)$/,
    replace: 'ました$1',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: /ました([。！？!?]?)$/,
    replace: 'ませんでした$1',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: /できませんでした([。！？!?]?)$/,
    replace: 'できました$1',
    tag: 'Đổi khả năng',
  },
  {
    pattern: /できました([。！？!?]?)$/,
    replace: 'できませんでした$1',
    tag: 'Đổi khả năng',
  },
  {
    pattern: /できません([。！？!?]?)$/,
    replace: 'できます$1',
    tag: 'Đổi khả năng',
  },
  {
    pattern: /できます([。！？!?]?)$/,
    replace: 'できません$1',
    tag: 'Đổi khả năng',
  },
  {
    pattern: /できなかった([。！？!?]?)$/,
    replace: 'できた$1',
    tag: 'Đổi khả năng',
  },
  {
    pattern: /できない([。！？!?]?)$/,
    replace: 'できる$1',
    tag: 'Đổi khả năng',
  },
  {
    pattern: /ではありません([。！？!?]?)$/,
    replace: 'です$1',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: /じゃありません([。！？!?]?)$/,
    replace: 'です$1',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: /ではない([。！？!?]?)$/,
    replace: 'だ$1',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: /ませんでしたか([。！？!?]?)$/,
    replace: 'ましたか$1',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: /ません([。！？!?]?)$/,
    replace: 'ます$1',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: /ます([。！？!?]?)$/,
    replace: 'ません$1',
    tag: 'Đổi khẳng định / phủ định',
  },
  {
    pattern: /前に、/,
    replace: '後に、',
    tag: 'Đổi trình tự',
  },
  {
    pattern: /後に、/,
    replace: '前に、',
    tag: 'Đổi trình tự',
  },
  {
    pattern: /午前/,
    replace: '午後',
    tag: 'Đổi mốc thời gian',
    guard: (s) => !s.includes('午後'),
  },
  {
    pattern: /午後/,
    replace: '午前',
    tag: 'Đổi mốc thời gian',
    guard: (s) => !s.includes('午前'),
  },
  {
    pattern: /入口/,
    replace: '出口',
    tag: 'Đổi vị trí',
    guard: (s) => !s.includes('出口'),
  },
  {
    pattern: /出口/,
    replace: '入口',
    tag: 'Đổi vị trí',
    guard: (s) => !s.includes('入口'),
  },
  {
    pattern: /左側/,
    replace: '右側',
    tag: 'Đổi vị trí',
    guard: (s) => !s.includes('右側'),
  },
  {
    pattern: /右側/,
    replace: '左側',
    tag: 'Đổi vị trí',
    guard: (s) => !s.includes('左側'),
  },
  {
    pattern: /彼女/,
    replace: '彼',
    tag: 'Đổi chủ thể',
    guard: (s) => !/彼(?!女)/.test(s),
  },
  {
    pattern: /彼(?!女|ら|氏)/,
    replace: '彼女',
    tag: 'Đổi chủ thể',
    guard: (s) => !s.includes('彼女'),
  },
];

function applyCaseMatch(original: string, replacement: string): string {
  if (!original || !replacement) return replacement;
  const first = original[0];
  if (first === first.toUpperCase() && first !== first.toLowerCase()) {
    return replacement[0].toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

function swapSinglePhrase(sentence: string, rule: SafeSwapRule): string | null {
  const m = sentence.match(rule.pattern);
  if (!m || m.index === undefined) return null;
  if (rule.guard && !rule.guard(sentence, m)) return null;
  // Support $1 capture group for anchored JP sentence endings
  const rawRep = rule.replace.replace(/\$1/g, m[1] ?? '');
  const rep = applyCaseMatch(m[0], rawRep);
  const mutated = sentence.slice(0, m.index) + rep + sentence.slice(m.index + m[0].length);
  return mutated === sentence ? null : mutated;
}

function mutateNumber(sentence: string, unitsRegex: RegExp): string | null {
  const m = sentence.match(unitsRegex);
  if (!m || m.index === undefined) return null;
  const rawNum = m[1];
  const n = Number(rawNum.replace(/[.,]/g, ''));
  if (!Number.isFinite(n) || n <= 0) return null;

  let alt = n;
  if (n >= 1000) alt = n + (n >= 10000 ? 5000 : 500);
  else if (n >= 100) alt = n + 100;
  else if (n >= 10) alt = n + 5;
  else alt = n + 1;

  // Preserve original thousands formatting if present
  let altStr = String(alt);
  if (rawNum.includes('.')) {
    altStr = alt.toLocaleString('vi-VN');
  } else if (rawNum.includes(',')) {
    altStr = alt.toLocaleString('en-US');
  }
  const mutated =
    sentence.slice(0, m.index) +
    m[0].replace(rawNum, altStr) +
    sentence.slice(m.index + m[0].length);
  return mutated === sentence ? null : mutated;
}

const VI_NUMBER_RE =
  /(?<![\p{L}\p{N}])(\d{1,3}(?:[.,]\d{3})+|\d+)\s+(yên|giờ|phút|giây|ngày|tuần|tháng|năm|lần|người|cái|chiếc|cuốn|quyển|chai|ly|tầng|%|km|m|kg)(?![\p{L}\p{N}])/iu;

const JP_NUMBER_RE =
  /(\d{1,3}(?:,\d{3})+|\d+)(万円|千円|円|時間|年間|週間|か月|ヶ月|カ月|分|秒|日|年|回|人|枚|本|冊|台|階|%|キロ|メートル)/;

const VI_STOPWORDS = new Set([
  'tôi', 'bạn', 'anh', 'cô', 'ấy', 'này', 'kia', 'đó', 'đây', 'là', 'và', 'của',
  'có', 'không', 'được', 'cho', 'với', 'trong', 'ngoài', 'một', 'những', 'các',
  'rất', 'quá', 'lắm', 'đã', 'đang', 'sẽ', 'vẫn', 'cũng', 'nhưng', 'nên', 'vì',
  'nếu', 'thì', 'mà', 'để', 'vào', 'ra', 'lên', 'xuống', 'đến', 'từ', 'về', 'khi',
  'lúc', 'đều', 'hãy', 'phải', 'bị', 'làm', 'việc', 'người', 'rồi', 'thôi',
]);

function contentTokensVi(s: string): Set<string> {
  return new Set(
    s
      .toLowerCase()
      .replace(/[.,!?;:"'()[\]–—]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 2 && !VI_STOPWORDS.has(t))
  );
}

function kanjiSetJp(s: string): Set<string> {
  const out = new Set<string>();
  for (const ch of s) {
    if (/[\u4e00-\u9faf]/.test(ch)) out.add(ch);
  }
  return out;
}

function jpStyleBucket(s: string): string {
  const t = s.trim();
  if (/[？?]$/.test(t) || /ですか。?$|ますか。?$/.test(t)) return 'q';
  if (/ました。?$|ませんでした。?$/.test(t)) return 'polite-past';
  if (/ます。?$|ません。?$|です。?$/.test(t)) return 'polite';
  if (/た。?$|だ。?$/.test(t)) return 'plain-past';
  return 'plain';
}

export function generateViSentenceDistractors(
  entry: SentenceCandidate,
  allEntries: SentenceCandidate[],
  _allWords: VocabItem[]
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

  // 1) Up to 2 strictly safe minimal-pair Vietnamese mutations (keeps options realistic & varied)
  const usedTags = new Set<string>();
  // Prefer number swap first when present — always natural and classic JLPT trap
  const numMut = mutateNumber(correctVi, VI_NUMBER_RE);
  if (numMut && tryAdd(numMut, 'Đổi số liệu / thời gian')) {
    usedTags.add('Đổi số liệu / thời gian');
  }

  for (const rule of VI_SAFE_RULES) {
    if (distractors.length >= 2) break;
    if (usedTags.has(rule.tag)) continue;
    const mutated = swapSinglePhrase(correctVi, rule);
    if (mutated && tryAdd(mutated, rule.tag)) {
      usedTags.add(rule.tag);
    }
  }

  // 2) Fill remaining slots with 100% REAL, natural sentences from the same lesson/topic
  const cTokens = contentTokensVi(correctVi);
  const isQ = /\?$/.test(correctVi);
  const scored = allEntries
    .filter((c) => c.uid !== entry.uid && !used.has(c.vi.trim().toLowerCase()))
    .map((c) => {
      let score = 0;
      if (c.target.lesson === entry.target.lesson) score += 8;
      else if (c.target.chapter && c.target.chapter === entry.target.chapter) score += 4;
      if (/\?$/.test(c.vi.trim()) === isQ) score += 2;
      const lenDiff = Math.abs(c.vi.length - correctVi.length);
      score += Math.max(0, 4 - Math.floor(lenDiff / 10));
      for (const t of contentTokensVi(c.vi)) {
        if (cTokens.has(t)) score += 3;
      }
      return { item: c, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 12);

  for (const s of shuffleArray(scored)) {
    if (distractors.length >= 3) break;
    tryAdd(s.item.vi, 'Câu cùng chủ đề');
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
  _allWords: VocabItem[]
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

  // 1) Up to 2 strictly safe Japanese minimal-pair mutations (number/time/ending/subject)
  const usedTags = new Set<string>();
  const numMut = mutateNumber(correctJp, JP_NUMBER_RE);
  if (numMut && tryAdd(numMut, 'Đổi số liệu / thời gian')) {
    usedTags.add('Đổi số liệu / thời gian');
  }

  for (const rule of JP_SAFE_RULES) {
    if (distractors.length >= 2) break;
    if (usedTags.has(rule.tag)) continue;
    const mutated = swapSinglePhrase(correctJp, rule);
    if (mutated && tryAdd(mutated, rule.tag)) {
      usedTags.add(rule.tag);
    }
  }

  // 2) Fill remaining slots with 100% REAL, natural Japanese sentences from the same lesson/topic
  const cKanji = kanjiSetJp(correctJp);
  const cStyle = jpStyleBucket(correctJp);
  const scored = allEntries
    .filter((c) => c.uid !== entry.uid && !used.has(c.jp.trim()))
    .map((c) => {
      let score = 0;
      if (c.target.lesson === entry.target.lesson) score += 8;
      else if (c.target.chapter && c.target.chapter === entry.target.chapter) score += 4;
      if (jpStyleBucket(c.jp) === cStyle) score += 2.5;
      const lenDiff = Math.abs(c.jp.length - correctJp.length);
      score += Math.max(0, 4 - Math.floor(lenDiff / 5));
      for (const k of kanjiSetJp(c.jp)) {
        if (cKanji.has(k)) score += 2.5;
      }
      return { item: c, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 12);

  for (const s of shuffleArray(scored)) {
    if (distractors.length >= 3) break;
    tryAdd(s.item.jp, 'Câu cùng chủ đề');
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
