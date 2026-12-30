import { SentenceToken, VocabItem } from '../types';

const KANJI_RE = /[\u4e00-\u9faf\u3005]/;
const HIRA_TAIL_RE = /^[\u3040-\u309f]{0,3}/;

export function stripParensAndWave(s: string): string {
  return String(s || '')
    .replace(/[（(][^）)]*[）)]/g, '')
    .replace(/[〜～]/g, '')
    .trim();
}

export function katakanaToHiragana(s: string): string {
  return s.replace(/[\u30a1-\u30f6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

/**
 * Normalize Japanese text for forgiving comparison across Kanji/Hiragana/Katakana
 * and punctuation/whitespace differences.
 */
export function normalizeJapanese(raw: string): string {
  const cleaned = stripParensAndWave(raw)
    .replace(/[\s\u3000。、.,！？!?「」『』・：:；;"'’‘\-ー—]/g, '')
    .toLowerCase();
  return katakanaToHiragana(cleaned);
}

/**
 * Mask the target keyword inside an example sentence.
 * Returns { before, blankText, after } or null if no reliable match is found.
 */
export function maskSentence(
  sentence: string,
  kanjiRaw: string,
  hiraRaw: string
): { before: string; blankText: string; after: string } | null {
  if (!sentence) return null;

  const kanjiForms = kanjiRaw
    .split(/[／/・,、]/)
    .map(stripParensAndWave)
    .filter(Boolean);
  const hiraForms = hiraRaw
    .split(/[／/・,、]/)
    .map(stripParensAndWave)
    .filter(Boolean);

  const exactCandidates: string[] = [];
  const stemCandidates: string[] = [];

  for (const form of kanjiForms) {
    exactCandidates.push(form);
    if (form.endsWith('する') && form.length > 2) {
      exactCandidates.push(form.slice(0, -2));
    }
    if (/[なにのと]$/.test(form) && form.length > 2) {
      exactCandidates.push(form.slice(0, -1));
    }
    if (/[うくぐすつぬぶむるい]$/.test(form) && form.length >= 2) {
      const stem = form.slice(0, -1);
      if (KANJI_RE.test(stem) || stem.length >= 2) {
        stemCandidates.push(stem);
      }
    }
    if (/[いくぐすつぬぶむる]$/.test(form) && form.length >= 3) {
      const stem2 = form.slice(0, -2);
      if (KANJI_RE.test(stem2)) {
        stemCandidates.push(stem2);
      }
    }
  }

  for (const form of hiraForms) {
    if (form.length >= 2) {
      exactCandidates.push(form);
    }
    if (form.endsWith('する') && form.length > 3) {
      exactCandidates.push(form.slice(0, -2));
    }
    if (/[うくぐすつぬぶむるい]$/.test(form) && form.length >= 3) {
      stemCandidates.push(form.slice(0, -1));
    }
  }

  const uniqueExact = Array.from(new Set(exactCandidates)).sort(
    (a, b) => b.length - a.length
  );
  for (const cand of uniqueExact) {
    if (!KANJI_RE.test(cand) && cand.length < 2) continue;
    const idx = sentence.indexOf(cand);
    if (idx !== -1) {
      return {
        before: sentence.slice(0, idx),
        blankText: cand,
        after: sentence.slice(idx + cand.length),
      };
    }
  }

  const uniqueStems = Array.from(new Set(stemCandidates)).sort(
    (a, b) => b.length - a.length
  );
  for (const stem of uniqueStems) {
    const idx = sentence.indexOf(stem);
    if (idx !== -1) {
      const rest = sentence.slice(idx + stem.length);
      const tailMatch = rest.match(HIRA_TAIL_RE);
      const extraLen = tailMatch ? tailMatch[0].length : 0;
      const blankText = sentence.slice(idx, idx + stem.length + extraLen);
      return {
        before: sentence.slice(0, idx),
        blankText,
        after: sentence.slice(idx + blankText.length),
      };
    }
  }

  return null;
}

/**
 * Accept BOTH Kanji and Hiragana (and optional inflected blankText) when grading
 * a typed or spoken vocabulary answer.
 */
export function checkWordAnswer(
  userInput: string,
  target: VocabItem,
  matchedBlankText?: string
): { isCorrect: boolean; matchedAs: 'kanji' | 'hira' | 'blank' | null } {
  const normUser = normalizeJapanese(userInput);
  if (!normUser) return { isCorrect: false, matchedAs: null };

  const expand = (raw: string): string[] => {
    const out: string[] = [];
    for (const part of raw.split(/[／/・,、]/)) {
      const base = normalizeJapanese(part);
      if (!base) continue;
      out.push(base);
      if (base.endsWith('する') && base.length > 2) {
        out.push(base.slice(0, -2));
      }
      if (/[なにのと]$/.test(base) && base.length > 2) {
        out.push(base.slice(0, -1));
      }
    }
    return out;
  };

  if (matchedBlankText) {
    const blankNorm = normalizeJapanese(matchedBlankText);
    if (blankNorm && normUser === blankNorm) {
      return { isCorrect: true, matchedAs: 'blank' };
    }
    if (blankNorm.endsWith('する') && normUser === blankNorm.slice(0, -2)) {
      return { isCorrect: true, matchedAs: 'blank' };
    }
  }

  const kanjiSet = new Set(expand(target.kanji));
  if (kanjiSet.has(normUser)) {
    return { isCorrect: true, matchedAs: 'kanji' };
  }

  const hiraSet = new Set(expand(target.hira));
  if (hiraSet.has(normUser)) {
    return { isCorrect: true, matchedAs: 'hira' };
  }

  // Soft stem match for verb/adjective inflections typed in dictionary/masu form
  if (matchedBlankText && matchedBlankText.length >= 2) {
    const bNorm = normalizeJapanese(matchedBlankText);
    if (
      bNorm.length >= 2 &&
      (normUser.startsWith(bNorm.slice(0, -1)) || bNorm.startsWith(normUser.slice(0, -1)))
    ) {
      const prefixOk =
        kanjiSet.has(normUser) ||
        hiraSet.has(normUser) ||
        Array.from(kanjiSet).some((k) => k.length >= 2 && bNorm.startsWith(k.slice(0, -1))) ||
        Array.from(hiraSet).some((h) => h.length >= 2 && bNorm.startsWith(h.slice(0, -1)));
      if (prefixOk && Math.abs(normUser.length - bNorm.length) <= 2) {
        return { isCorrect: true, matchedAs: 'blank' };
      }
    }
  }

  return { isCorrect: false, matchedAs: null };
}

/**
 * Expand optional bracket/slash reading patterns into exact normalized candidates
 * for the Kanji → Hiragana typing quiz (e.g. "着々[と]" → ["ちゃくちゃく", "ちゃくちゃくと"],
 * "（それ）にもかかわらず" → ["それにもかかわらず", "にもかかわらず"], "い/ゆきき" → ["いきき", "ゆきき"]).
 */
export function expandReadingCandidates(hiraRaw: string): string[] {
  const cleanPunct = (s: string) =>
    katakanaToHiragana(
      s.replace(/[\s\u3000。、.,！？!?「」『』・：:；;"'’‘\-〜～]/g, '').toLowerCase()
    );

  const raw = String(hiraRaw || '').trim();
  if (!raw) return [];

  let variants: string[] = [''];
  // Handle single-char slash alternative like い/ゆきき
  const parts = raw.split(/(\[[^\]]*\]|[（(][^）)]*[）)])/).filter(Boolean);

  for (const part of parts) {
    const isBracket = /^\[[^\]]*\]$/.test(part) || /^[（(][^）)]*[）)]$/.test(part);
    if (isBracket) {
      const inner = part.slice(1, -1);
      const opts = ['', ...inner.split(/[／/・,、]/).map((o) => cleanPunct(o)).filter(Boolean)];
      const next: string[] = [];
      for (const v of variants) {
        for (const o of opts) next.push(v + o);
      }
      variants = next;
    } else if (/^[\u3040-\u309f\u30a0-\u30ff]\/[\u3040-\u309f\u30a0-\u30ff]/.test(part)) {
      const m = part.match(/^([\u3040-\u309f\u30a0-\u30ff])\/([\u3040-\u309f\u30a0-\u30ff])(.*)$/);
      if (m) {
        const opts = [cleanPunct(m[1] + m[3]), cleanPunct(m[2] + m[3])];
        const next: string[] = [];
        for (const v of variants) {
          for (const o of opts) next.push(v + o);
        }
        variants = next;
      } else {
        variants = variants.map((v) => v + cleanPunct(part));
      }
    } else {
      const seg = cleanPunct(part);
      variants = variants.map((v) => v + seg);
    }
  }

  return Array.from(new Set(variants.filter(Boolean)));
}

export function checkReadingAnswer(userInput: string, targetHira: string): boolean {
  const normUser = katakanaToHiragana(
    String(userInput || '')
      .replace(/[\s\u3000。、.,！？!?「」『』・：:；;"'’‘\-〜～]/g, '')
      .toLowerCase()
  );
  if (!normUser) return false;
  const candidates = expandReadingCandidates(targetHira);
  return candidates.includes(normUser);
}

/**
 * Compute simple normalized character overlap similarity (0..100) for spoken sentences.
 * Checks if either full Kanji or target word's Hiragana reading appears in transcript.
 */
export function scoreSpokenSentence(
  transcript: string,
  expectedJp: string,
  targetWord: VocabItem
): { similarity: number; keywordHit: boolean } {
  const normT = normalizeJapanese(transcript);
  const normE = normalizeJapanese(expectedJp);
  if (!normT || !normE) return { similarity: 0, keywordHit: false };

  // Keyword hit checks both Kanji and Hiragana (and stems)
  const kForms = targetWord.kanji
    .split(/[／/・,、]/)
    .map((s) => normalizeJapanese(s))
    .filter(Boolean);
  const hForms = targetWord.hira
    .split(/[／/・,、]/)
    .map((s) => normalizeJapanese(s))
    .filter(Boolean);

  const keywordHit = [...kForms, ...hForms].some((form) => {
    if (!form) return false;
    if (normT.includes(form)) return true;
    const stem = form.endsWith('する') && form.length > 2 ? form.slice(0, -2) : form.slice(0, -1);
    return stem.length >= 2 && normT.includes(stem);
  });

  // Bigram Dice coefficient for robust Japanese sentence similarity without tokenization API
  if (normT === normE) return { similarity: 100, keywordHit: true };
  if (normT.length < 2 || normE.length < 2) {
    return { similarity: normE.includes(normT) ? 100 : 0, keywordHit };
  }

  const getBigrams = (str: string) => {
    const map = new Map<string, number>();
    for (let i = 0; i < str.length - 1; i++) {
      const bg = str.slice(i, i + 2);
      map.set(bg, (map.get(bg) || 0) + 1);
    }
    return map;
  };

  const bT = getBigrams(normT);
  const bE = getBigrams(normE);
  let overlap = 0;
  for (const [bg, cnt] of bT.entries()) {
    const eCnt = bE.get(bg);
    if (eCnt) overlap += Math.min(cnt, eCnt);
  }
  const total = normT.length - 1 + (normE.length - 1);
  const sim = Math.min(100, Math.round((2 * overlap * 100) / total));
  return { similarity: sim, keywordHit };
}

/**
 * Common confusable Japanese particles used as distractor tiles in Sentence Builder.
 */
export const DISTRACTOR_PARTICLES = [
  'は',
  'が',
  'を',
  'に',
  'で',
  'へ',
  'と',
  'も',
  'の',
  'から',
  'まで',
  'より',
  'や',
  'だけ',
  'ほど',
];

const STAR_PARTICLES = new Set([
  'は', 'が', 'を', 'に', 'で', 'へ', 'と', 'も', 'の', 'や', 'か', 'ね', 'よ', 'から', 'まで', 'より',
]);

/**
 * Extract an authentic JLPT N2 問題8 ★-slot window from a sentence's token array.
 * Leaves fixed surrounding context (`prefix` and/or `suffix`) so only 4 contiguous chunks are blanked out.
 * Returns { prefix, chunks[4], suffix, starIndex } or null if the sentence is too short (< 5 tokens).
 */
export function buildStarChunks(tokens: SentenceToken[]): {
  prefix: string;
  chunks: string[];
  suffix: string;
  starIndex: number;
} | null {
  const texts = tokens.map((t) => t.text.trim()).filter(Boolean);
  const n = texts.length;
  if (n < 5) return null;

  const maxStart = n - 5; // guarantees non-empty suffix containing the sentence ending
  let best: { start: number; score: number } | null = null;

  for (let start = 0; start <= maxStart; start++) {
    const prefix = texts.slice(0, start).join('');
    const chunks = texts.slice(start, start + 4);
    const suffix = texts.slice(start + 4).join('');

    if (new Set(chunks).size < 4) continue;
    // Never let a choice end with sentence-final punctuation (keeps the ending fixed in suffix)
    if (chunks.some((c) => /[。？！?!]$/.test(c))) continue;
    // Suffix must contain real text, not just punctuation
    if (suffix.replace(/[。、？！?!\s]/g, '').length < 1) continue;

    let score = 0;
    // Strongly prefer having BOTH prefix AND suffix (authentic JLPT N2 問題8 format)
    if (prefix.length >= 2 && suffix.length >= 2) score += 100;
    else if (suffix.length >= 3) score += 60;
    else if (prefix.length >= 2) score += 40;

    // Prefer short, natural chunks (avoid giant clause chunks)
    const maxLen = Math.max(...chunks.map((c) => c.length));
    if (maxLen <= 6) score += 30;
    else if (maxLen <= 9) score += 15;
    else score -= (maxLen - 9) * 5;

    // Penalize trailing commas or awkward 1-char non-particle kana fragments
    for (const c of chunks) {
      if (/[、,]$/.test(c)) score -= 12;
      if (/^[ぁ-ん]$/.test(c) && !STAR_PARTICLES.has(c)) score -= 12;
    }

    // Prefer balanced middle placement
    const center = (n - 4) / 2;
    score -= Math.abs(start - center) * 3;

    if (!best || score > best.score) {
      best = { start, score };
    }
  }

  if (!best) return null;
  const { start } = best;
  return {
    prefix: texts.slice(0, start).join(''),
    chunks: texts.slice(start, start + 4),
    suffix: texts.slice(start + 4).join(''),
    starIndex: Math.floor(Math.random() * 4),
  };
}
