// TTS utility: prioritizes Google Translate TTS MP3 (referrerPolicy = 'no-referrer')
// and automatically falls back to Web Speech API (ja-JP) on error or timeout.

import n2Dataset from '../data/n2Dataset.json';

let currentAudio: HTMLAudioElement | null = null;
let playbackToken = 0;

function cleanTtsAnnotations(raw: string): string {
  let s = String(raw ?? '').trim();
  if (!s) return '';
  // Remove trailing/parenthetical negative usage hints like （〜ない）, （～ない）, (〜ない)
  s = s.replace(/[（(]\s*[〜～~]\s*ない\s*[）)]/g, '');
  // Remove alternate-kanji/reading hints like 買い換（替）える, かいか（か）える, 足元（足下）, あしもと（あしもと）
  s = s.replace(/[（(](?:替|足下|か|あしもと)[）)]/g, '');
  // Unwrap leading context parentheses like （ボタンが）取れる, （医者に）かかる, （それ）にもかかわらず
  s = s.replace(/^[（(]([^）)]+)[）)]/, '$1');
  // Resolve [な/に] -> に and い/ゆき -> いき before general bracket unwrap
  s = s.replace(/\[な\/に\]/g, 'に');
  s = s.replace(/い\/ゆき/g, 'いき');
  // Unwrap optional kana brackets like [お]互い[に], とっさ[に], し[い]んと, 仕方[が]ない
  s = s.replace(/\[([^\]]+)\]/g, '$1');
  // Strip standalone leading/trailing wave dashes like ～気味
  s = s.replace(/^[〜～~]+|[〜～~]+$/g, '');
  return s.trim();
}

// Single-word pronunciation overrides for N2 homographs and extra standalone forms not covered directly as dataset keys.
// Applied ONLY to the spoken string; displayed Kanji on screen is never modified.
const WORD_TTS_OVERRIDES: Record<string, string> = {
  市場: 'いちば',
  大家: 'おおや',
  一日: 'いちにち',
  今日: 'こんにち',
  角: 'かど',
  後日: 'ごじつ',
  一時: 'いちじ',
  生物: 'せいぶつ',
  工夫: 'くふう',
  大半: 'たいはん',
  大した: 'たいした',
  大いに: 'おおいに',
  人手: 'ひとで',
  人柄: 'ひとがら',
  街: 'まち',
  手前: 'てまえ',
  日差し: 'ひざし',
  上回る: 'うわまわる',
  下回る: 'したまわる',
  納める: 'おさめる',
  治める: 'おさめる',
  替える: 'かえる',
  切る: 'きる',
  切れる: 'きれる',
  限る: 'かぎる',
  携わる: 'たずさわる',
  備える: 'そなえる',
  間: 'ま',
  問: 'ま',
  生: 'なま',
  便: 'びん',
  公: 'おおやけ',
  器: 'うつわ',
  品: 'ひん',
  仲: 'なか',
  奥: 'おく',
  元: 'もと',
  縁: 'えん',
  行方: 'ゆくえ',
  気味: 'ぎみ',
  方: 'かた',
  辛い: 'からい',
};

// Lock all 1,655 standalone N2 vocabulary words to their audited Hiragana readings.
const WORD_HIRA_MAP: Record<string, string> = { ...WORD_TTS_OVERRIDES };
for (const entry of n2Dataset as Array<{ kanji?: string; hira?: string }>) {
  const k = cleanTtsAnnotations(entry.kanji ?? '');
  const h = cleanTtsAnnotations(entry.hira ?? '');
  if (k && h) {
    WORD_HIRA_MAP[k] = h;
  }
}

// Ordered sentence-level pronunciation/boundary fixes to prevent erroneous rendaku (e.g. 後日決めましょう → ぎめましょう)
// and disambiguate homographs in context.
const TTS_PHRASE_FIXES: Array<[RegExp, string]> = [
  [/後日決めましょう/g, 'ごじつ、きめましょう'],
  [/後日(?=[\u4E00-\u9FFF])/g, 'ごじつ、'],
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
  [/工夫すれば/g, 'くふうすれば'],
];

