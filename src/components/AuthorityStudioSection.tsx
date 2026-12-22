import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  RotateCcw,
  Film,
  Layers,
  FileText,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ShieldCheck,
  Clock,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Video,
  MessageSquare,
  AlertTriangle,
  Sparkles,
  CheckSquare,
  Type,
  Volume2,
  Loader2,
} from 'lucide-react';
import {
  STUDIO_ASSETS,
  STUDIO_FILTERS,
  DOCTOR_MONTHLY_WORKFLOW,
  type StudioAsset,
  type StudioFormatFilter,
  type ReelAsset,
  type CarouselAsset,
  type FaqDeckAsset,
  type HookDeckAsset,
} from '../data/authorityStudioData';
import { estimateLineDurationMs, pickBestHumanVoice } from '../utils/voicePlayer';

interface AuthorityStudioSectionProps {
  onJumpToVoice: () => void;
  onJumpToBooking: () => void;
  onJumpToWhatsApp: () => void;
}

function getReelSpeechLang(languageTag: string): string {
  if (/bengali/i.test(languageTag)) return 'bn-IN';
  return 'en-IN';
}

function getReelVoiceStyle(asset: ReelAsset, phase: string): string {
  const isBengali = /bengali/i.test(asset.languageTag);
  const base = isBengali
    ? 'Gentle, soft, warm local Kolkata Bengali doctor speaking natural Bengali mixed smoothly with easy English words, calm unhurried pace, caring human tone'
    : 'Gentle, soft, warm local Indian doctor speaking easy, reassuring Indian English with a welcoming Namaste, calm unhurried conversational pace, kind everyday tone';
  if (phase === 'Hook') return `${base} — comforting opening question, steady gentle voice`;
  if (phase === 'Takeaway & Safe CTA')
    return `${base} — warm, calm, caring closing advice`;
  return `${base} — simple, clear, reassuring everyday explanation`;
}

/** Strips outer curly quotes and smooths hyphenated Bengali/English suffixes for natural TTS delivery */
function cleanSpokenTextForTts(text: string): string {
  return text
    .replace(/[“”]/g, '')
    .replace(/-এর(?=\s|[।.,!?]|$)/g, ' এর')
    .replace(/-টা(?=\s|[।.,!?]|$)/g, 'টা')
    .replace(/-তেই(?=\s|[।.,!?]|$)/g, ' তেই')
    .replace(/-তে(?=\s|[।.,!?]|$)/g, ' তে')
    .trim();
}

