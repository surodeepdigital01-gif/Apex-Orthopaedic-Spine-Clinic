import { motion } from 'framer-motion';
import { ArrowRight, MessageSquare, ShieldCheck, CalendarClock } from 'lucide-react';

interface HeroSectionProps {
  onBookSlotClick: (options?: {
    day?: 'Today' | 'Tomorrow' | 'Saturday';
    timeSlot?: string;
  }) => void;
  onWhatsAppTriageClick?: () => void;
}

const LIVE_HERO_SLOTS = ['5:30 PM', '6:15 PM', '7:00 PM'] as const;

export function HeroSection({
  onBookSlotClick,
  onWhatsAppTriageClick,
}: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden bg-[#FAF9F6] border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* LEFT COLUMN (7 cols): Clinical Authority & Reassurance */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            {/* Status Pill with Subtle Pulsing Teal Dot */}
            <div className="mb-6">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 shadow-xs text-xs font-medium text-[#0B192C]">
                <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#14B8A6] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#0F766E]" />
                </span>
                <span>
                  Same-Day MRI &amp; X-Ray Review • Salt Lake &amp; Park Street, Kolkata
                </span>
              </div>
            </div>

            {/* Editorial Serif Headline */}
            <h1
              className="font-serif font-semibold text-[#0B192C] tracking-tight leading-[1.08] mb-6"
              style={{ fontSize: 'clamp(2.35rem, 4.15vw, 3.75rem)', textWrap: 'balance' }}
            >
              Precision Joint &amp; Spine Care — Built Around Recovery{' '}
              <span className="text-[#0F766E]">Without Unnecessary Surgery.</span>
            </h1>

            {/* Crisp Clinical Subheadline */}
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
              Senior fellowship-trained orthopaedic specialists helping patients walk pain-free
              through conservative-first physiotherapy, targeted pain relief, and minimally invasive
              surgical care when truly needed.
            </p>

            {/* Dual Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-10">
              <button
                type="button"
                onClick={() => onBookSlotClick()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#0B5D56] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F766E]"
              >
                <span>Reserve Priority OPD Slot</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() =>
                  onWhatsAppTriageClick
                    ? onWhatsAppTriageClick()
                    : onBookSlotClick({ day: 'Today' })
                }
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B192C] bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B192C]"
              >
                <MessageSquare className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
                <span>1-Tap WhatsApp Triage</span>
              </button>
            </div>

            {/* 3-Column Clinical Trust Strip with Subtle Vertical Dividers */}
            <div className="grid grid-cols-3 divide-x divide-slate-200/80 pt-6 border-t border-slate-200/80 max-w-xl">
              <div className="pr-4">
                <div className="font-serif text-2xl sm:text-[28px] font-semibold text-[#0B192C] tabular-nums leading-none">
                  16+ Years
                </div>
                <div className="text-xs text-slate-600 mt-1.5 leading-snug">
                  Fellowship-Trained Ortho Experience
                </div>
              </div>

              <div className="px-4">
                <div className="font-serif text-2xl sm:text-[28px] font-semibold text-[#0F766E] tabular-nums leading-none">
                  78%
                </div>
                <div className="text-xs text-slate-600 mt-1.5 leading-snug">
                  Patients Recover Without Surgery
                </div>
              </div>

              <div className="pl-4">
                <div className="font-serif text-2xl sm:text-[28px] font-semibold text-[#0B192C] tabular-nums leading-none">
                  4.9★
                </div>
                <div className="text-xs text-slate-600 mt-1.5 leading-snug">
                  Verified Google Maps Rating
                </div>
              </div>
            </div>
          </motion.div>

          {/* RIGHT COLUMN (5 cols): Interactive Doctor Authority & Live Slot Card */}
          <motion.div
            id="lead-surgeon"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative"
          >
            {/* Subtle Ambient Radial Teal Glow Behind Card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-[2rem]"
              style={{
                background:
                  'radial-gradient(circle at 35% 25%, rgba(20, 184, 166, 0.16), transparent 58%), radial-gradient(circle at 75% 80%, rgba(15, 118, 110, 0.12), transparent 60%)',
              }}
            />

            <div className="relative rounded-3xl bg-white/95 backdrop-blur-sm border border-slate-200/80 shadow-2xl shadow-teal-900/5 overflow-hidden">
              {/* Architectural Clinic Reception Lounge Visual */}
              <div className="relative h-48 sm:h-52 w-full bg-[#EAE7DF] overflow-hidden">
                <img
                  src="/assets/aistudio/Gemini_Generated_Image_e7044070df95631b_b3aba222.png"
                  alt="Sunlit marble and fluted oak reception lounge at Apex Orthopaedic & Spine Clinic, Kolkata"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0B192C]/80 via-[#0B192C]/20 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 px-5 sm:px-6 pb-3.5 flex items-end justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-medium text-teal-200">
                      Boutique Orthopaedic Centre
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-white">
                      Salt Lake Sector I · Main OPD Lounge
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/95 text-[11px] font-semibold text-[#0F766E] whitespace-nowrap shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>WBMC Verified</span>
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-7 space-y-5">
                {/* 1. Header: Architectural AC Monogram + Credentials */}
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    aria-hidden="true"
                    className="w-12 h-12 rounded-xl bg-[#0B192C] flex items-center justify-center shrink-0 border border-slate-800"
                  >
                    <svg width="34" height="34" viewBox="0 0 40 40" fill="none">
                      <circle
                        cx="20"
                        cy="20"
                        r="16.5"
                        stroke="#14B8A6"
                        strokeOpacity="0.4"
                        strokeWidth="1"
                      />
                      <path
                        d="M20 7.5V32.5"
                        stroke="#14B8A6"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                      />
                      <text
                        x="20"
                        y="24.5"
                        textAnchor="middle"
                        fill="#FAF9F6"
                        fontFamily="Playfair Display, Georgia, serif"
                        fontSize="13.5"
                        fontWeight="600"
                        letterSpacing="0.06em"
                      >
                        AC
                      </text>
                    </svg>
                  </div>

                  <div className="min-w-0">
                    <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#0B192C] leading-snug">
                      Dr. A. Chatterjee, MS (Ortho), MCh
                    </h2>
                    <p className="text-xs sm:text-[13px] text-slate-600 mt-0.5">
                      Lead Joint Replacement &amp; Spine Specialist · Est. 2018
                    </p>
                  </div>
                </div>

                {/* 2. Subtle Custom SVG Orthopaedic Precision Graphic inside Soft #F0FDFA Banner */}
                <div className="rounded-2xl bg-[#F0FDFA] border border-[#0F766E]/15 px-4 py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] font-semibold text-[#0F766E] tracking-wide">
                    Clinical Focus
                  </div>
                  <div className="text-xs sm:text-[13px] font-semibold text-[#0B192C] mt-0.5">
                    Biomechanical Joint &amp; Spine Alignment
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    Physiotherapy-first • Minimally invasive when indicated
                  </div>
                </div>

                <svg
                  width="68"
                  height="52"
                  viewBox="0 0 68 52"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  {/* Alignment Axis */}
                  <line
                    x1="34"
                    y1="4"
                    x2="34"
                    y2="48"
                    stroke="#0F766E"
                    strokeWidth="1.2"
                    strokeDasharray="2.5 2.5"
                  />
                  {/* Upper Vertebral / Femoral Arc */}
                  <path
                    d="M16 14C22 19 46 19 52 14"
                    stroke="#0B192C"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                  {/* Precision Joint Space Disc */}
                  <ellipse
                    cx="34"
                    cy="26"
                    rx="14"
                    ry="4.5"
                    fill="#FFFFFF"
                    stroke="#0F766E"
                    strokeWidth="1.5"
                  />
                  {/* Lower Tibial / Lumbar Arc */}
                  <path
                    d="M16 38C22 33 46 33 52 38"
                    stroke="#0B192C"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                  <circle cx="34" cy="26" r="2" fill="#0F766E" />
                </svg>
              </div>

              {/* 3. Interactive "Next Available OPD Slots (Today)" Widget */}
              <div className="pt-1">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B192C]">
                    <CalendarClock className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
                    <span>Next Available OPD Slots (Today)</span>
                  </div>
                </div>

                <div className="text-[11px] font-medium text-slate-500 mb-3">
                  Salt Lake Sector I • Evening OPD
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {LIVE_HERO_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => onBookSlotClick({ day: 'Today', timeSlot: slot })}
                      className="group px-3 py-2.5 rounded-xl bg-[#FAF9F6] hover:bg-[#0F766E] border border-slate-200/90 hover:border-[#0F766E] text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                    >
                      <span className="block font-mono text-xs sm:text-[13px] font-semibold text-[#0B192C] group-hover:text-white tabular-nums whitespace-nowrap">
                        {slot}
                      </span>
                      <span className="block text-[10px] text-[#0F766E] group-hover:text-teal-100 font-medium mt-0.5 whitespace-nowrap">
                        Select Slot
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Bottom Ethical Assurance Strip */}
              <div className="pt-4 border-t border-slate-200/80 text-[11px] text-slate-500 leading-relaxed text-center">
                NMC-Compliant Practice • Transparent Procedure Counseling • Pre-Visit MRI Review
              </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