/**
 * Normalizes Japanese text strictly for TTS synthesis without altering UI text.
 * 1. Cleans dictionary annotation markers ([に], （〜ない）, （替）, い/ゆき, ～).
 * 2. Locks standalone N2 vocabulary words to their audited Hiragana reading (WORD_HIRA_MAP).
 * 3. Applies sentence-level rendaku/boundary and homograph disambiguation rules.
 */
export function prepareTtsText(raw: string): string {
  let s = cleanTtsAnnotations(raw);
  if (!s) return '';

  // Exact standalone word lookup (locked to audited dataset Hiragana + overrides)
  if (Object.prototype.hasOwnProperty.call(WORD_HIRA_MAP, s)) {
    return WORD_HIRA_MAP[s];
  }

  // Sentence-level rendaku & homograph fixes
  for (const [pattern, replacement] of TTS_PHRASE_FIXES) {
    s = s.replace(pattern, replacement);
  }
  s = s.replace(/、{2,}/g, '、');

  return s.trim();
}

export function stopSpeaking(): void {
  playbackToken += 1;
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.src = '';
    } catch {
      // Ignore cleanup errors
    }
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cleanup errors
    }
  }
}

function tryPlayAudioUrl(
  url: string,
  rate: number,
  token: number
): Promise<boolean> {
  return new Promise((resolve) => {
    if (token !== playbackToken) {
      resolve(false);
      return;
    }

    const audio = new Audio();
    (audio as HTMLAudioElement & { referrerPolicy?: string }).referrerPolicy = 'no-referrer';
    audio.setAttribute('referrerpolicy', 'no-referrer');
    audio.preload = 'auto';
    audio.playbackRate = rate;
    audio.src = url;
    currentAudio = audio;

    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (currentAudio === audio) {
        currentAudio = null;
      }
      audio.onended = null;
      audio.onerror = null;
      audio.oncanplay = null;
      resolve(ok);
    };

    const timer = window.setTimeout(() => {
      if (audio.paused && audio.currentTime === 0) {
        try {
          audio.pause();
          audio.src = '';
        } catch {
          // Ignore
        }
        finish(false);
      }
    }, 4500);

    audio.onended = () => finish(true);
    audio.onerror = () => finish(false);

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.catch(() => finish(false));
    }
  });
}

function speakWithWebSpeech(
  text: string,
  rate: number,
  token: number
): Promise<boolean> {
  return new Promise((resolve) => {
    if (
      token !== playbackToken ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      resolve(false);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = Math.max(0.6, Math.min(1.5, rate));

      const voices = window.speechSynthesis.getVoices();
      const jaVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ja'));
      if (jaVoice) {
        utterance.voice = jaVoice;
      }

      let settled = false;
      const done = (ok: boolean) => {
        if (settled) return;
        settled = true;
        clearTimeout(safetyTimer);
        resolve(ok);
      };

      const safetyTimer = window.setTimeout(() => done(true), Math.max(4000, text.length * 450));

      utterance.onend = () => done(true);
      utterance.onerror = () => done(false);

      window.speechSynthesis.speak(utterance);
    } catch {
      resolve(false);
    }
  });
}

export async function speakJapanese(
  text: string,
  options?: { rate?: number }
): Promise<void> {
  const cleanText = prepareTtsText(text);
  if (!cleanText) return;

  stopSpeaking();
  const token = playbackToken;
  const rate = options?.rate ?? 1;

  const encoded = encodeURIComponent(cleanText);
  const endpoints = [
    `https://translate.google.com/translate_tts?ie=UTF-8&tl=ja&client=tw-ob&q=${encoded}`,
    `https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=ja&client=gtx&q=${encoded}`,
  ];

  for (const url of endpoints) {
    if (token !== playbackToken) return;
    const ok = await tryPlayAudioUrl(url, rate, token);
    if (ok || token !== playbackToken) return;
  }

  if (token !== playbackToken) return;
  await speakWithWebSpeech(cleanText, rate, token);
}
