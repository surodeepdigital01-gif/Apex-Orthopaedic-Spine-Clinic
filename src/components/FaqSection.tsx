import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, ArrowRight } from 'lucide-react';
import { FAQ_CATEGORIES, FAQ_ITEMS, type FaqCategory } from '../data/clinicData';

interface FaqSectionProps {
  onBookClick: () => void;
}

export function FaqSection({ onBookClick }: FaqSectionProps) {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>('All Topics');
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  const visibleFaqs = FAQ_ITEMS.filter(
    (item) => activeCategory === 'All Topics' || item.category === activeCategory
  );

  const handleCategoryChange = (category: FaqCategory) => {
    setActiveCategory(category);
    const firstMatch = FAQ_ITEMS.find(
      (item) => category === 'All Topics' || item.category === category
    );
    if (firstMatch) {
      setOpenId(firstMatch.id);
    }
  };

  return (
    <section
      id="faq"
      className="no-print py-20 bg-white border-b border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Heading, Filter Controls & Direct Desk Prompt */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-semibold text-[#0F766E] tracking-wide mb-2">
              Patient Guidance &amp; Transparency
            </p>
            <h2
              className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B192C] tracking-tight leading-tight mb-4"
              style={{ textWrap: 'balance' }}
            >
              Frequently Asked Questions
            </h2>
            <p className="text-base text-slate-600 leading-relaxed mb-7">
              Clear answers on OPD consultation fees, cashless Mediclaim coordination, and
              supervised post-operative recovery timelines.
            </p>

            {/* Interactive Category Filter Buttons */}
            <div
              role="tablist"
              aria-label="Filter frequently asked questions"
              className="flex flex-wrap gap-2 mb-8"
            >
              {FAQ_CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => handleCategoryChange(category)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                      isActive
                        ? 'bg-[#0B192C] text-white border-[#0B192C]'
                        : 'bg-[#FAF9F6] text-slate-700 border-slate-200/80 hover:border-slate-300 hover:text-[#0B192C]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="p-5 rounded-2xl bg-[#FAF9F6] border border-slate-200/80">
              <div className="text-xs font-semibold text-[#0B192C] mb-1">
                Need a pre-visit fee or TPA check?
              </div>
              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                Reserve an OPD slot or second-opinion MRI review to receive an itemized
                counseling sheet tailored to your imaging.
              </p>
              <button
                type="button"
                onClick={onBookClick}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:text-[#0B192C] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded"
              >
                <span>Proceed to 1-Tap OPD Booking</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </motion.div>

          {/* Right Column: Interactive Accordion List */}
          <div className="lg:col-span-7 divide-y divide-slate-200/80 border-y border-slate-200/80">
            <AnimatePresence mode="popLayout">
              {visibleFaqs.map((item) => {
                const isOpen = openId === item.id;
                const panelId = `faq-panel-${item.id}`;
                const buttonId = `faq-btn-${item.id}`;

                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="py-5 sm:py-6"
                  >
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenId(isOpen ? '' : item.id)}
                      className="w-full text-left flex items-start justify-between gap-4 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-lg py-1"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500 mb-1.5">
                          <span className="font-mono font-semibold text-[#0F766E] tabular-nums">
                            {item.number}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.category}</span>
                        </div>
                        <span className="font-serif text-lg sm:text-xl font-semibold text-[#0B192C] group-hover:text-[#0F766E] transition-colors leading-snug block">
                          {item.question}
                        </span>
                      </div>

                      <span
                        aria-hidden="true"
                        className={`mt-2 w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                          isOpen
                            ? 'bg-[#0F766E] border-[#0F766E] text-white'
                            : 'bg-[#FAF9F6] border-slate-200/90 text-[#0B192C] group-hover:border-slate-300'
                        }`}
                      >
                        {isOpen ? (
                          <Minus className="w-4 h-4" />
                        ) : (
                          <Plus className="w-4 h-4" />
                        )}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId}
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                          className="pt-3 pr-10 text-sm sm:text-[15px] text-slate-600 leading-relaxed"
                        >
                          {item.answer}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
