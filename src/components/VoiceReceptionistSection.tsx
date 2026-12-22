import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  PhoneCall,
  CheckCircle2,
  MessageSquare,
  ShieldAlert,
  Radio,
  Sparkles,
  Headphones,
} from 'lucide-react';
import { RETELL_DEMO_URL } from '../data/clinicData';
import {
  VOICE_LANGUAGE_OPTIONS,
  VOICE_SCENARIOS,
  VOICE_TRANSCRIPTS,
  type VoiceLanguageKey,
  type VoiceScenarioKey,
} from '../data/voiceDemoData';
import { estimateLineDurationMs, pickBestHumanVoice } from '../utils/voicePlayer';

interface VoiceReceptionistSectionProps {
  onJumpToWhatsApp: () => void;
  onJumpToBooking: () => void;
}

const WAVEFORM_BARS = [
  0.32, 0.54, 0.78, 0.45, 0.92, 0.68, 0.38, 0.85, 0.62, 1, 0.48, 0.74, 0.9, 0.42,
  0.8, 0.58, 0.95, 0.5, 0.72, 0.36, 0.86, 0.64, 0.44, 0.76, 0.52, 0.34, 0.6, 0.3,
];

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function VoiceReceptionistSection({
  onJumpToWhatsApp,
  onJumpToBooking,
}: VoiceReceptionistSectionProps) {
  const [scenarioKey, setScenarioKey] = useState<VoiceScenarioKey>('after-hours');
  const [languageKey, setLanguageKey] = useState<VoiceLanguageKey>('english');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [activeLineIndex, setActiveLineIndex] = useState<number>(-1);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  const transcriptContainerRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const advanceTimeoutRef = useRef<number | null>(null);
  const sessionTokenRef = useRef<number>(0);
  const isPlayingRef = useRef<boolean>(false);
  const blobUrlCacheRef = useRef<Map<string, string>>(new Map());
  const inflightFetchRef = useRef<Map<string, Promise<string | null>>>(new Map());

  const activeScenario =
    VOICE_SCENARIOS.find((s) => s.key === scenarioKey) ?? VOICE_SCENARIOS[0];
  const activeLanguage =
    VOICE_LANGUAGE_OPTIONS.find((l) => l.key === languageKey) ??
    VOICE_LANGUAGE_OPTIONS[0];
  const transcript = VOICE_TRANSCRIPTS[scenarioKey][languageKey];
  const activeLine =
    activeLineIndex >= 0 && activeLineIndex < transcript.length
      ? transcript[activeLineIndex]
      : null;

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Clean up object URLs and active audio/speech on unmount
  useEffect(() => {
    return () => {
      sessionTokenRef.current += 1;
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (advanceTimeoutRef.current) window.clearTimeout(advanceTimeoutRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      blobUrlCacheRef.current.forEach((url) => URL.revokeObjectURL(url));
      blobUrlCacheRef.current.clear();
    };
  }, []);

  // Preload browser speech voices once (for seamless fallback)
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  // Ticking live call timer while audio is playing
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = window.setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPlaying]);

  // Auto-scroll ONLY the transcript pane smoothly to keep active line visible
  useEffect(() => {
    if (activeLineIndex < 0) return;
    const container = transcriptContainerRef.current;
    const lineEl = lineRefs.current[activeLineIndex];
    if (!container || !lineEl) return;

    const targetTop =
      lineEl.offsetTop - container.clientHeight / 2 + lineEl.clientHeight / 2;
    container.scrollTo({
      top: Math.max(0, targetTop),
      behavior: 'smooth',
    });
  }, [activeLineIndex]);

  const stopPlaybackMedia = useCallback(() => {
    if (advanceTimeoutRef.current) {
      window.clearTimeout(advanceTimeoutRef.current);
      advanceTimeoutRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsLoadingAudio(false);
  }, []);

  const fetchNeuralAudioUrl = useCallback(
    (sKey: VoiceScenarioKey, lKey: VoiceLanguageKey, index: number): Promise<string | null> => {
      const lines = VOICE_TRANSCRIPTS[sKey][lKey];
      const line = lines[index];
      const langMeta =
        VOICE_LANGUAGE_OPTIONS.find((l) => l.key === lKey) ?? VOICE_LANGUAGE_OPTIONS[0];
      if (!line) return Promise.resolve(null);

      const cacheKey = `${sKey}:${lKey}:${index}`;
      const existing = blobUrlCacheRef.current.get(cacheKey);
      if (existing) return Promise.resolve(existing);

      const inflight = inflightFetchRef.current.get(cacheKey);
      if (inflight) return inflight;

      const promise = (async () => {
        try {
          const response = await fetch('/api/voice-demo-tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: line.text,
              speaker: line.speaker,
              language: langMeta.speechLang,
              style: line.style,
              cacheKey,
            }),
          });
          if (!response.ok) return null;
          const blob = await response.blob();
          if (!blob.size) return null;
          const url = URL.createObjectURL(blob);
          blobUrlCacheRef.current.set(cacheKey, url);
          return url;
        } catch {
          return null;
        } finally {
          inflightFetchRef.current.delete(cacheKey);
        }
      })();

      inflightFetchRef.current.set(cacheKey, promise);
      return promise;
    },
    []
  );

  // Play a specific conversation turn using Gemini natural neural voice,
  // with silent prefetching of the next turn and graceful human Web Speech fallback.
  const playTurn = useCallback(
    async (
      index: number,
      sKey: VoiceScenarioKey,
      lKey: VoiceLanguageKey,
      token: number
    ) => {
      const lines = VOICE_TRANSCRIPTS[sKey][lKey];
      const langMeta =
        VOICE_LANGUAGE_OPTIONS.find((l) => l.key === lKey) ?? VOICE_LANGUAGE_OPTIONS[0];

      if (token !== sessionTokenRef.current) return;

      if (index >= lines.length) {
        setIsPlaying(false);
        setIsLoadingAudio(false);
        setIsCompleted(true);
        return;
      }

      const line = lines[index];
      setActiveLineIndex(index);
      setIsCompleted(false);
      setIsLoadingAudio(true);

      // Start prefetching next turn immediately for seamless zero-gap dialogue
      if (index + 1 < lines.length) {
        void fetchNeuralAudioUrl(sKey, lKey, index + 1);
      }

      const neuralUrl = await fetchNeuralAudioUrl(sKey, lKey, index);
      if (token !== sessionTokenRef.current) return;

      setIsLoadingAudio(false);

      const scheduleNextTurn = (pauseMs = 420) => {
        if (token !== sessionTokenRef.current) return;
        advanceTimeoutRef.current = window.setTimeout(() => {
          if (token === sessionTokenRef.current && isPlayingRef.current) {
            void playTurn(index + 1, sKey, lKey, token);
          }
        }, pauseMs);
      };

      if (neuralUrl) {
        const audio = audioRef.current ?? new Audio();
        audioRef.current = audio;
        audio.src = neuralUrl;
        audio.onended = () => scheduleNextTurn(420);
        audio.onerror = () => scheduleNextTurn(300);

        try {
          await audio.play();
          return;
        } catch {
          // If autoplay or audio decoding fails, fall through to Web Speech fallback
        }
      }

      // Graceful fallback: pick the most natural/neural browser voice available
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(line.text);
        const bestVoice = pickBestHumanVoice(langMeta.speechLang, line.speaker);
        if (bestVoice) {
          utterance.voice = bestVoice;
          utterance.lang = bestVoice.lang;
        } else {
          utterance.lang = langMeta.speechLang;
        }
        // Subtle warm human prosody tuning between receptionist and caller
        utterance.rate = line.speaker === 'ai' ? 0.94 : 0.98;
        utterance.pitch = line.speaker === 'ai' ? 1.04 : 0.94;
        utterance.onend = () => scheduleNextTurn(450);
        utterance.onerror = () => scheduleNextTurn(300);
        window.speechSynthesis.speak(utterance);
        return;
      }

      // Final graceful degradation: timed transcript playback
      scheduleNextTurn(estimateLineDurationMs(line.text));
    },
    [fetchNeuralAudioUrl]
  );

  const resetCallState = useCallback(
    (nextScenario: VoiceScenarioKey, nextLang: VoiceLanguageKey) => {
      sessionTokenRef.current += 1;
      stopPlaybackMedia();
      setIsPlaying(false);
      setIsCompleted(false);
      setActiveLineIndex(-1);
      setElapsedSeconds(0);
      setScenarioKey(nextScenario);
      setLanguageKey(nextLang);
      if (transcriptContainerRef.current) {
        transcriptContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
      // Warm first turn audio in background so clicking Play feels instantaneous
      void fetchNeuralAudioUrl(nextScenario, nextLang, 0);
    },
    [stopPlaybackMedia, fetchNeuralAudioUrl]
  );

  // Warm the initial opening line when component mounts so first playback starts smoothly
  useEffect(() => {
    void fetchNeuralAudioUrl('after-hours', 'english', 0);
  }, [fetchNeuralAudioUrl]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      sessionTokenRef.current += 1;
      stopPlaybackMedia();
      setIsPlaying(false);
      return;
    }

    const token = ++sessionTokenRef.current;
    const startIndex =
      isCompleted || activeLineIndex < 0 || activeLineIndex >= transcript.length
        ? 0
        : activeLineIndex;

    if (isCompleted || activeLineIndex < 0) {
      setElapsedSeconds(0);
      setIsCompleted(false);
    }

    setIsPlaying(true);
    isPlayingRef.current = true;
    void playTurn(startIndex, scenarioKey, languageKey, token);
  };

  const handleReplay = () => {
    sessionTokenRef.current += 1;
    stopPlaybackMedia();
    setElapsedSeconds(0);
    setIsCompleted(false);
    setIsPlaying(true);
    isPlayingRef.current = true;
    const token = sessionTokenRef.current;
    void playTurn(0, scenarioKey, languageKey, token);
  };

  const handleJumpToLine = (idx: number) => {
    sessionTokenRef.current += 1;
    stopPlaybackMedia();
    setIsCompleted(false);
    setIsPlaying(true);
    isPlayingRef.current = true;
    const token = sessionTokenRef.current;
    void playTurn(idx, scenarioKey, languageKey, token);
  };

  const isEmergencyScenario = Boolean(activeScenario.isUrgent);

  return (
    <section
      id="pillar-03-voice"
      className="no-print scroll-mt-28 py-16 lg:py-20 bg-[#FAF9F6] text-[#0B192C] border-b border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mb-7"
        >
          <div className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold text-[#0F766E] tracking-wide mb-2">
            <span
              className="inline-block w-2 h-2 rounded-full bg-[#14B8A6] animate-pulse"
              aria-hidden="true"
            />
            <span>PILLAR 03 LIVE DEMO • Zero Busy Tones • English, Hindi &amp; Bengali</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[40px] font-semibold text-[#0B192C] tracking-tight leading-[1.15] mb-3">
            Never Lose a Patient to a Busy Phone Line Again.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Listen to how our 24/7 AI Voice Receptionist answers multiple simultaneous clinic calls,
            reassures patients in their preferred language, and triggers an instant WhatsApp booking
            link before they hang up.
          </p>
        </motion.div>

        {/* Single-Row Scenario & Language Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-7">
          {/* Scenario Tabs (3 pills) */}
          <div
            role="tablist"
            aria-label="Select voice call scenario"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            {VOICE_SCENARIOS.map((item) => {
              const active = scenarioKey === item.key;
              return (
                <button
                  key={item.key}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => resetCallState(item.key, languageKey)}
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                    active
                      ? item.isUrgent
                        ? 'bg-rose-700 text-white border-rose-700 shadow-xs'
                        : 'bg-[#0B192C] text-white border-[#0B192C] shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200/90 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Language Tabs (3 pills) */}
          <div
            role="tablist"
            aria-label="Select voice call language"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-slate-200/90 self-start lg:self-auto shrink-0 shadow-2xs"
          >
            {VOICE_LANGUAGE_OPTIONS.map((item) => {
              const active = languageKey === item.key;
              return (
                <button
                  key={item.key}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => resetCallState(scenarioKey, item.key)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                    active
                      ? 'bg-[#0F766E] text-white shadow-2xs'
                      : 'text-slate-600 hover:text-[#0B192C] hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Split-Screen Interactive Voice Experience */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* LEFT (5 cols): Realistic Active Call Phone Screen (Dark Navy #0B192C) */}
          <div className="lg:col-span-5 relative flex flex-col">
            {/* Subtle Ambient Radial Teal Glow behind Phone Screen */}
            <div
              className="pointer-events-none absolute -inset-4 rounded-[2.5rem] bg-[radial-gradient(circle_at_50%_40%,rgba(20,184,166,0.16),transparent_68%)]"
              aria-hidden="true"
            />

            <div className="relative flex-1 flex flex-col p-[6px] rounded-[2rem] bg-gradient-to-b from-slate-600/35 via-[#14253B] to-[#081322] shadow-[0_24px_60px_-20px_rgba(11,25,44,0.45)] ring-1 ring-white/15">
              <div className="flex-1 flex flex-col rounded-[1.6rem] bg-[#0B192C] text-[#FAF9F6] overflow-hidden">
                {/* Top Call Status Bar + Live Ticking Timer */}
                <div className="px-5 pt-5 pb-4 flex items-center justify-between gap-2 border-b border-white/10">
                  <div className="inline-flex items-center gap-2 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        isPlaying
                          ? 'bg-[#14B8A6] animate-pulse'
                          : isCompleted
                          ? 'bg-emerald-400'
                          : 'bg-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-[11px] font-mono font-semibold text-slate-200 truncate">
                      {isLoadingAudio
                        ? 'Connecting Natural Voice...'
                        : isPlaying
                        ? 'AI Voice Receptionist Active'
                        : isCompleted
                        ? 'Call Ended • Summary Sent'
                        : 'AI Voice Receptionist Ready'}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#14B8A6] tabular-nums shrink-0 px-2 py-0.5 rounded bg-white/[0.06] border border-white/10">
                    {formatTimer(elapsedSeconds)}
                  </span>
                </div>

                {/* Caller Identity */}
                <div className="px-5 pt-7 pb-4 flex flex-col items-center text-center">
                  <div className="relative mb-4">
                    {isPlaying && (
                      <motion.div
                        animate={{ scale: [1, 1.18, 1], opacity: [0.45, 0.08, 0.45] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                        className={`absolute -inset-2.5 rounded-full border ${
                          activeLine?.speaker === 'patient'
                            ? 'border-sky-300/60'
                            : 'border-[#14B8A6]/70'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <div className="relative w-20 h-20 rounded-full bg-[#12263F] border border-[#14B8A6]/40 flex items-center justify-center font-serif text-2xl font-semibold text-[#14B8A6] shadow-inner">
                      AC
                    </div>
                  </div>

                  <h3 className="font-serif text-xl sm:text-[22px] font-semibold text-white tracking-tight">
                    Apex Orthopaedic Voice Desk
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    {activeScenario.callTimeLabel} · {activeLanguage.label}
                  </p>

                  {/* Live Speaker Indicator Chip */}
                  <div className="mt-3 h-6 flex items-center justify-center">
                    <AnimatePresence mode="wait">
                      {activeLine ? (
                        <motion.span
                          key={`${activeLine.speaker}-${activeLineIndex}`}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18 }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium border ${
                            activeLine.speaker === 'ai'
                              ? 'bg-[#0F766E]/25 border-[#14B8A6]/40 text-[#5EEAD4]'
                              : 'bg-white/10 border-white/15 text-slate-200'
                          }`}
                        >
                          <Headphones className="w-3 h-3" aria-hidden="true" />
                          <span>
                            {activeLine.speaker === 'ai'
                              ? 'AI Receptionist speaking'
                              : 'Patient speaking'}
                          </span>
                        </motion.span>
                      ) : (
                        <motion.span
                          key="idle"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-[11px] text-slate-400 font-mono"
                        >
                          {activeScenario.callerLine}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Animated Audio Waveform Visualizer */}
                <div
                  className="px-6 py-4 flex items-center justify-center gap-[4px] h-24"
                  aria-hidden="true"
                >
                  {WAVEFORM_BARS.map((heightFactor, idx) => {
                    const isPatient = activeLine?.speaker === 'patient';
                    const barActive = isPlaying && !isLoadingAudio;
                    return (
                      <motion.span
                        key={idx}
                        className={`w-[3px] rounded-full ${
                          barActive
                            ? isPatient
                              ? 'bg-sky-300'
                              : 'bg-[#14B8A6]'
                            : 'bg-slate-600/60'
                        }`}
                        animate={
                          barActive
                            ? {
                                height: [
                                  `${Math.max(10, Math.round(heightFactor * 22))}px`,
                                  `${Math.max(16, Math.round(heightFactor * 60))}px`,
                                  `${Math.max(12, Math.round(heightFactor * 30))}px`,
                                ],
                              }
                            : { height: `${Math.max(8, Math.round(heightFactor * 16))}px` }
                        }
                        transition={
                          barActive
                            ? {
                                duration: 0.65 + (idx % 5) * 0.14,
                                repeat: Infinity,
                                repeatType: 'mirror',
                                ease: 'easeInOut',
                                delay: (idx % 7) * 0.06,
                              }
                            : { duration: 0.3 }
                        }
                      />
                    );
                  })}
                </div>

                {/* Interactive Call Controls */}
                <div className="px-5 pt-2 pb-5 space-y-2.5 mt-auto">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#14B8A6] hover:text-[#0B192C] rounded-xl transition-colors cursor-pointer whitespace-nowrap shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6]"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 shrink-0 fill-current" aria-hidden="true" />
                          <span>{isCompleted ? 'Play Again' : 'Play Call Demo'}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleReplay}
                      aria-label="Replay call demo from start"
                      title="Replay from start"
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-3 text-xs font-semibold text-slate-200 hover:text-white bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6]"
                    >
                      <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Replay</span>
                    </button>
                  </div>

                  <a
                    href={RETELL_DEMO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#5EEAD4] hover:text-[#0B192C] bg-[#14B8A6]/10 hover:bg-[#14B8A6] border border-[#14B8A6]/35 rounded-xl transition-colors whitespace-nowrap"
                  >
                    <PhoneCall className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Launch Live Voice Demo</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>

                {/* Zero Busy-Tone Metric Badge */}
                <div className="px-5 py-3 bg-[#081322] border-t border-white/10 flex items-center justify-center gap-2 text-[11px] font-mono text-slate-300">
                  <Radio className="w-3.5 h-3.5 text-[#14B8A6] shrink-0" aria-hidden="true" />
                  <span>Handles 10+ simultaneous calls • Avg. pickup: 1.2s</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT (7 cols): Live Call Transcript + Automated Post-Call Action Card */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Card A — Synchronized Call Transcript */}
            <div className="flex-1 flex flex-col rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2 bg-slate-50/60">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#0F766E] shrink-0" aria-hidden="true" />
                  <h3 className="font-serif text-lg font-semibold text-[#0B192C]">
                    Synchronized Call Transcript
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-slate-500">
                  Tap any line to jump &amp; listen
                </span>
              </div>

              <div
                ref={transcriptContainerRef}
                className="relative p-4 sm:p-5 space-y-2.5 max-h-[340px] lg:max-h-[355px] overflow-y-auto"
              >
                {transcript.map((line, idx) => {
                  const isActive = idx === activeLineIndex;
                  const isPast = activeLineIndex > idx || isCompleted;
                  const isAi = line.speaker === 'ai';

                  return (
                    <button
                      key={`${scenarioKey}-${languageKey}-${idx}`}
                      ref={(el) => {
                        lineRefs.current[idx] = el;
                      }}
                      type="button"
                      onClick={() => handleJumpToLine(idx)}
                      className={`w-full text-left p-3.5 rounded-xl border-l-[3px] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                        isActive
                          ? isAi
                            ? 'border-l-[#0F766E] bg-[#0F766E]/[0.07] border border-[#0F766E]/25 shadow-2xs'
                            : 'border-l-[#0B192C] bg-slate-100/90 border border-slate-300/80 shadow-2xs'
                          : isPast
                          ? 'border-l-slate-200 bg-slate-50/60 border border-slate-100 hover:border-slate-200'
                          : 'border-l-transparent bg-white border border-slate-200/70 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wide ${
                            isAi ? 'text-[#0F766E]' : 'text-[#0B192C]'
                          }`}
                        >
                          {isActive && (
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-[#14B8A6] animate-pulse"
                              aria-hidden="true"
                            />
                          )}
                          <span>{isAi ? 'AI Receptionist' : 'Patient'}</span>
                        </span>
                        <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                          {line.timestamp}
                        </span>
                      </div>
                      <p className="text-[13px] sm:text-sm text-slate-700 leading-relaxed">
                        {line.text}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Card B — Post-Call Automation Summary */}
            <div
              className={`rounded-2xl bg-white border p-5 transition-all shadow-xs ${
                isCompleted
                  ? isEmergencyScenario
                    ? 'border-rose-300 ring-2 ring-rose-100'
                    : 'border-[#0F766E]/45 ring-2 ring-[#14B8A6]/15'
                  : 'border-slate-200/80'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  {isEmergencyScenario ? (
                    <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" aria-hidden="true" />
                  )}
                  <h3 className="font-serif text-lg font-semibold text-[#0B192C]">
                    Post-Call Automation Summary
                  </h3>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${
                    isCompleted
                      ? isEmergencyScenario
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-emerald-50 text-[#0F766E] border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  {isCompleted ? 'Triggered on Hang-Up ✓' : 'Live Preview'}
                </span>
              </div>

              <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                <div className="p-3 rounded-xl bg-[#FAF9F6] border border-slate-200/70">
                  <dt className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-1">
                    Call Outcome
                  </dt>
                  <dd
                    className={`text-xs sm:text-[13px] font-semibold leading-snug ${
                      isEmergencyScenario ? 'text-rose-700' : 'text-[#0B192C]'
                    }`}
                  >
                    {activeScenario.outcome}
                  </dd>
                </div>

                <div className="p-3 rounded-xl bg-[#FAF9F6] border border-slate-200/70">
                  <dt className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-1">
                    SMS / WhatsApp
                  </dt>
                  <dd className="text-xs sm:text-[13px] font-semibold text-[#0F766E] leading-snug inline-flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Sent in 2s ✓</span>
                  </dd>
                </div>

                <div className="p-3 rounded-xl bg-[#FAF9F6] border border-slate-200/70">
                  <dt className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-1">
                    Sync Destination
                  </dt>
                  <dd className="text-xs font-semibold text-[#0B192C] leading-snug">
                    {activeScenario.syncDestination}
                  </dd>
                </div>

                <div className="p-3 rounded-xl bg-[#FAF9F6] border border-slate-200/70">
                  <dt className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-1">
                    Language Detected
                  </dt>
                  <dd className="text-xs sm:text-[13px] font-semibold text-[#0B192C] leading-snug">
                    {activeLanguage.label}
                  </dd>
                </div>
              </dl>

              <p className="text-[11px] text-slate-500 leading-relaxed pt-3 border-t border-slate-100">
                Demo uses synthesized browser speech for preview. Production voice lines record
                calls with consent, escalate medical emergencies directly to the doctor/ER, and
                never diagnose conditions.
              </p>
            </div>
          </div>
        </div>

        {/* Clean Bottom Link Row Connecting Pillars 01, 02 & 03 */}
        <div className="mt-8 pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
          <button
            type="button"
            onClick={onJumpToWhatsApp}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#0B192C] bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <ArrowUp className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
            <span>Continue to Live WhatsApp Chat</span>
          </button>

          <button
            type="button"
            onClick={onJumpToBooking}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#0B5D56] rounded-xl transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <span>Test Instant OPD Slot Picker</span>
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