export function AuthorityStudioSection({
  onJumpToVoice,
  onJumpToBooking,
  onJumpToWhatsApp,
}: AuthorityStudioSectionProps) {
  const [activeFilter, setActiveFilter] = useState<StudioFormatFilter>('All Assets');
  const [selectedAsset, setSelectedAsset] = useState<StudioAsset | null>(null);
  const [carouselSlideIdx, setCarouselSlideIdx] = useState<number>(0);
  const [largePrompterText, setLargePrompterText] = useState<boolean>(false);

  // Reel neural voiceover playback state (shared seamlessly between Reel cards & Teleprompter Modal)
  const [playingReelId, setPlayingReelId] = useState<string | null>(null);
  const [playingSegmentIdx, setPlayingSegmentIdx] = useState<number>(-1);
  const [isLoadingReelAudio, setIsLoadingReelAudio] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const sessionTokenRef = useRef<number>(0);
  const isPlayingRef = useRef<boolean>(false);
  const blobCacheRef = useRef<Map<string, string>>(new Map());
  const inflightRef = useRef<Map<string, Promise<string | null>>>(new Map());

  const filteredAssets =
    activeFilter === 'All Assets'
      ? STUDIO_ASSETS
      : STUDIO_ASSETS.filter((a) => a.category === activeFilter);

  useEffect(() => {
    isPlayingRef.current = playingReelId !== null;
  }, [playingReelId]);

  const stopReelMedia = useCallback(() => {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsLoadingReelAudio(false);
  }, []);

  const stopAllReelVoice = useCallback(() => {
    sessionTokenRef.current += 1;
    stopReelMedia();
    setPlayingReelId(null);
    setPlayingSegmentIdx(-1);
  }, [stopReelMedia]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      sessionTokenRef.current += 1;
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      blobCacheRef.current.forEach((url) => URL.revokeObjectURL(url));
      blobCacheRef.current.clear();
    };
  }, []);

  const fetchReelSegmentAudio = useCallback(
    (asset: ReelAsset, segIdx: number): Promise<string | null> => {
      const seg = asset.segments[segIdx];
      if (!seg) return Promise.resolve(null);

      const cacheKey = `studio-reel-v2:${asset.id}:${segIdx}`;
      const cached = blobCacheRef.current.get(cacheKey);
      if (cached) return Promise.resolve(cached);

      const inflight = inflightRef.current.get(cacheKey);
      if (inflight) return inflight;

      const promise = (async () => {
        try {
          const response = await fetch('/api/voice-demo-tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: cleanSpokenTextForTts(seg.spokenText),
              speaker: 'doctor',
              language: getReelSpeechLang(asset.languageTag),
              style: getReelVoiceStyle(asset, seg.phase),
              cacheKey,
            }),
          });
          if (!response.ok) return null;
          const blob = await response.blob();
          if (!blob.size) return null;
          const url = URL.createObjectURL(blob);
          blobCacheRef.current.set(cacheKey, url);
          return url;
        } catch {
          return null;
        } finally {
          inflightRef.current.delete(cacheKey);
        }
      })();

      inflightRef.current.set(cacheKey, promise);
      return promise;
    },
    []
  );

  // Warm opening Hook audio for both Reels so clicking Play starts almost instantaneously
  useEffect(() => {
    STUDIO_ASSETS.forEach((asset) => {
      if (asset.kind === 'reel') {
        void fetchReelSegmentAudio(asset, 0);
      }
    });
  }, [fetchReelSegmentAudio]);

  const playReelSegment = useCallback(
    async (asset: ReelAsset, segIdx: number, token: number) => {
      if (token !== sessionTokenRef.current) return;

      if (segIdx >= asset.segments.length) {
        setPlayingReelId(null);
        setPlayingSegmentIdx(-1);
        setIsLoadingReelAudio(false);
        return;
      }

      const seg = asset.segments[segIdx];
      setPlayingReelId(asset.id);
      setPlayingSegmentIdx(segIdx);
      setIsLoadingReelAudio(true);

      // Prefetch next script segment in background for zero-gap playback
      if (segIdx + 1 < asset.segments.length) {
        void fetchReelSegmentAudio(asset, segIdx + 1);
      }

      const neuralUrl = await fetchReelSegmentAudio(asset, segIdx);
      if (token !== sessionTokenRef.current) return;

      setIsLoadingReelAudio(false);

      const scheduleNext = (pauseMs = 380) => {
        if (token !== sessionTokenRef.current) return;
        advanceTimerRef.current = window.setTimeout(() => {
          if (token === sessionTokenRef.current && isPlayingRef.current) {
            void playReelSegment(asset, segIdx + 1, token);
          }
        }, pauseMs);
      };

      if (neuralUrl) {
        const audio = audioRef.current ?? new Audio();
        audioRef.current = audio;
        audio.src = neuralUrl;
        audio.onended = () => scheduleNext(380);
        audio.onerror = () => scheduleNext(260);
        try {
          await audio.play();
          return;
        } catch {
          // Fall through gracefully to Web Speech API
        }
      }

      // Graceful human browser voice fallback
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const speechLang = getReelSpeechLang(asset.languageTag);
        const utterance = new SpeechSynthesisUtterance(
          cleanSpokenTextForTts(seg.spokenText)
        );
        const bestVoice = pickBestHumanVoice(speechLang, 'doctor');
        if (bestVoice) {
          utterance.voice = bestVoice;
          utterance.lang = bestVoice.lang;
        } else {
          utterance.lang = speechLang;
        }
        utterance.rate = 0.9;
        utterance.pitch = 0.98;
        utterance.onend = () => scheduleNext(400);
        utterance.onerror = () => scheduleNext(260);
        window.speechSynthesis.speak(utterance);
        return;
      }

      scheduleNext(estimateLineDurationMs(seg.spokenText));
    },
    [fetchReelSegmentAudio]
  );

  const handleToggleReelPlay = useCallback(
    (asset: ReelAsset, startSegIdx?: number) => {
      // If clicking the exact playing reel without forcing a new segment, pause/stop it
      if (playingReelId === asset.id && startSegIdx === undefined) {
        stopAllReelVoice();
        return;
      }

      const token = ++sessionTokenRef.current;
      stopReelMedia();
      isPlayingRef.current = true;
      const targetIdx = startSegIdx ?? 0;
      void playReelSegment(asset, targetIdx, token);
    },
    [playingReelId, stopAllReelVoice, stopReelMedia, playReelSegment]
  );

  const openAsset = useCallback((asset: StudioAsset) => {
    setSelectedAsset(asset);
    setCarouselSlideIdx(0);
    setLargePrompterText(false);
  }, []);

  const closeAsset = useCallback(() => {
    setSelectedAsset(null);
  }, []);

  // Lock body scroll & support ESC + Arrow keys when modal is open
  useEffect(() => {
    if (!selectedAsset) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAsset();
      } else if (selectedAsset.kind === 'carousel') {
        if (e.key === 'ArrowRight') {
          setCarouselSlideIdx((prev) =>
            prev < selectedAsset.slides.length - 1 ? prev + 1 : 0
          );
        } else if (e.key === 'ArrowLeft') {
          setCarouselSlideIdx((prev) =>
            prev > 0 ? prev - 1 : selectedAsset.slides.length - 1
          );
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedAsset, closeAsset]);

  return (
    <section
      id="pillar-04-studio"
      className="no-print relative overflow-hidden scroll-mt-28 py-16 lg:py-20 bg-[#0B192C] text-[#FAF9F6] border-b border-white/10"
    >
      {/* Subtle Ambient Background Glow */}
      <div
        className="pointer-events-none absolute -top-28 right-0 w-[520px] h-[520px] rounded-full bg-[#14B8A6]/12 blur-[130px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 -left-24 w-[440px] h-[440px] rounded-full bg-[#0F766E]/14 blur-[120px]"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-9"
        >
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold text-[#14B8A6] tracking-wide mb-2.5">
              <span
                className="inline-block w-2 h-2 rounded-full bg-[#14B8A6] animate-pulse"
                aria-hidden="true"
              />
              <span>PILLAR 04 LIVE DEMO • Dignity-First, NMC-Compliant Medical Content</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#FAF9F6] tracking-tight leading-[1.13] mb-3">
              Turn Clinical Expertise Into Patient Trust — In Just 30 Minutes a Month.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              No viral dances, no miracle-cure hype, and zero wasted clinic hours. Explore sample
              educational reels, myth-busting carousels, and teleprompter-ready script decks built
              for senior orthopaedic specialists.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#111B2E] border border-white/10 text-xs text-slate-300 shrink-0 self-start lg:self-auto">
            <ShieldCheck className="w-4 h-4 text-[#14B8A6] shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">Dr. A. Chatterjee • Sample Content Previews</span>
          </div>
        </motion.div>

        {/* Single-Row Format Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter Doctor Authority Studio sample assets"
          className="flex items-center gap-2 overflow-x-auto pb-2 mb-7 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          {STUDIO_FILTERS.map((tab) => {
            const active = activeFilter === tab;
            return (
              <button
                key={tab}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveFilter(tab)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6] ${
                  active
                    ? 'bg-[#14B8A6] text-[#0B192C] border-[#14B8A6] shadow-xs'
                    : 'bg-[#111B2E] text-slate-300 border-white/10 hover:text-white hover:border-white/25'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Interactive Showcase Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10"
        >
          <AnimatePresence mode="popLayout">
            {filteredAssets.map((asset) => {
              const isThisReelPlaying = asset.kind === 'reel' && playingReelId === asset.id;
              return (
                <motion.article
                  key={asset.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className={`group flex flex-col rounded-2xl bg-[#111B2E] border transition-all overflow-hidden shadow-lg ${
                    isThisReelPlaying
                      ? 'border-[#14B8A6]/70 ring-1 ring-[#14B8A6]/30'
                      : 'border-white/10 hover:border-[#14B8A6]/45'
                  }`}
                >
                  {/* Visual Format Preview Header + Card Body */}
                  <button
                    type="button"
                    onClick={() => openAsset(asset)}
                    className="text-left flex-1 flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#14B8A6]"
                  >
                    <AssetPreviewFrame
                      asset={asset}
                      isPlaying={isThisReelPlaying}
                      isLoading={isThisReelPlaying && isLoadingReelAudio}
                      activeSegmentIdx={isThisReelPlaying ? playingSegmentIdx : -1}
                      onTogglePlayReel={(reel) => handleToggleReelPlay(reel)}
                    />

                    {/* Card Body */}
                    <div className="flex-1 flex flex-col p-5">
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold uppercase tracking-wider text-[#14B8A6]">
                          {asset.kind === 'reel' ? (
                            <Film className="w-3 h-3 shrink-0" aria-hidden="true" />
                          ) : asset.kind === 'carousel' ? (
                            <Layers className="w-3 h-3 shrink-0" aria-hidden="true" />
                          ) : (
                            <FileText className="w-3 h-3 shrink-0" aria-hidden="true" />
                          )}
                          <span className="whitespace-nowrap">{asset.metaPill}</span>
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 whitespace-nowrap">
                          {asset.languageTag}
                        </span>
                      </div>

                      <h3 className="font-serif text-xl font-semibold text-[#FAF9F6] group-hover:text-white leading-snug mb-2">
                        {asset.title}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-slate-300/90 leading-relaxed mb-4 flex-1">
                        {asset.subtitle}
                      </p>

                      <div className="pt-3.5 border-t border-white/10 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-300/90">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#14B8A6]" aria-hidden="true" />
                          <span>NMC Ethics Verified</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#14B8A6] group-hover:translate-x-0.5 transition-transform whitespace-nowrap">
                          <span>
                            {asset.kind === 'reel'
                              ? 'Open Script'
                              : asset.kind === 'carousel'
                              ? 'View Slides'
                              : 'Open Deck'}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </button>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* Interactive "30-Minute Doctor Monthly Effort" Workflow Bar */}
        <div className="rounded-2xl bg-[#111B2E] border border-white/10 p-5 sm:p-6 mb-6 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#14B8A6]/15 border border-[#14B8A6]/25 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4 text-[#14B8A6]" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#FAF9F6] leading-tight">
                  The 30-Minute Doctor Monthly Effort Workflow
                </h3>
              </div>
            </div>
            <span className="text-[11px] font-mono font-semibold text-[#14B8A6] whitespace-nowrap">
              1 Shoot / Month → Full Authority Calendar
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-3">
            {DOCTOR_MONTHLY_WORKFLOW.map((item, idx) => (
              <div key={item.step} className="relative flex items-stretch">
                <div className="flex-1 rounded-xl bg-white/[0.035] border border-white/10 p-4 flex flex-col justify-between">
                  <div className="font-mono text-[11px] font-semibold text-[#14B8A6] mb-1.5 tabular-nums">
                    {item.step} • {item.title}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.detail}</p>
                </div>

                {idx < DOCTOR_MONTHLY_WORKFLOW.length - 1 && (
                  <div
                    className="hidden lg:flex items-center justify-center px-1 text-[#14B8A6]/60 shrink-0"
                    aria-hidden="true"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* NMC Compliance Note */}
        <div className="rounded-xl bg-white/[0.03] border border-white/10 px-4 py-3 flex items-start sm:items-center gap-2.5 text-[11px] text-slate-400 leading-relaxed mb-8">
          <ShieldCheck className="w-4 h-4 text-[#14B8A6] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <p>
            All sample content follows National Medical Commission (NMC) ethical guidelines:
            educational awareness only, zero patient solicitation, zero guaranteed outcomes, and no
            unconsented patient imagery.
          </p>
        </div>

        {/* Section Navigation Links */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
          <button
            type="button"
            onClick={onJumpToVoice}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#111B2E] hover:bg-white/10 border border-white/15 rounded-xl transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6]"
          >
            <ArrowUp className="w-3.5 h-3.5 text-[#14B8A6]" aria-hidden="true" />
            <span>Hear 24/7 Voice Receptionist</span>
          </button>

          <button
            type="button"
            onClick={onJumpToBooking}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#0B192C] bg-[#14B8A6] hover:bg-[#5EEAD4] rounded-xl transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6]"
          >
            <span>Test Instant OPD Slot Picker</span>
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Interactive Modal Viewer (Teleprompter Script / Slide Carousel / Script Deck) */}
      <AnimatePresence>
        {selectedAsset && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeAsset}
            role="dialog"
            aria-modal="true"
            aria-label={selectedAsset.title}
            className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-[#111B2E] border border-white/15 shadow-2xl overflow-hidden text-[#FAF9F6]"
            >
              {/* Modal Header */}
              <div className="shrink-0 px-5 py-4 border-b border-white/10 bg-[#0B192C]/90 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#14B8A6]">
                      Sample Content Preview • {selectedAsset.metaPill}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-mono font-semibold text-emerald-300">
                      NMC Ethics Verified ✓
                    </span>
                  </div>
                  <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#FAF9F6] leading-tight">
                    {selectedAsset.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={closeAsset}
                  aria-label="Close preview modal"
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                {selectedAsset.kind === 'reel' && (
                  <ReelScriptModalBody
                    asset={selectedAsset}
                    largeText={largePrompterText}
                    onToggleLargeText={() => setLargePrompterText((prev) => !prev)}
                    isPlaying={playingReelId === selectedAsset.id}
                    isLoading={playingReelId === selectedAsset.id && isLoadingReelAudio}
                    activeSegmentIdx={
                      playingReelId === selectedAsset.id ? playingSegmentIdx : -1
                    }
                    onTogglePlay={() => handleToggleReelPlay(selectedAsset)}
                    onReplay={() => handleToggleReelPlay(selectedAsset, 0)}
                    onPlaySegment={(idx) => handleToggleReelPlay(selectedAsset, idx)}
                  />
                )}

                {selectedAsset.kind === 'carousel' && (
                  <CarouselModalBody
                    asset={selectedAsset}
                    currentIndex={carouselSlideIdx}
                    onSelectIndex={setCarouselSlideIdx}
                  />
                )}

                {selectedAsset.kind === 'faq-deck' && (
                  <FaqDeckModalBody asset={selectedAsset} />
                )}

                {selectedAsset.kind === 'hook-deck' && (
                  <HookDeckModalBody
                    asset={selectedAsset}
                    onOpenWhatsApp={() => {
                      closeAsset();
                      onJumpToWhatsApp();
                    }}
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ---------------- Visual Card Preview Header ---------------- */

function AssetPreviewFrame({
  asset,
  isPlaying,
  isLoading,
  activeSegmentIdx,
  onTogglePlayReel,
}: {
  asset: StudioAsset;
  isPlaying: boolean;
  isLoading: boolean;
  activeSegmentIdx: number;
  onTogglePlayReel: (asset: ReelAsset) => void;
}) {
  if (asset.kind === 'reel') {
    const activeSeg =
      activeSegmentIdx >= 0 && activeSegmentIdx < asset.segments.length
        ? asset.segments[activeSegmentIdx]
        : null;

    return (
      <div className="relative h-44 px-5 py-4 bg-gradient-to-br from-[#0F263D] via-[#0B192C] to-[#0E313B] border-b border-white/10 flex flex-col justify-between overflow-hidden">
        <div
          className="pointer-events-none absolute -right-8 -top-8 w-36 h-36 rounded-full bg-[#14B8A6]/18 blur-2xl"
          aria-hidden="true"
        />
        <div className="relative flex items-center justify-between gap-2">
          <span className="px-2 py-0.5 rounded bg-white/10 text-[9px] font-mono font-semibold uppercase tracking-wider text-slate-200">
            {isPlaying ? 'Voiceover Playing' : 'Sample Preview'}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0B192C]/80 border border-white/15 text-[10px] font-mono font-semibold text-[#14B8A6] tabular-nums">
            <Video className="w-3 h-3" aria-hidden="true" />
            <span>{asset.duration}</span>
          </span>
        </div>

        <div className="relative flex items-center gap-3.5">
          {/* Interactive Inline Play / Pause Voiceover Trigger */}
          <span
            role="button"
            tabIndex={0}
            aria-label={
              isPlaying
                ? `Pause voiceover for ${asset.title}`
                : `Play Dr. A. Chatterjee voiceover for ${asset.title}`
            }
            onClick={(e) => {
              e.stopPropagation();
              onTogglePlayReel(asset);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                onTogglePlayReel(asset);
              }
            }}
            className={`relative w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6] ${
              isPlaying
                ? 'bg-[#14B8A6] text-[#0B192C] border border-[#5EEAD4] shadow-[0_0_20px_rgba(20,184,166,0.45)]'
                : 'bg-[#14B8A6]/20 border border-[#14B8A6]/55 text-[#5EEAD4] hover:bg-[#14B8A6]/35 group-hover:scale-105'
            }`}
          >
            {isPlaying && !isLoading && (
              <motion.span
                animate={{ scale: [1, 1.35], opacity: [0.55, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
                className="pointer-events-none absolute inset-0 rounded-full border border-[#5EEAD4]"
                aria-hidden="true"
              />
            )}
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            ) : isPlaying ? (
              <Pause className="w-5 h-5 fill-current" aria-hidden="true" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
            )}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#5EEAD4]">
              {isPlaying && !isLoading ? (
                <span className="inline-flex items-end gap-[2px] h-2.5 shrink-0" aria-hidden="true">
                  {[0.6, 1, 0.7].map((h, i) => (
                    <motion.span
                      key={i}
                      animate={{ height: [`${h * 4}px`, `${h * 10}px`, `${h * 4}px`] }}
                      transition={{
                        duration: 0.55,
                        repeat: Infinity,
                        delay: i * 0.12,
                        ease: 'easeInOut',
                      }}
                      className="w-[2px] rounded-full bg-[#14B8A6]"
                    />
                  ))}
                </span>
              ) : (
                <Volume2 className="w-3 h-3 shrink-0" aria-hidden="true" />
              )}
              <span className="truncate">
                {isLoading
                  ? 'Loading Doctor Voice...'
                  : isPlaying && activeSeg
                  ? `${activeSeg.phase} (${activeSeg.timecode})`
                  : 'Listen to Doctor Script'}
              </span>
            </div>
            <div className="text-xs font-medium text-slate-200 line-clamp-2 leading-snug mt-0.5">
              {isPlaying && activeSeg
                ? activeSeg.spokenText.replace(/[“”]/g, '')
                : `Dr. A. Chatterjee • ${asset.platformTag}`}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (asset.kind === 'carousel') {
    return (
      <div className="relative h-44 px-5 py-4 bg-gradient-to-br from-[#132238] to-[#0B192C] border-b border-white/10 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-between gap-2">
          <span className="px-2 py-0.5 rounded bg-white/10 text-[9px] font-mono font-semibold uppercase tracking-wider text-slate-200">
            Sample Preview
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#14B8A6]/15 border border-[#14B8A6]/30 text-[10px] font-mono font-semibold text-[#5EEAD4] tabular-nums">
            1 / {asset.slideCount} Slides
          </span>
        </div>

        {/* Stacked Slide Deck Graphic */}
        <div className="relative mt-2 pr-4">
          <div className="absolute inset-x-3 -top-1.5 bottom-1.5 rounded-xl bg-white/[0.06] border border-white/10" />
          <div className="relative rounded-xl bg-[#FAF9F6] text-[#0B192C] p-3.5 shadow-md">
            <div className="text-[9px] font-mono font-semibold uppercase tracking-wider text-[#0F766E] mb-1">
              {asset.slides[0].tag}
            </div>
            <div className="font-serif text-sm font-semibold leading-snug line-clamp-2">
              {asset.slides[0].headline}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-44 px-5 py-4 bg-gradient-to-br from-[#102033] via-[#0D1A2B] to-[#0F2A33] border-b border-white/10 flex flex-col justify-between overflow-hidden">
      <div className="flex items-center justify-between gap-2">
        <span className="px-2 py-0.5 rounded bg-white/10 text-[9px] font-mono font-semibold uppercase tracking-wider text-slate-200">
          Sample Preview
        </span>
        <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-mono font-semibold text-slate-200 tabular-nums">
          {asset.metaPill}
        </span>
      </div>

      {/* Clean Mini Deck Rows */}
      <div className="space-y-1.5">
        {asset.kind === 'faq-deck'
          ? asset.rows.slice(0, 3).map((row) => (
              <div
                key={row.number}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/8 text-[11px]"
              >
                <span className="truncate text-slate-200">
                  <span className="font-mono text-[#14B8A6] mr-1.5">{row.number}</span>
                  {row.topic}
                </span>
                <span className="font-mono text-[9px] text-slate-400 shrink-0">
                  {row.duration}
                </span>
              </div>
            ))
          : asset.hooks.slice(0, 3).map((hook) => (
              <div
                key={hook.number}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/8 text-[11px]"
              >
                <span className="truncate text-slate-200">
                  <span className="font-mono text-[#14B8A6] mr-1.5">{hook.number}</span>
                  {hook.title.replace(/[“”]/g, '')}
                </span>
              </div>
            ))}
      </div>
    </div>
  );
}

/* ---------------- Modal 1: Teleprompter Script Modal ---------------- */

function ReelScriptModalBody({
  asset,
  largeText,
  onToggleLargeText,
  isPlaying,
  isLoading,
  activeSegmentIdx,
  onTogglePlay,
  onReplay,
  onPlaySegment,
}: {
  asset: ReelAsset;
  largeText: boolean;
  onToggleLargeText: () => void;
  isPlaying: boolean;
  isLoading: boolean;
  activeSegmentIdx: number;
  onTogglePlay: () => void;
  onReplay: () => void;
  onPlaySegment: (idx: number) => void;
}) {
  return (
    <div className="space-y-5">
      {/* Synchronized Doctor Voiceover Player Strip */}
      <div className="rounded-xl bg-[#0B192C] border border-[#14B8A6]/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#14B8A6] hover:bg-[#5EEAD4] text-[#0B192C] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            )}
            <span>
              {isLoading
                ? 'Loading...'
                : isPlaying
                ? 'Pause Voiceover'
                : 'Play Dr. Voiceover'}
            </span>
          </button>

          <button
            type="button"
            onClick={onReplay}
            aria-label="Replay reel voiceover from start"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Replay</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleLargeText}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-[#5EEAD4] bg-[#14B8A6]/10 hover:bg-[#14B8A6]/20 border border-[#14B8A6]/30 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Type className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{largeText ? 'Standard Script Size' : 'Teleprompter Large Text'}</span>
        </button>
      </div>

      {/* Metadata Pills */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
        <span className="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10 font-mono">
          Duration: {asset.duration}
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10">
          {asset.languageTag}
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10">
          {asset.platformTag}
        </span>
      </div>

      {/* Timed Script Segments */}
      <div className="space-y-3">
        {asset.segments.map((seg, i) => {
          const isSegActive = activeSegmentIdx === i;
          return (
            <div
              key={i}
              className={`rounded-xl bg-[#0B192C] border border-l-[3px] p-4 transition-all ${
                isSegActive
                  ? 'border-[#14B8A6]/55 border-l-[#14B8A6] ring-1 ring-[#14B8A6]/25 shadow-md'
                  : 'border-white/10 border-l-[#14B8A6]/70'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#14B8A6]">
                  {isSegActive && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-[#14B8A6] animate-pulse"
                      aria-hidden="true"
                    />
                  )}
                  <span>{seg.phase}</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onPlaySegment(i)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/[0.07] hover:bg-[#14B8A6]/20 text-[10px] font-mono text-slate-200 hover:text-[#5EEAD4] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="w-3 h-3" aria-hidden="true" />
                    <span>{isSegActive ? 'Speaking' : 'Listen'}</span>
                  </button>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    {seg.timecode}
                  </span>
                </div>
              </div>
              <p
                className={`text-[#FAF9F6] leading-relaxed font-normal ${
                  largeText ? 'text-lg sm:text-xl leading-loose' : 'text-sm sm:text-[15px]'
                }`}
              >
                {seg.spokenText}
              </p>
              <p className="mt-2.5 pt-2 border-t border-white/8 text-[11px] text-slate-400">
                <span className="font-semibold text-slate-300">Visual Cue:</span> {seg.visualCue}
              </p>
            </div>
          );
        })}
      </div>

      {asset.redFlagDisclaimer && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-400/30 p-3.5 flex items-start gap-2.5 text-xs text-rose-200 leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{asset.redFlagDisclaimer}</span>
        </div>
      )}

      {/* Shoot Checklist */}
      <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4">
        <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#14B8A6] mb-3">
          <CheckSquare className="w-4 h-4" aria-hidden="true" />
          <span>Doctor Shoot Checklist (Takes ~4 Minutes)</span>
        </div>
        <ul className="space-y-1.5 text-xs text-slate-300">
          {asset.shootChecklist.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#14B8A6] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------------- Modal 2: Interactive Slide Carousel Viewer ---------------- */

function CarouselModalBody({
  asset,
  currentIndex,
  onSelectIndex,
}: {
  asset: CarouselAsset;
  currentIndex: number;
  onSelectIndex: (idx: number) => void;
}) {
  const slide = asset.slides[currentIndex] ?? asset.slides[0];
  const total = asset.slides.length;

  const handlePrev = () => onSelectIndex(currentIndex > 0 ? currentIndex - 1 : total - 1);
  const handleNext = () => onSelectIndex(currentIndex < total - 1 ? currentIndex + 1 : 0);

  return (
    <div className="space-y-5">
      {/* Slide Canvas styled like editorial Instagram/LinkedIn medical slide */}
      <div className="relative max-w-md mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.slideNumber}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl bg-[#FAF9F6] text-[#0B192C] p-6 sm:p-7 min-h-[340px] flex flex-col justify-between shadow-xl border border-slate-200"
          >
            <div>
              <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-200">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#0F766E]">
                  {slide.tag}
                </span>
                <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums">
                  0{slide.slideNumber} / 0{total}
                </span>
              </div>

              <h4 className="font-serif text-2xl sm:text-[26px] font-semibold text-[#0B192C] leading-[1.18] mb-4">
                {slide.headline}
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed">{slide.body}</p>
            </div>

            <div className="pt-5 mt-6 border-t border-slate-200 space-y-3">
              <div className="rounded-xl bg-[#0F766E]/[0.08] border border-[#0F766E]/20 px-3.5 py-2.5 text-xs font-medium text-[#0B5D56]">
                <span className="font-semibold">Clinical Takeaway: </span>
                {slide.clinicalNote}
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                <span>Dr. A. Chatterjee • Apex Orthopaedic</span>
                <span>Salt Lake • Park Street</span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Prev / Next Navigation Buttons */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous slide"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Prev</span>
          </button>

          <div className="flex items-center gap-2" role="tablist" aria-label="Carousel slides">
            {asset.slides.map((s, idx) => (
              <button
                key={s.slideNumber}
                role="tab"
                type="button"
                aria-selected={idx === currentIndex}
                aria-label={`Go to slide ${s.slideNumber}`}
                onClick={() => onSelectIndex(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === currentIndex
                    ? 'w-6 bg-[#14B8A6]'
                    : 'w-2 bg-white/25 hover:bg-white/50'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next slide"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#14B8A6] hover:bg-[#5EEAD4] text-xs font-semibold text-[#0B192C] transition-colors cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Companion Post Caption Preview */}
      <div className="rounded-xl bg-[#0B192C] border border-white/10 p-4">
        <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#14B8A6] mb-1.5">
          Accompanying NMC-Safe Post Caption
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">{asset.captionPreview}</p>
      </div>
    </div>
  );
}

/* ---------------- Modal 3: Monthly FAQ Batch Script Deck ---------------- */

function FaqDeckModalBody({ asset }: { asset: FaqDeckAsset }) {
  return (
    <div className="space-y-4">
      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
        Every month our clinical research team curates 8 high-intent search questions Kolkata
        patients look up before booking an orthopaedic specialist — pre-formatted for a single
        30-minute teleprompter recording session.
      </p>

      <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0B192C]">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.04] text-[10px] font-mono uppercase tracking-wider text-slate-400">
              <th className="py-3 px-3.5">#</th>
              <th className="py-3 px-3.5">Search Topic &amp; Hook Title</th>
              <th className="py-3 px-3.5 hidden sm:table-cell">Intent</th>
              <th className="py-3 px-3.5 whitespace-nowrap">Format</th>
              <th className="py-3 px-3.5 whitespace-nowrap">Lang</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/8">
            {asset.rows.map((row) => (
              <tr key={row.number} className="hover:bg-white/[0.03] transition-colors">
                <td className="py-3 px-3.5 font-mono text-[#14B8A6] font-semibold tabular-nums align-top">
                  {row.number}
                </td>
                <td className="py-3 px-3.5 align-top">
                  <div className="font-semibold text-white">{row.topic}</div>
                  <div className="text-slate-400 mt-0.5 leading-snug">{row.hookTitle}</div>
                </td>
                <td className="py-3 px-3.5 text-slate-300 hidden sm:table-cell align-top">
                  {row.searchIntent}
                </td>
                <td className="py-3 px-3.5 font-mono text-[11px] text-slate-200 whitespace-nowrap align-top">
                  {row.format} · {row.duration}
                </td>
                <td className="py-3 px-3.5 text-slate-300 whitespace-nowrap align-top">
                  {row.language}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- Modal 4: Pre-Visit MRI & Second Opinion Hooks ---------------- */

function HookDeckModalBody({
  asset,
  onOpenWhatsApp,
}: {
  asset: HookDeckAsset;
  onOpenWhatsApp: () => void;
}) {
  return (
    <div className="space-y-4">
      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
        Short pre-education clips calm anxious patients before they ever step into the waiting room
        — and connect seamlessly to our Pillar 02 24/7 WhatsApp Triage Concierge.
      </p>

      <div className="space-y-3">
        {asset.hooks.map((hook) => (
          <div
            key={hook.number}
            className="rounded-xl bg-[#0B192C] border border-white/10 p-4 space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#14B8A6]/15 border border-[#14B8A6]/35 font-mono text-[10px] font-semibold text-[#14B8A6] shrink-0">
                  {hook.number}
                </span>
                <h4 className="font-serif text-base sm:text-lg font-semibold text-white">
                  {hook.title}
                </h4>
              </div>
              <Sparkles className="w-4 h-4 text-[#14B8A6]/70 shrink-0 mt-1" aria-hidden="true" />
            </div>

            <p className="text-xs text-slate-400">
              <span className="font-semibold text-slate-300">Patient Anxiety Solved:</span>{' '}
              {hook.patientAnxiety}
            </p>

            <blockquote className="pl-3 border-l-2 border-[#14B8A6] text-xs sm:text-[13px] text-[#FAF9F6] italic leading-relaxed">
              {hook.openingHook}
            </blockquote>

            <div className="pt-2 border-t border-white/8 flex items-center gap-1.5 text-[11px] text-[#5EEAD4]">
              <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{hook.whatsappBridge}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-2 flex justify-end">
        <button
          type="button"
          onClick={onOpenWhatsApp}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#14B8A6] hover:bg-[#5EEAD4] text-[#0B192C] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>Preview Connected Pillar 02 WhatsApp Triage</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
