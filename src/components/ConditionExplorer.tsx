import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Activity, Stethoscope, Sparkles, Clock } from 'lucide-react';
import { CONDITION_EXPLORER_ITEMS } from '../data/clinicData';

interface ConditionExplorerProps {
  onReserveSlot: (painArea: string) => void;
}

export function ConditionExplorer({ onReserveSlot }: ConditionExplorerProps) {
  const [activeId, setActiveId] = useState<string>(CONDITION_EXPLORER_ITEMS[0].id);

  const activeCondition =
    CONDITION_EXPLORER_ITEMS.find((item) => item.id === activeId) ??
    CONDITION_EXPLORER_ITEMS[0];

  return (
    <section
      id="condition-explorer"
      className="py-20 bg-white border-b border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl mb-10"
        >
          <p className="text-xs font-semibold text-[#0F766E] tracking-wide mb-2">
            Interactive Clinical Guide
          </p>
          <h2
            className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B192C] tracking-tight leading-tight mb-3"
            style={{ textWrap: 'balance' }}
          >
            Joint &amp; Spine Condition Explorer
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Select your primary area of discomfort to review typical symptoms, conservative-first
            care protocols, and minimally invasive options before your OPD visit.
          </p>
        </motion.div>

        {/* 4 Sleek Interactive Selector Controls */}
        <div
          role="tablist"
          aria-label="Explore orthopaedic conditions"
          className="flex flex-wrap items-center gap-2.5 mb-8"
        >
          {CONDITION_EXPLORER_ITEMS.map((item) => {
            const isSelected = item.id === activeCondition.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setActiveId(item.id)}
                className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                  isSelected
                    ? 'bg-[#0B192C] text-white border-[#0B192C]'
                    : 'bg-[#FAF9F6] text-slate-700 border-slate-200/80 hover:border-slate-300 hover:text-[#0B192C]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Animated Split Clinical Detail Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCondition.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[#FAF9F6] border border-slate-200/80 rounded-2xl p-6 sm:p-8 lg:p-10"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Left Column: Clinical Overview + Common Symptoms + CTA */}
              <div className="lg:col-span-5 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 mb-3">
                    <span className="text-[#0F766E] font-semibold">
                      {activeCondition.label}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[#0B192C] tabular-nums">
                      {activeCondition.surgicalAvoidanceStat}
                    </span>
                  </div>

                  <h3 className="font-serif text-2xl sm:text-[28px] font-semibold text-[#0B192C] leading-snug mb-2">
                    {activeCondition.clinicalTitle}
                  </h3>
                  <p className="text-sm text-slate-600 mb-6">{activeCondition.subtitle}</p>

                  <div className="pt-5 border-t border-slate-200/80">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0B192C] mb-3">
                      <Activity className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
                      <span>Common Symptoms</span>
                    </div>
                    <ul className="space-y-2.5 text-sm text-slate-700">
                      {activeCondition.commonSymptoms.map((symptom, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                          <span className="font-mono text-xs font-semibold text-[#0F766E] mt-1">
                            0{idx + 1}.
                          </span>
                          <span>{symptom}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-7 mt-7 border-t border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => onReserveSlot(activeCondition.painAreaValue)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#0B5D56] rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F766E]"
                  >
                    <span>Reserve Specialist Slot</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Right Column: Protocol Matrix */}
              <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-xl p-6 sm:p-8 flex flex-col justify-between divide-y divide-slate-200/80">
                <div className="pb-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#0F766E] mb-2">
                    <Stethoscope className="w-4 h-4" aria-hidden="true" />
                    <span>Conservative-First Protocol (Physio / Injections / Bracing)</span>
                  </div>
                  <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                    {activeCondition.conservativeProtocol}
                  </p>
                </div>

                <div className="py-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#0B192C] mb-2">
                    <Sparkles className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
                    <span>Minimally Invasive Option (Arthroscopy / Endoscopic Spine)</span>
                  </div>
                  <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                    {activeCondition.minimallyInvasiveOption}
                  </p>
                </div>

                <div className="pt-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 mb-1.5">
                    <Clock className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
                    <span>Typical Recovery Window</span>
                  </div>
                  <p className="font-mono text-sm font-semibold text-[#0B192C] tabular-nums">
                    {activeCondition.recoveryWindow}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
