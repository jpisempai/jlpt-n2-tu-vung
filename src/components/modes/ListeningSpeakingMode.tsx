import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  Check,
  X,
  RotateCcw,
  ArrowRight,
  Mic,
  MicOff,
  Play,
  Square,
  Lightbulb,
  Headphones,
  Keyboard,
  Flame,
  Trophy,
  ChevronLeft,
  ChevronRight,
  Shuffle,
} from 'lucide-react';
import { VocabItem } from '../../types';
import { shuffleArray } from '../../data/vocabData';
import { speakJapanese, stopSpeaking } from '../../utils/tts';
import {
  checkWordAnswer,
  maskSentence,
  scoreSpokenSentence,
} from '../../utils/japaneseMatch';
import {
  DistractorOption,
  generateJpSentenceDistractors,
  generateViSentenceDistractors,
} from '../../utils/sentenceDistractors';
import { EmptyState } from '../EmptyState';

interface ListeningSpeakingModeProps {
  words: VocabItem[];
  allWords: VocabItem[];
  initialActivity?: SubActivity;
  onWordResult?: (wordId: string, isCorrect: boolean, source: string) => void;
  onResetFilters: () => void;
}

type SubActivity = 'sentence-mcq' | 'dictation' | 'speaking';
type ListenTarget = 'vi' | 'jp';

interface SentenceEntry {
  uid: string;
  target: VocabItem;
  jp: string;
  vi: string;
  masked: { before: string; blankText: string; after: string } | null;
  isExtra: boolean;
}

