import { useState, useEffect, useRef, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BadgeCheck,
  RotateCcw,
  Send,
  ArrowRight,
  ArrowDown,
  MapPin,
  Clock,
  ShieldAlert,
  CheckCircle2,
  CheckCheck,
  Activity,
  Lock,
  Smartphone,
} from 'lucide-react';
import { WHATSAPP_DEMO_NUMBER } from '../data/clinicData';
import {
  runLocalFallbackRouter,
  type LanguageLabel,
  type LeadStatus,
  type ConciergeAiResponse,
} from '../utils/whatsappFallback';

type LanguageKey = 'english' | 'hinglish' | 'bengali';

interface ChatMessage {
  id: string;
  sender: 'patient' | 'bot';
  text: string;
  time: string;
  suggestedReplies?: string[];
  bookingCard?: {
    bookingId: string;
    slot: string;
    doctor: string;
    location: string;
    checklist: string[];
  };
  isEscalation?: boolean;
}

interface WhatsAppConciergeSectionProps {
  onJumpToBooking: (options?: {
    day?: 'Today' | 'Tomorrow' | 'Saturday';
    timeSlot?: string;
  }) => void;
}

const LANGUAGE_OPTIONS: { key: LanguageKey; label: LanguageLabel }[] = [
  { key: 'english', label: 'English (India)' },
  { key: 'hinglish', label: 'Hinglish' },
  { key: 'bengali', label: 'Bengali' },
];

const INITIAL_CONVERSATIONS: Record<
  LanguageKey,
  {
    patientOpening: string;
    botGreeting: string;
    suggestedReplies: string[];
    intent: string;
  }
> = {
  english: {
    patientOpening:
      "Hi, I've had sharp lower-back pain for 3 days. Is Dr. Chatterjee available tomorrow evening?",
    botGreeting:
      'Hello! Yes, Dr. A. Chatterjee has evening OPD tomorrow at Salt Lake Sector I (5:00 PM – 8:30 PM). To guide you properly, is the pain mild stiffness or is it radiating down your leg?',
    suggestedReplies: [
      'Mild stiffness / pain',
      'Severe pain / radiating leg pain',
      'Reserve 5:30 PM Slot',
    ],
    intent: 'Tomorrow Evening OPD Check',
  },
  hinglish: {
    patientOpening:
      'Namaste, mujhe 3 din se knee aur back pain hai. Kya kal shaam Doctor available hain?',
    botGreeting:
      'Namaste! Ji haan, Dr. A. Chatterjee kal shaam Salt Lake Sector I OPD (5:00 PM – 8:30 PM) mein available hain. Sahi slot aur advice ke liye, kya dard halka hai ya bahut tez?',
    suggestedReplies: [
      'Mild stiffness / pain',
      'Severe pain / radiating leg pain',
      'Reserve 5:30 PM Slot',
    ],
    intent: 'Hinglish OPD Slot Check',
  },
  bengali: {
    patientOpening:
      'নমস্কার, ৩ দিন ধরে আমার হাঁটুতে ব্যথা হচ্ছে। কাল সন্ধ্যায় ডাক্তারবাবু বসবেন?',
    botGreeting:
      'নমস্কার! হ্যাঁ, ডঃ এ. চ্যাটার্জি আগামীকাল সন্ধ্যায় সল্টলেক সেক্টর I ক্লিনিকে (৫:০০ PM – ৮:৩০ PM) বসবেন। আপনার ব্যথা কি হালকা না তীব্র?',
    suggestedReplies: [
      'Mild stiffness / pain',
      'Severe pain / radiating leg pain',
      'Reserve 5:30 PM Slot',
    ],
    intent: 'Bengali OPD Slot Check',
  },
};

const RESET_WELCOME_MESSAGE =
  'Hello! Welcome to Apex Orthopaedic & Spine Clinic. How can I help you today — checking OPD timings, asking about pain/injury, or booking a consultation?';

