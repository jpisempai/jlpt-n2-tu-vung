// TTS utility: prioritizes Google Translate TTS MP3 (referrerPolicy = 'no-referrer')
// and automatically falls back to Web Speech API (ja-JP) on error or timeout.

let currentAudio: HTMLAudioElement | null = null;
let playbackToken = 0;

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
  const cleanText = text.trim();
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