interface McqSentenceQ {
  entry: SentenceEntry;
  options: DistractorOption[];
  mode: ListenTarget;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecCtor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecCtor;
    webkitSpeechRecognition?: SpeechRecCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

const SESSION_SIZE = 15;

export const ListeningSpeakingMode: React.FC<ListeningSpeakingModeProps> = ({
  words,
  allWords,
  initialActivity,
  onWordResult,
  onResetFilters,
}) => {
  const [activity, setActivity] = useState<SubActivity>(initialActivity ?? 'sentence-mcq');
  const [listenTarget, setListenTarget] = useState<ListenTarget>('vi');
  const [includeExtras, setIncludeExtras] = useState(true);

  useEffect(() => {
    if (initialActivity) {
      setActivity(initialActivity);
    }
  }, [initialActivity]);

  // Build sentence entries from filtered pool
  const entries = useMemo<SentenceEntry[]>(() => {
    const out: SentenceEntry[] = [];
    for (const w of words) {
      if (w.exampleJp && w.exampleVi) {
        out.push({
          uid: `${w.id}-m`,
          target: w,
          jp: w.exampleJp,
          vi: w.exampleVi,
          masked: maskSentence(w.exampleJp, w.kanji, w.hira),
          isExtra: false,
        });
      }
      if (includeExtras && w.extraExamples) {
        w.extraExamples.forEach((ex, i) => {
          if (ex.jp && ex.vi) {
            out.push({
              uid: `${w.id}-e-${i}`,
              target: w,
              jp: ex.jp,
              vi: ex.vi,
              masked: maskSentence(ex.jp, w.kanji, w.hira),
              isExtra: true,
            });
          }
        });
      }
    }
    return out;
  }, [words, includeExtras]);

  const fallbackEntries = useMemo<SentenceEntry[]>(() => {
    if (entries.length >= 4) return entries;
    const out: SentenceEntry[] = [];
    for (const w of allWords) {
      if (w.exampleJp && w.exampleVi) {
        out.push({
          uid: `${w.id}-m`,
          target: w,
          jp: w.exampleJp,
          vi: w.exampleVi,
          masked: null,
          isExtra: false,
        });
      }
    }
    return out;
  }, [entries, allWords]);

  const wordsSig = useMemo(
    () => `${words.map((w) => w.id).join(',')}|${includeExtras}`,
    [words, includeExtras]
  );

  // ---- Activity 1: Sentence Listening MCQ ----
  const [mcqQs, setMcqQs] = useState<McqSentenceQ[]>([]);
  const [mcqIdx, setMcqIdx] = useState(0);
  const [mcqPicked, setMcqPicked] = useState<string | null>(null);
  const [mcqScore, setMcqScore] = useState(0);
  const [mcqStreak, setMcqStreak] = useState(0);
  const [mcqDone, setMcqDone] = useState(false);

  const buildMcqRound = (targetMode: ListenTarget = listenTarget) => {
    const picked = shuffleArray(entries).slice(0, SESSION_SIZE);
    const built: McqSentenceQ[] = picked.map((entry) => ({
      entry,
      mode: targetMode,
      options:
        targetMode === 'jp'
          ? generateJpSentenceDistractors(entry, fallbackEntries, allWords)
          : generateViSentenceDistractors(entry, fallbackEntries, allWords),
    }));
    setMcqQs(built);
    setMcqIdx(0);
    setMcqPicked(null);
    setMcqScore(0);
    setMcqStreak(0);
    setMcqDone(false);
  };

  // ---- Activity 2: Dictation (Kanji or Hira accepted!) ----
  const dictationEntries = useMemo(
    () => entries.filter((e) => e.masked !== null),
    [entries]
  );
  const [dictDeck, setDictDeck] = useState<SentenceEntry[]>([]);
  const [dictIdx, setDictIdx] = useState(0);
  const [dictInput, setDictInput] = useState('');
  const [dictState, setDictState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [dictHint, setDictHint] = useState(0);
  const [dictHideSentence, setDictHideSentence] = useState(false);
  const [dictShowVi, setDictShowVi] = useState(true);
  const dictInputRef = useRef<HTMLInputElement | null>(null);

  const buildDictDeck = () => {
    setDictDeck(shuffleArray(dictationEntries));
    setDictIdx(0);
    setDictInput('');
    setDictState('idle');
    setDictHint(0);
  };

  // ---- Activity 3: Shadowing & Speaking (Web Speech API + MediaRecorder) ----
  const [speakDeck, setSpeakDeck] = useState<SentenceEntry[]>([]);
  const [speakIdx, setSpeakIdx] = useState(0);
  const [shadowRate, setShadowRate] = useState<0.75 | 1 | 1.15>(1);
  const [shadowPauseSec, setShadowPauseSec] = useState<number>(4);
  const [shadowRunning, setShadowRunning] = useState(false);
  const [shadowStage, setShadowStage] = useState<'idle' | 'listen' | 'repeat'>('idle');
  const [shadowCountdown, setShadowCountdown] = useState(0);
  const shadowLoopRef = useRef(false);

  const [isListeningMic, setIsListeningMic] = useState(false);
  const [micTranscript, setMicTranscript] = useState('');
  const [micError, setMicError] = useState<string | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordError, setRecordError] = useState<string | null>(null);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const speechSupported = useMemo(() => Boolean(getSpeechRecognitionCtor()), []);

  const stopShadowLoop = () => {
    shadowLoopRef.current = false;
    setShadowRunning(false);
    setShadowStage('idle');
    setShadowCountdown(0);
    stopSpeaking();
  };

  const stopMic = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore
    }
    setIsListeningMic(false);
  };

  const cleanupRecording = () => {
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }
  };

  const recordedUrlRef = useRef<string | null>(null);
  useEffect(() => {
    recordedUrlRef.current = recordedUrl;
  }, [recordedUrl]);

  useEffect(() => {
    return () => {
      stopShadowLoop();
      stopMic();
      try {
        mediaRecRef.current?.stop();
      } catch {
        // Ignore
      }
      if (recordedUrlRef.current) URL.revokeObjectURL(recordedUrlRef.current);
    };
  }, []);

  // Re-init decks when filter changes
  useEffect(() => {
    stopShadowLoop();
    stopMic();
    buildMcqRound(listenTarget);
    buildDictDeck();
    setSpeakDeck(shuffleArray(entries));
    setSpeakIdx(0);
    setMicTranscript('');
    setMicError(null);
    cleanupRecording();
  }, [wordsSig]);

  const handleSwitchListenTarget = (next: ListenTarget) => {
    if (next === listenTarget) return;
    setListenTarget(next);
    buildMcqRound(next);
  };

  // Stop loops on sub-activity switch
  useEffect(() => {
    stopShadowLoop();
    stopMic();
    setMicTranscript('');
    setMicError(null);
  }, [activity]);

  // Auto-play audio on sentence-mcq
  const curMcq = mcqQs[mcqIdx];
  useEffect(() => {
    if (activity !== 'sentence-mcq' || !curMcq || mcqDone) return;
    const t = window.setTimeout(() => {
      speakJapanese(curMcq.entry.jp);
    }, 200);
    return () => clearTimeout(t);
  }, [activity, mcqIdx, mcqDone, curMcq?.entry.uid]);

  // Auto-play audio on dictation
  const curDict = dictDeck[dictIdx];
  useEffect(() => {
    if (activity !== 'dictation' || !curDict) return;
    dictInputRef.current?.focus();
    const t = window.setTimeout(() => {
      speakJapanese(curDict.jp);
    }, 200);
    return () => clearTimeout(t);
  }, [activity, dictIdx, curDict?.uid]);

  if (entries.length === 0) {
    return (
      <EmptyState
        title="Chưa có câu ví dụ phù hợp"
        description="Chọn chương/bài khác hoặc xóa bộ lọc để luyện nghe câu và nói."
        onResetFilters={onResetFilters}
      />
    );
  }

  // Handlers: Shadowing loop
  const handleToggleShadow = async () => {
    if (shadowRunning) {
      stopShadowLoop();
      return;
    }
    const cur = speakDeck[speakIdx];
    if (!cur) return;

    stopMic();
    shadowLoopRef.current = true;
    setShadowRunning(true);

    let localIdx = speakIdx;
    while (shadowLoopRef.current && localIdx < speakDeck.length) {
      const item = speakDeck[localIdx];
      setSpeakIdx(localIdx);
      setShadowStage('listen');
      await speakJapanese(item.jp, { rate: shadowRate });
      if (!shadowLoopRef.current) break;

      setShadowStage('repeat');
      for (let sec = shadowPauseSec; sec > 0; sec--) {
        if (!shadowLoopRef.current) break;
        setShadowCountdown(sec);
        await new Promise((r) => window.setTimeout(r, 1000));
      }
      if (!shadowLoopRef.current) break;
      localIdx = (localIdx + 1) % speakDeck.length;
    }

    if (shadowLoopRef.current) {
      stopShadowLoop();
    }
  };

  // Handlers: Web Speech API microphone
  const handleToggleMic = () => {
    if (isListeningMic) {
      stopMic();
      return;
    }
    stopShadowLoop();
    setMicError(null);
    setMicTranscript('');

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicError(
        'Trình duyệt hiện tại chưa hỗ trợ nhận diện giọng nói. Bạn hãy mở bằng Chrome/Edge/Safari nhé.'
      );
      return;
    }

    try {
      const rec = new Ctor();
      rec.lang = 'ja-JP';
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.continuous = false;

      rec.onresult = (ev) => {
        const parts: string[] = [];
        for (let i = 0; i < ev.results.length; i++) {
          const item = ev.results[i]?.[0]?.transcript;
          if (item) parts.push(item);
        }
        setMicTranscript(parts.join(''));
      };
      rec.onerror = (ev) => {
        setIsListeningMic(false);
        const code = ev?.error || '';
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setMicError(
            'Chưa có quyền micro hoặc khung xem trước đang chặn mic. Bạn có thể mở link app trực tiếp trên trình duyệt.'
          );
        } else if (code === 'no-speech') {
          setMicError('Chưa nghe thấy giọng nói, bạn thử bấm mic và đọc gần hơn nhé.');
        } else {
          setMicError('Không thể nhận diện giọng nói lúc này, thử lại sau vài giây.');
        }
      };
      rec.onend = () => {
        setIsListeningMic(false);
      };

      recognitionRef.current = rec;
      setIsListeningMic(true);
      rec.start();
    } catch {
      setIsListeningMic(false);
      setMicError('Không thể mở micro trên thiết bị/trình duyệt này.');
    }
  };

  // Handlers: MediaRecorder self-playback
  const handleToggleRecord = async () => {
    setRecordError(null);
    if (isRecording) {
      try {
        mediaRecRef.current?.stop();
      } catch {
        // Ignore
      }
      setIsRecording(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setRecordError('Trình duyệt hiện tại chưa hỗ trợ ghi âm trực tiếp.');
      return;
    }
    stopShadowLoop();
    stopMic();
    cleanupRecording();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || 'audio/webm' });
        setRecordedUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRecRef.current = mr;
      mr.start();
      setIsRecording(true);
    } catch {
      setRecordError('Chưa cấp quyền ghi âm hoặc môi trường hiện tại đang hạn chế micro.');
    }
  };

  const curSpeak = speakDeck[speakIdx];
  const spokenResult =
    curSpeak && micTranscript.trim()
      ? scoreSpokenSentence(micTranscript, curSpeak.jp, curSpeak.target)
      : null;

  return (
    <div className="max-w-xl mx-auto space-y-2">
      {/* Slim top stats & inline Next/Prev buttons */}
      <div className="flex items-center justify-between gap-2 text-xs text-slate-600 min-h-[32px]">
        <div className="flex items-center gap-2 tabular-nums">
          <span className="font-semibold text-slate-900">
            {activity === 'sentence-mcq' && !mcqDone && curMcq
              ? `Câu ${mcqIdx + 1}/${mcqQs.length}`
              : activity === 'dictation' && curDict
              ? `Câu ${dictIdx + 1}/${dictDeck.length}`
              : curSpeak
              ? `Câu ${speakIdx + 1}/${speakDeck.length}`
              : ''}
          </span>
          {activity === 'sentence-mcq' && !mcqDone && (
            <>
              <span aria-hidden="true">·</span>
              <span>Điểm: {mcqScore}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-amber-600 font-medium">
                <Flame className="w-3.5 h-3.5" />
                {mcqStreak}
              </span>
            </>
          )}
          {activity === 'dictation' && (
            <span className="text-slate-400 hidden sm:inline">· Kanji/Hira</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {activity === 'sentence-mcq' && !mcqDone && mcqPicked && (
            <button
              type="button"
              onClick={() => {
                if (mcqIdx + 1 >= mcqQs.length) setMcqDone(true);
                else {
                  setMcqIdx((i) => i + 1);
                  setMcqPicked(null);
                }
              }}
              className="min-h-[34px] px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer animate-gentle-in"
            >
              <span>{mcqIdx + 1 >= mcqQs.length ? 'Xem kết quả' : 'Câu tiếp'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {activity === 'dictation' && dictState !== 'idle' && (
            <button
              type="button"
              onClick={() => {
                setDictIdx((i) => (i + 1) % dictDeck.length);
                setDictInput('');
                setDictState('idle');
                setDictHint(0);
              }}
              className="min-h-[34px] px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer animate-gentle-in"
            >
              <span>Câu tiếp</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {activity === 'speaking' && curSpeak && (
            <>
              <button
                type="button"
                aria-label="Câu trước"
                onClick={() => {
                  stopShadowLoop();
                  stopMic();
                  cleanupRecording();
                  setMicTranscript('');
                  setSpeakIdx((i) => (i - 1 + speakDeck.length) % speakDeck.length);
                }}
                className="min-h-[34px] px-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-medium inline-flex items-center gap-0.5 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Trước</span>
              </button>
              <button
                type="button"
                aria-label="Câu sau"
                onClick={() => {
                  stopShadowLoop();
                  stopMic();
                  cleanupRecording();
                  setMicTranscript('');
                  setSpeakIdx((i) => (i + 1) % speakDeck.length);
                }}
                className="min-h-[34px] px-2.5 rounded-xl bg-slate-900 text-white text-xs font-medium inline-flex items-center gap-0.5 cursor-pointer"
              >
                <span>Sau</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* ==================== 1. SENTENCE LISTENING MCQ ==================== */}
      {activity === 'sentence-mcq' && (
        mcqDone ? (
          <div className="bg-white border border-slate-200/85 rounded-3xl p-6 sm:p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto">
              <Trophy className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Hoàn thành luyện nghe câu!
            </h2>
            <p className="text-2xl font-bold text-teal-700 tabular-nums">
              {mcqScore} / {mcqQs.length}
            </p>
            <button
              type="button"
              onClick={() => buildMcqRound(listenTarget)}
              className="min-h-[46px] px-6 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Nghe lượt mới</span>
            </button>
          </div>
        ) : curMcq ? (
          <div className="space-y-2">
            <div className="bg-white border border-slate-200/85 rounded-2xl p-3.5 sm:p-4 text-center shadow-[0_6px_22px_rgba(15,23,42,0.04)] space-y-2.5">
              <p className="text-xs font-medium text-slate-400">
                {curMcq.mode === 'jp'
                  ? 'Nghe kỹ cả câu để phân biệt trợ từ, thì và phủ định'
                  : 'Nghe kỹ cả câu — các đáp án chỉ khác một chi tiết nhỏ'}
              </p>

              {!mcqPicked ? (
                <div className="py-1 flex flex-col items-center gap-3">
                  <button
                    type="button"
                    onClick={() => speakJapanese(curMcq.entry.jp)}
                    aria-label="Phát câu tiếng Nhật"
                    className="w-18 h-18 rounded-full bg-sky-50 border border-sky-200 text-sky-700 hover:bg-sky-100 active:scale-95 flex items-center justify-center transition-all cursor-pointer"
                  >
                    <Volume2 className="w-8 h-8" />
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakJapanese(curMcq.entry.jp)}
                      className="min-h-[38px] px-4 rounded-xl bg-sky-600 text-white hover:bg-sky-700 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>Nghe lại</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => speakJapanese(curMcq.entry.jp, { rate: 0.72 })}
                      className="min-h-[38px] px-3.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200/80 text-xs font-medium cursor-pointer"
                    >
                      Chậm 0.7x
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 animate-gentle-in">
                  <p className="font-jp text-lg sm:text-xl font-semibold text-slate-900 leading-relaxed">
                    {curMcq.entry.jp}
                  </p>
                  {curMcq.mode === 'jp' && (
                    <p className="text-sm text-slate-600">{curMcq.entry.vi}</p>
                  )}
                  <p className="text-xs text-slate-500">
                    Từ trọng tâm:{' '}
                    <span className="font-jp font-semibold text-teal-700">
                      {curMcq.entry.target.kanji}
                    </span>{' '}
                    <span className="font-jp">({curMcq.entry.target.hira})</span> —{' '}
                    {curMcq.entry.target.meaning}
                  </p>
                  <div className="flex justify-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => speakJapanese(curMcq.entry.jp)}
                      className="min-h-[36px] px-3.5 rounded-xl bg-sky-50 text-sky-700 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>Nghe lại</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2">
              {curMcq.options.map((opt) => {
                const isOk = opt.isCorrect;
                const isSel = opt.uid === mcqPicked;
                let cls =
                  'bg-white border-slate-200/90 text-slate-800 hover:border-teal-400 hover:bg-teal-50/40';
                if (mcqPicked) {
                  if (isOk) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                  else if (isSel) cls = 'bg-rose-50 border-rose-500 text-rose-900 animate-soft-shake';
                  else cls = 'bg-slate-50 border-slate-200/60 text-slate-500';
                }
                return (
                  <button
                    key={opt.uid}
                    type="button"
                    disabled={Boolean(mcqPicked)}
                    onClick={() => {
                      setMcqPicked(opt.uid);
                      if (isOk) {
                        setMcqScore((s) => s + 1);
                        setMcqStreak((st) => st + 1);
                      } else {
                        setMcqStreak(0);
                      }
                      onWordResult?.(
                        curMcq.entry.target.id,
                        isOk,
                        curMcq.mode === 'jp' ? 'Nghe câu JP' : 'Nghe câu VI'
                      );
                    }}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <span
                        className={`leading-snug block ${
                          curMcq.mode === 'jp' ? 'font-jp text-base sm:text-[17px] font-medium' : 'text-sm'
                        }`}
                      >
                        {opt.text}
                      </span>
                      {mcqPicked && !isOk && opt.trapLabel && (
                        <span className="text-[11px] text-slate-500 block">
                          Bẫy: {opt.trapLabel}
                        </span>
                      )}
                    </div>
                    {mcqPicked && isOk && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                    {mcqPicked && isSel && !isOk && <X className="w-4 h-4 text-rose-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null
      )}

      {/* ==================== 2. DICTATION (TYPING WORD) ==================== */}
      {activity === 'dictation' && curDict && curDict.masked && (
        <div className="space-y-2">
          <div className="bg-white border border-slate-200/85 rounded-2xl p-3.5 sm:p-4 shadow-[0_6px_22px_rgba(15,23,42,0.04)] space-y-2.5 text-center">
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => speakJapanese(curDict.jp)}
                className="min-h-[40px] px-4 rounded-xl bg-sky-600 text-white hover:bg-sky-700 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>Nghe câu</span>
              </button>
              <button
                type="button"
                onClick={() => speakJapanese(curDict.jp, { rate: 0.72 })}
                className="min-h-[40px] px-4 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200/80 text-xs font-medium cursor-pointer"
              >
                Chậm 0.7x
              </button>
            </div>

            {(!dictHideSentence || dictState !== 'idle') && (
              <p className="font-jp text-lg sm:text-xl font-medium text-slate-900 leading-relaxed pt-1">
                {curDict.masked.before}
                {dictState !== 'idle' ? (
                  <span
                    className={`inline-block mx-1 px-2 py-0.5 rounded-lg font-semibold ${
                      dictState === 'correct'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {curDict.masked.blankText}
                  </span>
                ) : (
                  <span className="inline-block mx-1 min-w-[68px] border-b-2 border-dashed border-teal-500 text-teal-600">
                    （　）
                  </span>
                )}
                {curDict.masked.after}
              </p>
            )}

            {(dictShowVi || dictState !== 'idle') && (
              <p className="text-sm text-slate-600 border-t border-slate-100 pt-2.5">
                {curDict.vi}
              </p>
            )}

            {dictHint > 0 && dictState === 'idle' && (
              <p className="text-xs text-amber-700 bg-amber-50 rounded-xl px-3 py-2 font-jp">
                Gợi ý: {curDict.target.hira.slice(0, dictHint)}
                {'〇'.repeat(Math.max(0, curDict.target.hira.length - dictHint))}
              </p>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (dictState !== 'idle' || !dictInput.trim()) return;
              const res = checkWordAnswer(
                dictInput,
                curDict.target,
                curDict.masked?.blankText
              );
              setDictState(res.isCorrect ? 'correct' : 'wrong');
              onWordResult?.(curDict.target.id, res.isCorrect, 'Chép từ');
            }}
            className="space-y-2.5"
          >
            <input
              ref={dictInputRef}
              type="text"
              value={dictInput}
              disabled={dictState !== 'idle'}
              onChange={(e) => setDictInput(e.target.value)}
              placeholder="Gõ từ bạn nghe được (Kanji hoặc Hiragana)..."
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className="w-full h-13 px-4 rounded-2xl bg-white border border-slate-300 font-jp text-lg text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 disabled:bg-slate-50"
            />

            {dictState === 'idle' ? (
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setDictHint((h) => Math.min(curDict.target.hira.length, h + 1))}
                  className="min-h-[44px] rounded-xl bg-amber-50 text-amber-700 text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Lightbulb className="w-4 h-4" />
                  <span>Gợi ý</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDictState('wrong');
                    onWordResult?.(curDict.target.id, false, 'Chép từ');
                  }}
                  className="min-h-[44px] rounded-xl bg-slate-100 text-slate-700 text-xs sm:text-sm font-medium cursor-pointer"
                >
                  Xem đáp án
                </button>
                <button
                  type="submit"
                  disabled={!dictInput.trim()}
                  className="min-h-[44px] rounded-xl bg-teal-600 text-white text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-45"
                >
                  <Check className="w-4 h-4" />
                  <span>Kiểm tra</span>
                </button>
              </div>
            ) : (
              <div
                className={`rounded-2xl p-3.5 border ${
                  dictState === 'correct'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                <p className="text-sm font-semibold">
                  {dictState === 'correct' ? 'Chính xác!' : 'Đáp án đúng:'}{' '}
                  <span className="font-jp font-normal text-slate-800">
                    {curDict.target.kanji} ({curDict.target.hira})
                  </span>
                </p>
              </div>
            )}
          </form>
        </div>
      )}

      {/* ==================== 3. SHADOWING & SPEAKING ==================== */}
      {activity === 'speaking' && curSpeak && (
        <div className="space-y-3">
          {/* Sentence card */}
          <div className="bg-white border border-slate-200/85 rounded-2xl p-3.5 sm:p-4 space-y-2.5 shadow-[0_6px_22px_rgba(15,23,42,0.04)] text-center">
            {shadowRunning && (
              <p
                className={`text-xs font-semibold ${
                  shadowStage === 'listen' ? 'text-sky-700' : 'text-amber-700'
                }`}
              >
                {shadowStage === 'listen'
                  ? 'Đang phát câu mẫu...'
                  : `Đến lượt bạn nhại lại (${shadowCountdown}s)...`}
              </p>
            )}

            <p className="font-jp text-xl sm:text-2xl font-semibold text-slate-900 leading-relaxed">
              {curSpeak.jp}
            </p>
            <p className="text-sm text-slate-600">{curSpeak.vi}</p>
            <p className="text-xs text-slate-500">
              Từ trọng tâm:{' '}
              <span className="font-jp font-semibold text-teal-700">
                {curSpeak.target.kanji}
              </span>{' '}
              <span className="font-jp">({curSpeak.target.hira})</span> —{' '}
              {curSpeak.target.meaning}
            </p>

            {/* Primary controls */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  stopShadowLoop();
                  speakJapanese(curSpeak.jp, { rate: shadowRate });
                }}
                className="min-h-[44px] px-3 rounded-xl bg-sky-50 text-sky-700 hover:bg-sky-100 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>Nghe mẫu</span>
              </button>

              <button
                type="button"
                onClick={handleToggleShadow}
                className={`min-h-[44px] px-3 rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  shadowRunning
                    ? 'bg-rose-600 text-white hover:bg-rose-700'
                    : 'bg-teal-600 text-white hover:bg-teal-700'
                }`}
              >
                {shadowRunning ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-white" />
                    <span>Dừng lặp</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Shadowing</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleToggleMic}
                className={`min-h-[44px] px-3 rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  isListeningMic
                    ? 'bg-rose-600 text-white hover:bg-rose-700'
                    : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                }`}
              >
                {isListeningMic ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isListeningMic ? 'Đang nghe...' : 'Kiểm tra nói'}</span>
              </button>

              <button
                type="button"
                onClick={handleToggleRecord}
                className={`min-h-[44px] px-3 rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  isRecording
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                }`}
              >
                {isRecording ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-white" />
                    <span>Dừng thu</span>
                  </>
                ) : (
                  <span>Thu âm thử</span>
                )}
              </button>
            </div>

            {/* Speech recognition output */}
            {(micTranscript || micError || !speechSupported) && (
              <div className="text-left pt-3 border-t border-slate-100 space-y-2">
                {micError && (
                  <p className="text-xs text-rose-700 bg-rose-50 rounded-xl px-3 py-2">
                    {micError}
                  </p>
                )}
                {!speechSupported && !micError && (
                  <p className="text-xs text-slate-500 bg-slate-50 rounded-xl px-3 py-2">
                    Trình duyệt này chưa hỗ trợ nhận diện giọng nói. Bạn vẫn có thể dùng <strong>Shadowing</strong> và <strong>Thu âm thử</strong> bình thường.
                  </p>
                )}
                {micTranscript && spokenResult && (
                  <div
                    className={`rounded-2xl p-3.5 border space-y-1 ${
                      spokenResult.similarity >= 70 || spokenResult.keywordHit
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    <p className="text-xs font-semibold tabular-nums">
                      Độ khớp: {spokenResult.similarity}%
                      {spokenResult.keywordHit ? ' · Đọc trúng từ khóa!' : ''}
                    </p>
                    <p className="font-jp text-sm text-slate-900">
                      Trình duyệt nghe được: {micTranscript}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Self-recording playback */}
            {(recordedUrl || recordError) && (
              <div className="text-left pt-2 space-y-1.5">
                {recordError && (
                  <p className="text-xs text-rose-700 bg-rose-50 rounded-xl px-3 py-2">
                    {recordError}
                  </p>
                )}
                {recordedUrl && (
                  <div className="bg-slate-50 rounded-xl p-3 space-y-1.5">
                    <p className="text-xs font-medium text-slate-600">
                      Bản ghi giọng của bạn:
                    </p>
                    <audio controls src={recordedUrl} className="w-full h-9" />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== CONTROLS MOVED BELOW PLAYABLE CONTENT ==================== */}
      <div className="pt-2 space-y-2.5 border-t border-slate-200/60">
        {activity === 'sentence-mcq' && !mcqDone && (
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-200/60 rounded-xl max-w-sm mx-auto text-xs">
            <button
              type="button"
              onClick={() => handleSwitchListenTarget('vi')}
              className={`min-h-[34px] rounded-lg font-semibold transition-colors cursor-pointer ${
                listenTarget === 'vi'
                  ? 'bg-white text-teal-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Chọn nghĩa Việt
            </button>
            <button
              type="button"
              onClick={() => handleSwitchListenTarget('jp')}
              className={`min-h-[34px] rounded-lg font-semibold transition-colors cursor-pointer ${
                listenTarget === 'jp'
                  ? 'bg-white text-teal-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Chọn câu tiếng Nhật
            </button>
          </div>
        )}

        {activity === 'dictation' && (
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setDictHideSentence((v) => !v)}
              className={`min-h-[32px] px-2.5 rounded-lg font-medium cursor-pointer ${
                dictHideSentence
                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                  : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              {dictHideSentence ? 'Đang ẩn câu (Khó)' : 'Hiện khung câu'}
            </button>
            <button
              type="button"
              onClick={() => setDictShowVi((v) => !v)}
              className={`min-h-[32px] px-2.5 rounded-lg font-medium cursor-pointer ${
                dictShowVi
                  ? 'bg-teal-50 text-teal-700 border border-teal-200/80'
                  : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              {dictShowVi ? 'Đang hiện nghĩa' : 'Ẩn nghĩa'}
            </button>
          </div>
        )}

        {activity === 'speaking' && (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-2.5 flex flex-wrap items-center justify-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500">Tốc độ:</span>
              <div className="flex p-0.5 bg-slate-100 rounded-lg">
                {([0.75, 1, 1.15] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setShadowRate(r)}
                    className={`min-h-[28px] px-2 rounded-md font-medium tabular-nums cursor-pointer ${
                      shadowRate === r ? 'bg-white text-teal-700 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {r}x
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-500">Nghỉ:</span>
              <div className="flex p-0.5 bg-slate-100 rounded-lg">
                {[3, 4, 5].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setShadowPauseSec(sec)}
                    className={`min-h-[28px] px-2 rounded-md font-medium tabular-nums cursor-pointer ${
                      shadowPauseSec === sec ? 'bg-white text-teal-700 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                stopShadowLoop();
                stopMic();
                cleanupRecording();
                setMicTranscript('');
                setSpeakDeck(shuffleArray(entries));
                setSpeakIdx(0);
              }}
              className="min-h-[30px] px-2.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200/70 font-medium inline-flex items-center gap-1 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Trộn</span>
            </button>
          </div>
        )}

        {/* Sub-activity selector + extra toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <div className="flex-1 grid grid-cols-3 gap-1 p-1 bg-slate-200/65 rounded-xl text-[11px] sm:text-xs">
            {[
              { id: 'sentence-mcq' as SubActivity, label: 'Nghe câu', icon: Headphones },
              { id: 'dictation' as SubActivity, label: 'Chép từ', icon: Keyboard },
              { id: 'speaking' as SubActivity, label: 'Shadowing', icon: Mic },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActivity(id)}
                className={`min-h-[36px] min-w-0 px-1.5 sm:px-2 rounded-lg font-medium flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                  activity === id
                    ? 'bg-white text-teal-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIncludeExtras((v) => !v)}
            className={`min-h-[34px] sm:min-h-[36px] self-center px-3 rounded-xl text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              includeExtras
                ? 'bg-teal-50 text-teal-700 border border-teal-200/80'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            Ví dụ phụ
          </button>
        </div>
      </div>
    </div>
  );
};