const RESET_STARTER_CHIPS = [
  'Check OPD timings',
  'Knee or back pain',
  'Consultation fee & MRI',
];

const FOLLOW_UP_TIMELINE = [
  { stage: 'Instant', detail: 'Slot confirmed + Google Maps pin' },
  { stage: '2 Hrs Prior', detail: 'Automated visit reminder alert' },
  { stage: 'Day 3', detail: 'Post-visit physio & pain check-in' },
  { stage: 'Day 30', detail: 'Follow-up recall & review prompt' },
] as const;

const QUICK_TEST_PROMPTS = [
  'OPD consultation fee?',
  'Park Street timings?',
  'Morning 10:30 AM slot?',
] as const;

function getCurrentTimeLabel(): string {
  return new Date().toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function WhatsAppConciergeSection({
  onJumpToBooking,
}: WhatsAppConciergeSectionProps) {
  const [language, setLanguage] = useState<LanguageKey>('english');
  const [detectedLanguage, setDetectedLanguage] =
    useState<LanguageLabel>('English (India)');
  const [leadStatus, setLeadStatus] = useState<LeadStatus>('WARM LEAD');
  const [intent, setIntent] = useState<string>(
    INITIAL_CONVERSATIONS.english.intent
  );
  const [selectedSlot, setSelectedSlot] = useState<string>('Pending Selection');
  const [responseSpeed, setResponseSpeed] = useState<string>('3.8s');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [customInput, setCustomInput] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const init = INITIAL_CONVERSATIONS.english;
    return [
      { id: 'init-p', sender: 'patient', text: init.patientOpening, time: '9:42 PM' },
      {
        id: 'init-b',
        sender: 'bot',
        text: init.botGreeting,
        time: '9:42 PM',
        suggestedReplies: init.suggestedReplies,
      },
    ];
  });

  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const requestSeqRef = useRef<number>(0);

  const switchLanguageShowcase = (nextLang: LanguageKey) => {
    requestSeqRef.current += 1;
    const langLabel =
      LANGUAGE_OPTIONS.find((l) => l.key === nextLang)?.label ?? 'English (India)';
    const init = INITIAL_CONVERSATIONS[nextLang];

    setLanguage(nextLang);
    setDetectedLanguage(langLabel);
    setLeadStatus('WARM LEAD');
    setIntent(init.intent);
    setSelectedSlot('Pending Selection');
    setResponseSpeed('3.8s');
    setIsTyping(false);
    setMessages([
      {
        id: `${nextLang}-p-${Date.now()}`,
        sender: 'patient',
        text: init.patientOpening,
        time: '9:42 PM',
      },
      {
        id: `${nextLang}-b-${Date.now()}`,
        sender: 'bot',
        text: init.botGreeting,
        time: '9:42 PM',
        suggestedReplies: init.suggestedReplies,
      },
    ]);
  };

  const handleResetChat = () => {
    requestSeqRef.current += 1;
    const langLabel =
      LANGUAGE_OPTIONS.find((l) => l.key === language)?.label ?? 'English (India)';
    setDetectedLanguage(langLabel);
    setLeadStatus('WARM LEAD');
    setIntent('General Greeting');
    setSelectedSlot('Pending Selection');
    setIsTyping(false);
    setCustomInput('');
    setMessages([
      {
        id: `reset-welcome-${Date.now()}`,
        sender: 'bot',
        text: RESET_WELCOME_MESSAGE,
        time: getCurrentTimeLabel(),
        suggestedReplies: RESET_STARTER_CHIPS,
      },
    ]);
  };

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTo({
        top: chatScrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, isTyping]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isTyping) return;

    const currentSeq = ++requestSeqRef.current;
    const timeLabel = getCurrentTimeLabel();
    const activeLangLabel =
      LANGUAGE_OPTIONS.find((l) => l.key === language)?.label ?? 'English (India)';

    const historySnapshot = messages.map((m) => ({
      sender: m.sender,
      text: m.text,
    }));

    setMessages((prev) => [
      ...prev.map((m) => ({ ...m, suggestedReplies: undefined })),
      { id: `u-${Date.now()}`, sender: 'patient', text: trimmed, time: timeLabel },
    ]);
    setIsTyping(true);

    const startedAt = performance.now();
    let aiResult: ConciergeAiResponse | null = null;

    try {
      const response = await fetch('/api/whatsapp-concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historySnapshot,
          activeLanguage: activeLangLabel,
          latestUserMessage: trimmed,
        }),
      });

      if (response.ok) {
        const data = (await response.json()) as ConciergeAiResponse;
        if (data && typeof data.reply === 'string' && data.reply.trim()) {
          aiResult = data;
        }
      }
    } catch {
      aiResult = null;
    }

    if (!aiResult) {
      await new Promise((resolve) => setTimeout(resolve, 450));
      aiResult = runLocalFallbackRouter(
        trimmed,
        activeLangLabel,
        messages.length,
        selectedSlot
      );
    }

    if (currentSeq !== requestSeqRef.current) {
      return;
    }

    const elapsedSec = Math.max(
      0.8,
      Math.round(((performance.now() - startedAt) / 1000) * 10) / 10
    );

    setIsTyping(false);
    setResponseSpeed(`${elapsedSec}s`);
    setDetectedLanguage(aiResult.detectedLanguage);
    setLeadStatus(aiResult.leadStatus);
    setIntent(aiResult.intent);
    if (aiResult.selectedSlot) {
      setSelectedSlot(aiResult.selectedSlot);
    }

    const isParkStreetSlot = aiResult.selectedSlot
      .toLowerCase()
      .includes('park street');

    const bookingCard = aiResult.confirmBooking
      ? {
          bookingId: `APX-WA-${Math.floor(1000 + Math.random() * 9000)}`,
          slot:
            aiResult.selectedSlot && aiResult.selectedSlot !== 'Pending Selection'
              ? aiResult.selectedSlot
              : 'Tomorrow · 5:30 PM (Salt Lake)',
          doctor: 'Dr. A. Chatterjee, MS (Ortho), MCh',
          location: isParkStreetSlot
            ? 'Suite 304, 18 Park Street Annex (250m from Metro Gate 3)'
            : 'CD-48, Salt Lake Sector I (400m from City Centre I)',
          checklist: [
            'Carry prior X-ray / MRI films & blood reports',
            'Wear loose clothing for knee/spine exam',
            'Arrive 10 mins prior for digital check-in',
          ],
        }
      : undefined;

    setMessages((prev) => [
      ...prev,
      {
        id: `b-${Date.now()}`,
        sender: 'bot',
        text: aiResult.reply,
        time: getCurrentTimeLabel(),
        suggestedReplies: aiResult.suggestedReplies?.slice(0, 3),
        isEscalation: aiResult.leadStatus === 'URGENT ESCALATION',
        bookingCard,
      },
    ]);
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customInput.trim() || isTyping) return;
    const msg = customInput;
    setCustomInput('');
    void sendMessage(msg);
  };

  const leadBadgeClasses =
    leadStatus === 'URGENT ESCALATION'
      ? 'bg-rose-500/15 text-rose-300 border-rose-400/30'
      : leadStatus === 'HOT LEAD'
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
      : 'bg-amber-500/15 text-amber-300 border-amber-400/30';

  const realWhatsAppDemoUrl = `https://wa.me/${WHATSAPP_DEMO_NUMBER}?text=${encodeURIComponent(
    'Hi Clinic Growth Helpers! I just tested the Apex Orthopaedic Pillar 02 WhatsApp Concierge Demo and want to test it on my WhatsApp.'
  )}`;

  return (
    <section
      id="pillar-02-whatsapp"
      className="no-print relative overflow-hidden scroll-mt-24 py-10 lg:py-5 bg-[#0B192C] text-[#FAF9F6] border-b border-white/10"
    >
      {/* Subtle Ambient Background Glow */}
      <div
        className="pointer-events-none absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full bg-[#0F766E]/18 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 right-0 w-[440px] h-[440px] rounded-full bg-[#14B8A6]/10 blur-[120px]"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
        {/* Section Header + Language Switcher */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 mb-4 xl:mb-5"
        >
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold text-[#14B8A6] tracking-wide mb-1">
              <span
                className="inline-block w-2 h-2 rounded-full bg-[#14B8A6] animate-pulse"
                aria-hidden="true"
              />
              <span>PILLAR 02 LIVE DEMO • Official Meta WhatsApp Cloud API</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-[31px] xl:text-[34px] font-semibold text-[#FAF9F6] tracking-tight leading-[1.15] mb-1">
              Experience Our 24/7 Bilingual WhatsApp Concierge
            </h2>
            <p className="text-xs sm:text-sm text-slate-300/95 leading-snug max-w-2xl">
              Test how Apex Orthopaedic answers late-night inquiries in under 5 seconds — triaging
              knee, spine &amp; sports injuries and booking OPD slots automatically.
            </p>
          </div>

          {/* Single-Row Language Switcher */}
          <div
            role="tablist"
            aria-label="Select WhatsApp Concierge language"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/[0.06] border border-white/10 self-start lg:self-auto shrink-0"
          >
            {LANGUAGE_OPTIONS.map((item) => {
              const active = language === item.key;
              return (
                <button
                  key={item.key}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => switchLanguageShowcase(item.key)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6] ${
                    active
                      ? 'bg-[#0F766E] text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Split-Screen Interactive Demo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch lg:h-[528px] xl:h-[560px]">
          {/* LEFT (5 cols): Realistic WhatsApp Business Phone Frame */}
          <div className="lg:col-span-5 h-[520px] lg:h-full min-h-0 flex flex-col">
            <div className="flex-1 min-h-0 p-[6px] rounded-[2rem] bg-gradient-to-b from-slate-600/40 via-[#15283E] to-[#0D1E31] shadow-[0_24px_60px_-18px_rgba(0,0,0,0.65)] ring-1 ring-white/15 flex flex-col">
              <div className="flex-1 min-h-0 flex flex-col rounded-[1.6rem] overflow-hidden bg-[#EFEAE2]">
                {/* WhatsApp Business Header */}
                <div className="shrink-0 bg-[#075E54] text-white px-4 py-3 flex items-center justify-between gap-3 border-b border-black/10">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative shrink-0">
                      <div className="w-10 h-10 rounded-full bg-[#0B192C] border border-white/25 flex items-center justify-center font-serif text-sm font-semibold text-[#14B8A6]">
                        AC
                      </div>
                      <span
                        className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#25D366] ring-2 ring-[#075E54]"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-white truncate">
                          Apex Orthopaedic &amp; Spine Clinic
                        </span>
                        <BadgeCheck
                          className="w-4 h-4 text-[#25D366] shrink-0"
                          aria-label="Verified Business Account"
                        />
                      </div>
                      <div className="text-[11px] text-emerald-100/90 leading-tight">
                        Official Business Account • Replies in &lt;5s
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetChat}
                    aria-label="Reset WhatsApp demo conversation"
                    title="Reset conversation"
                    className="p-2 rounded-full text-emerald-100 hover:text-white hover:bg-white/15 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>

                {/* Chat Thread Area */}
                <div
                  ref={chatScrollRef}
                  className="flex-1 min-h-0 px-3.5 py-3 space-y-3 overflow-y-auto text-[#0B192C]"
                  style={{
                    backgroundImage:
                      'radial-gradient(rgba(11, 25, 44, 0.055) 1px, transparent 1px)',
                    backgroundSize: '18px 18px',
                  }}
                >
                  {/* Date Pill + Business Encryption Notice */}
                  <div className="flex flex-col items-center gap-1.5 pb-0.5">
                    <span className="px-2.5 py-0.5 rounded-md bg-white/90 text-[10px] font-mono font-semibold text-slate-600 shadow-2xs border border-black/5">
                      TODAY • 9:42 PM (AFTER OPD HOURS)
                    </span>
                    <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FDF4D7]/90 border border-amber-200/70 text-[10px] text-slate-700 leading-tight text-center max-w-[92%]">
                      <Lock className="w-2.5 h-2.5 shrink-0 text-amber-700" aria-hidden="true" />
                      <span>Messages are encrypted. AI triage demo — not a medical emergency line.</span>
                    </div>
                  </div>

                  <AnimatePresence initial={false}>
                    {messages.map((msg) => (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className={`flex flex-col ${
                          msg.sender === 'patient' ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-[0_1px_1px_rgba(0,0,0,0.08)] ${
                            msg.sender === 'patient'
                              ? 'bg-[#D9FDD3] text-[#0B192C] rounded-tr-xs border border-emerald-900/5'
                              : msg.isEscalation
                              ? 'bg-rose-50 border border-rose-200 text-[#0B192C] rounded-tl-xs'
                              : 'bg-white text-[#0B192C] rounded-tl-xs border border-black/5'
                          }`}
                        >
                          <p className="whitespace-pre-line">{msg.text}</p>

                          {/* Confirmed OPD Booking Card inside WhatsApp */}
                          {msg.bookingCard && (
                            <div className="mt-2.5 p-3 rounded-xl bg-[#FAF9F6] border border-slate-200 text-xs space-y-2">
                              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-200">
                                <span className="inline-flex items-center gap-1 font-semibold text-[#0F766E]">
                                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>OPD Pass Confirmed</span>
                                </span>
                                <span className="font-mono font-semibold text-[#0B192C] tabular-nums">
                                  {msg.bookingCard.bookingId}
                                </span>
                              </div>
                              <div className="space-y-1 text-slate-700">
                                <div className="font-semibold text-[#0B192C]">
                                  {msg.bookingCard.slot}
                                </div>
                                <div>{msg.bookingCard.doctor}</div>
                                <div className="flex items-start gap-1 text-[11px] text-[#0F766E]">
                                  <MapPin className="w-3 h-3 shrink-0 mt-0.5" aria-hidden="true" />
                                  <span>{msg.bookingCard.location}</span>
                                </div>
                              </div>
                              <div className="pt-1.5 border-t border-slate-200 text-[11px] text-slate-600 space-y-0.5">
                                <div className="font-semibold text-[#0B192C]">
                                  Pre-Visit Checklist:
                                </div>
                                {msg.bookingCard.checklist.map((item, i) => (
                                  <div key={i}>• {item}</div>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="flex items-center justify-end gap-1 text-[10px] text-slate-500 mt-1 font-mono tabular-nums leading-none">
                            <span>{msg.time}</span>
                            {msg.sender === 'patient' && (
                              <CheckCheck
                                className="w-3.5 h-3.5 text-[#53BDEB]"
                                aria-label="Read"
                              />
                            )}
                          </div>
                        </div>

                        {/* Dynamic Context-Aware Quick-Reply Chips */}
                        {msg.suggestedReplies && msg.suggestedReplies.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5 max-w-[96%]">
                            {msg.suggestedReplies.map((chip) => {
                              const isUrgentChip = /severe|radiat|emergency/i.test(chip);
                              const isHoldChip = /hold|reserve|book/i.test(chip);
                              return (
                                <button
                                  key={chip}
                                  type="button"
                                  disabled={isTyping}
                                  onClick={() => void sendMessage(chip)}
                                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                                    isUrgentChip
                                      ? 'bg-rose-50 hover:bg-rose-100 text-rose-800 border-rose-200'
                                      : isHoldChip
                                      ? 'bg-[#0F766E] hover:bg-[#0B5D56] text-white border-[#0F766E] shadow-xs'
                                      : 'bg-white hover:bg-slate-50 text-[#0F766E] border-slate-200 shadow-2xs'
                                  }`}
                                >
                                  {chip}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {/* Animated Typing Indicator */}
                  {isTyping && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-start"
                    >
                      <div className="bg-white border border-black/5 rounded-2xl rounded-tl-xs px-3.5 py-2 text-xs text-slate-500 shadow-2xs font-medium inline-flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" />
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce"
                          style={{ animationDelay: '120ms' }}
                        />
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce"
                          style={{ animationDelay: '240ms' }}
                        />
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Quick Test Prompts Bar (grounds the bottom of the screen cleanly) */}
                <div className="shrink-0 bg-[#E6E1D6]/85 border-t border-black/5 px-3 py-2 flex items-center gap-1.5 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                  <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider shrink-0 mr-0.5">
                    Ask:
                  </span>
                  {QUICK_TEST_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={isTyping}
                      onClick={() => void sendMessage(prompt)}
                      className="px-2.5 py-1 rounded-full bg-white/90 hover:bg-white text-[11px] font-medium text-[#0B192C] border border-black/8 whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                {/* Bottom Interactive Chat Input */}
                <form
                  onSubmit={handleFormSubmit}
                  className="shrink-0 bg-[#F0F2F5] px-3 py-2.5 border-t border-slate-200/80 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="Type a message (e.g. 'monday 10:30 am slot')..."
                    aria-label="Type a patient message for the WhatsApp Concierge"
                    className="flex-1 min-w-0 px-3.5 py-2 text-xs sm:text-[13px] bg-white text-[#0B192C] placeholder:text-slate-400 rounded-full border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                  />
                  <button
                    type="submit"
                    disabled={isTyping || !customInput.trim()}
                    aria-label="Send message"
                    className="w-9 h-9 rounded-full bg-[#0F766E] hover:bg-[#0B5D56] disabled:opacity-50 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* RIGHT (7 cols): Live Reception Triage & CRM Panel */}
          <div className="lg:col-span-7 lg:h-full min-h-0 flex flex-col gap-3.5 xl:gap-4">
            {/* Card A — Live Patient Triage Status */}
            <div className="flex-1 min-h-0 rounded-2xl bg-[#10233A]/90 border border-white/10 p-4 sm:p-5 flex flex-col justify-between shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#14B8A6]/15 border border-[#14B8A6]/25 flex items-center justify-center shrink-0">
                    <Activity className="w-4 h-4 text-[#14B8A6]" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-white leading-tight">
                      Live Reception Triage &amp; CRM Sync
                    </h3>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold border ${leadBadgeClasses}`}
                >
                  {leadStatus === 'URGENT ESCALATION' ? (
                    <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        leadStatus === 'HOT LEAD' ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span>{leadStatus}</span>
                </span>
              </div>

              <dl className="flex-1 grid grid-cols-2 lg:grid-cols-3 gap-2.5 pt-3.5 content-stretch text-sm">
                <div className="p-3 rounded-xl bg-white/[0.035] border border-white/[0.08] flex flex-col justify-center">
                  <dt className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Response Speed
                  </dt>
                  <dd className="font-mono text-lg font-semibold text-[#14B8A6] tabular-nums leading-none">
                    {responseSpeed}
                  </dd>
                </div>

                <div className="p-3 rounded-xl bg-white/[0.035] border border-white/[0.08] flex flex-col justify-center">
                  <dt className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Captured Window
                  </dt>
                  <dd className="font-mono text-[13px] font-semibold text-white tabular-nums leading-snug">
                    9:42 PM After-Hours
                  </dd>
                </div>

                <div className="p-3 rounded-xl bg-white/[0.035] border border-white/[0.08] flex flex-col justify-center">
                  <dt className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Detected Language
                  </dt>
                  <dd className="text-[13px] font-semibold text-white leading-snug">
                    {detectedLanguage}
                  </dd>
                </div>

                <div className="p-3 rounded-xl bg-white/[0.035] border border-white/[0.08] flex flex-col justify-center">
                  <dt className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Detected Intent
                  </dt>
                  <dd
                    className="text-[13px] font-semibold text-white leading-snug line-clamp-1"
                    title={intent}
                  >
                    {intent}
                  </dd>
                </div>

                <div className="p-3 rounded-xl bg-white/[0.035] border border-white/[0.08] flex flex-col justify-center">
                  <dt className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Selected Slot
                  </dt>
                  <dd
                    className={`font-mono text-[13px] font-semibold tabular-nums leading-snug line-clamp-1 ${
                      selectedSlot === 'Pending Selection' ? 'text-slate-300' : 'text-[#14B8A6]'
                    }`}
                    title={selectedSlot}
                  >
                    {selectedSlot}
                  </dd>
                </div>

                <div className="p-3 rounded-xl bg-white/[0.035] border border-white/[0.08] flex flex-col justify-center">
                  <dt className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Clinic Sync
                  </dt>
                  <dd className="text-[13px] font-semibold text-white leading-snug">
                    Reception + Dr. App
                  </dd>
                </div>
              </dl>
            </div>

            {/* Card B — Automated Follow-Up Timeline (No-Show Reducer) */}
            <div className="shrink-0 rounded-2xl bg-[#10233A]/90 border border-white/10 p-4 sm:p-5 shadow-lg">
              <div className="flex items-center justify-between gap-2 mb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#14B8A6]/15 border border-[#14B8A6]/25 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-[#14B8A6]" aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-white leading-tight">
                    Automated Follow-Up Timeline
                  </h3>
                </div>
                <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  No-Show Reducer
                </span>
              </div>

              <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-3">
                {/* Connecting horizontal rail on desktop */}
                <div
                  className="hidden lg:block pointer-events-none absolute top-[11px] left-[12px] right-[20%] h-px bg-gradient-to-r from-[#14B8A6]/60 via-[#14B8A6]/35 to-white/15"
                  aria-hidden="true"
                />
                {FOLLOW_UP_TIMELINE.map((step, index) => (
                  <div key={step.stage} className="relative flex flex-col">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="relative z-10 inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0B192C] border border-[#14B8A6]/60 font-mono text-[10px] font-semibold text-[#14B8A6] tabular-nums shrink-0">
                        0{index + 1}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-white whitespace-nowrap">
                        {step.stage}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-snug pl-0.5">{step.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Card C — Action Footer (aligned flush with bottom of phone frame) */}
            <div className="shrink-0 rounded-2xl bg-gradient-to-br from-[#0F766E]/25 via-[#0E3140]/80 to-[#0D2136] border border-[#14B8A6]/30 p-4 sm:p-5 shadow-lg">
              <div className="flex items-start justify-between gap-3 mb-3.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-[#14B8A6] shrink-0" aria-hidden="true" />
                    <h3 className="text-[15px] font-semibold text-white leading-tight">
                      Try this live workflow on your own phone
                    </h3>
                  </div>
                  <p className="text-xs text-slate-300 mt-1 leading-snug">
                    Send a real test trigger to our demo WhatsApp line, or jump straight to the live OPD slot picker below.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={realWhatsAppDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#14B8A6] hover:text-[#0B192C] rounded-xl transition-colors whitespace-nowrap shadow-sm"
                >
                  <span>Test on Your Real WhatsApp</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() =>
                    onJumpToBooking({ day: 'Tomorrow', timeSlot: '5:30 PM' })
                  }
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-white/[0.04] hover:bg-white/10 border border-white/20 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Jump to Live OPD Slot Picker</span>
                  <ArrowDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
