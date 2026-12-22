import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import {
  TREATMENT_CATEGORIES,
  TREATMENT_PATHWAYS,
  type TreatmentCategory,
} from '../data/clinicData';

interface TreatmentPathwaysProps {
  onBookAssessment: (painArea: string) => void;
}

export function TreatmentPathways({ onBookAssessment }: TreatmentPathwaysProps) {
  const [activeCategory, setActiveCategory] = useState<TreatmentCategory>('All Conditions');

  const filteredPathways = TREATMENT_PATHWAYS.filter((item) => {
    if (activeCategory === 'All Conditions') return true;
    return item.category === activeCategory || item.secondaryCategory === activeCategory;
  });

  return (
    <section id="treatments" className="py-20 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Filter Controls */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 lg:mb-12"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#0F766E] tracking-wide mb-2">
              Specialty Treatment Pathways
            </p>
            <h2
              className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B192C] tracking-tight leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Structured Care From Conservative Rehab to Precision Surgery
            </h2>
          </div>

          {/* Interactive Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter treatments by condition"
            className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/60 rounded-xl self-start lg:self-auto"
          >
            {TREATMENT_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-2 text-xs sm:text-[13px] font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                    isActive
                      ? 'bg-[#0B192C] text-white'
                      : 'text-slate-700 hover:text-[#0B192C] hover:bg-white/60'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Filterable Cards Grid */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredPathways.map((pathway) => (
              <motion.article
                key={pathway.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 flex flex-col justify-between"
              >
                <div>
                  {/* Quiet 1-line kicker (Zero-pill discipline) */}
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-3">
                    <span className="font-mono text-[#0F766E] font-semibold tabular-nums">
                      {pathway.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{pathway.category}</span>
                  </div>

                  <h3 className="font-serif text-xl sm:text-[22px] font-semibold text-[#0B192C] leading-snug mb-6">
                    {pathway.title}
                  </h3>

                  {/* Structured Clinical Decision Rows */}
                  <dl className="space-y-4 text-sm">
                    <div className="pt-4 border-t border-slate-100">
                      <dt className="text-xs font-semibold text-[#0F766E] mb-1">
                        Conservative First
                      </dt>
                      <dd className="text-slate-600 leading-relaxed">
                        {pathway.conservativeFirst}
                      </dd>
                    </div>

                    <div className="pt-4 border-t border-slate-100">
                      <dt className="text-xs font-semibold text-[#0B192C] mb-1">
                        When Surgery Is Needed
                      </dt>
                      <dd className="text-slate-600 leading-relaxed">
                        {pathway.whenSurgeryNeeded}
                      </dd>
                    </div>

                    <div className="pt-4 border-t border-slate-100">
                      <dt className="text-xs font-semibold text-slate-700 mb-1">
                        Typical Recovery
                      </dt>
                      <dd className="text-slate-600 leading-relaxed">
                        {pathway.typicalRecovery}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between gap-4">
                  <span className="text-xs text-slate-500">
                    Includes X-ray &amp; physical exam review
                  </span>
                  <button
                    type="button"
                    onClick={() => onBookAssessment(pathway.painAreaValue)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] hover:text-[#0B192C] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded px-1 py-1"
                  >
                    <span>Book Assessment</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
