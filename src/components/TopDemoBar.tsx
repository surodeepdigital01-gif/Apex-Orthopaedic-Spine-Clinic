import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { MAIN_SITE_URL } from '../data/clinicData';

interface TopDemoBarProps {
  onScrollToWebsite?: () => void;
  onScrollToWhatsApp?: () => void;
  onScrollToVoice?: () => void;
  onScrollToStudio?: () => void;
  onScrollToRevenue?: () => void;
}

type PillarId = '01' | '02' | '03' | '04' | '05';

const PILLARS: { id: PillarId; label: string; targetId: string }[] = [
  { id: '01', label: '01 Website', targetId: 'top' },
  { id: '02', label: '02 WhatsApp AI', targetId: 'pillar-02-whatsapp' },
  { id: '03', label: '03 Voice AI', targetId: 'pillar-03-voice' },
  { id: '04', label: '04 Authority Studio', targetId: 'pillar-04-studio' },
  { id: '05', label: '05 Revenue Engine', targetId: 'pillar-05-revenue' },
];

export function TopDemoBar({
  onScrollToWebsite,
  onScrollToWhatsApp,
  onScrollToVoice,
  onScrollToStudio,
  onScrollToRevenue,
}: TopDemoBarProps) {
  const [activePillar, setActivePillar] = useState<PillarId>('01');
  const [hoveredPillar, setHoveredPillar] = useState<PillarId | null>(null);
  const manualLockUntilRef = useRef<number>(0);

  const highlightedPillar = hoveredPillar ?? activePillar;

  // Automatically glide the green pill to the pillar currently in view while scrolling
  useEffect(() => {
    const sections: { id: PillarId; elId: string }[] = [
      { id: '05', elId: 'pillar-05-revenue' },
      { id: '04', elId: 'pillar-04-studio' },
      { id: '03', elId: 'pillar-03-voice' },
      { id: '02', elId: 'pillar-02-whatsapp' },
    ];

    let rafId: number | null = null;

    const updateActiveFromScroll = () => {
      rafId = null;
      if (Date.now() < manualLockUntilRef.current) return;

      const probeLine = window.scrollY + Math.min(260, window.innerHeight * 0.35);
      let nextActive: PillarId = '01';

      for (const sec of sections) {
        const el = document.getElementById(sec.elId);
        if (!el) continue;
        if (probeLine >= el.offsetTop) {
          nextActive = sec.id;
          break;
        }
      }

      setActivePillar((prev) => (prev === nextActive ? prev : nextActive));
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateActiveFromScroll);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    updateActiveFromScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handlePillarSelect = (pillarId: PillarId, targetId: string) => {
    setActivePillar(pillarId);
    setHoveredPillar(null);
    manualLockUntilRef.current = Date.now() + 900;

    const cbMap: Record<PillarId, (() => void) | undefined> = {
      '01': onScrollToWebsite,
      '02': onScrollToWhatsApp,
      '03': onScrollToVoice,
      '04': onScrollToStudio,
      '05': onScrollToRevenue,
    };

    const cb = cbMap[pillarId];
    if (cb) {
      cb();
    } else if (targetId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="no-print bg-[#0B192C] text-slate-200 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center justify-between gap-2 xl:gap-3 text-xs">
        {/* Left: System Identifier */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="font-mono text-[10px] xl:text-[11px] font-semibold text-[#14B8A6] tracking-wide whitespace-nowrap">
            <span className="hidden xl:inline">CGH LIVE 5-PILLAR SYSTEM</span>
            <span className="xl:hidden">CGH 5-PILLAR SYSTEM</span>
          </span>
        </div>

        {/* Center: All 5 Live Pillar Switcher Pills with Magnetic Sliding Green Highlight */}
        <nav
          aria-label="Clinic Growth Helpers 5-Pillar System"
          onMouseLeave={() => setHoveredPillar(null)}
          className="hidden md:flex items-center gap-1 xl:gap-1.5 p-0.5 rounded-lg bg-white/[0.04] border border-white/[0.08] overflow-x-auto min-w-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          {PILLARS.map((pillar) => {
            const isHighlighted = highlightedPillar === pillar.id;
            const isSelected = activePillar === pillar.id;

            return (
              <button
                key={pillar.id}
                type="button"
                aria-current={isSelected ? 'true' : undefined}
                onMouseEnter={() => setHoveredPillar(pillar.id)}
                onFocus={() => setHoveredPillar(pillar.id)}
                onBlur={() => setHoveredPillar(null)}
                onClick={() => handlePillarSelect(pillar.id, pillar.targetId)}
                className={`relative px-2 xl:px-2.5 py-1 rounded-md text-[10.5px] xl:text-[11px] font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6] ${
                  isHighlighted
                    ? 'text-white'
                    : isSelected
                    ? 'text-[#5EEAD4]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {isHighlighted && (
                  <motion.span
                    layoutId="active-pillar-green-bg"
                    transition={{
                      type: 'spring',
                      stiffness: 460,
                      damping: 34,
                      mass: 0.7,
                    }}
                    className="absolute inset-0 rounded-md bg-gradient-to-r from-[#0F766E] to-[#14B8A6]/90 border border-[#5EEAD4]/40 shadow-[0_0_14px_rgba(20,184,166,0.35)]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{pillar.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Compact Mobile Quick Pillar Jump */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => handlePillarSelect('04', 'pillar-04-studio')}
            className={`px-2 py-1 rounded text-[10px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              activePillar === '04'
                ? 'bg-[#0F766E] text-white'
                : 'bg-white/10 text-slate-100'
            }`}
          >
            04 Studio
          </button>
          <button
            type="button"
            onClick={() => handlePillarSelect('05', 'pillar-05-revenue')}
            className={`px-2 py-1 rounded text-[10px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              activePillar === '05'
                ? 'bg-[#0F766E] text-white'
                : 'bg-white/10 text-slate-100'
            }`}
          >
            05 Revenue
          </button>
        </div>

        {/* Right: Primary Agency Link */}
        <div className="flex items-center shrink-0">
          <a
            href={MAIN_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] xl:text-xs font-medium text-white hover:text-[#14B8A6] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6] rounded px-1"
          >
            <span className="hidden sm:inline">Want This for Your Clinic?</span>
            <span className="sm:hidden">Get System</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
