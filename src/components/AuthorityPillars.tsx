import { motion } from 'framer-motion';
import { AUTHORITY_PILLARS } from '../data/clinicData';

const PATIENT_JOURNEY_STEPS = [
  {
    step: '01',
    timing: '< 5 sec',
    title: 'Instant WhatsApp Triage (<5s)',
    detail:
      'Pick your preferred OPD window online and immediately receive your slot token, location pin, and clinical triage confirmation.',
  },
  {
    step: '02',
    timing: 'Before Arrival',
    title: 'Pre-Visit MRI/X-Ray Upload',
    detail:
      'Share prior X-rays, MRI films, or blood reports ahead of your appointment so the specialist team can pre-review imaging.',
  },
  {
    step: '03',
    timing: 'In-Clinic',
    title: 'Zero-Wait OPD Consultation',
    detail:
      'Unrushed specialist physical exam in Salt Lake or Park Street with same-day digital X-ray review and conservative-first planning.',
  },
  {
    step: '04',
    timing: 'Post-OPD',
    title: 'Automated Rehab & Follow-Up',
    detail:
      'Structured home exercise sheets, milestone physiotherapy check-ins, and transparent recovery reminders via WhatsApp.',
  },
];

export function AuthorityPillars() {
  return (
    <section
      id="patient-journey"
      className="py-20 bg-white border-b border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Asymmetric Editorial Layout: Lead Claim + 3 Quantified Authority Pillars */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 mb-16">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-semibold text-[#0F766E] tracking-wide mb-2">
              Why Patients Trust This Clinic
            </p>
            <h2
              className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B192C] tracking-tight leading-tight mb-5"
              style={{ textWrap: 'balance' }}
            >
              Clinical Authority Built on Restraint, Clarity, and Follow-Through
            </h2>
            <p className="text-base text-slate-600 leading-relaxed mb-6">
              Instead of rushing patients toward the operating theatre, our clinical workflow
              documents conservative response first and counsels families with transparent,
              itemized treatment estimates.
            </p>
            <div className="p-5 rounded-xl bg-[#FAF9F6] border border-slate-200/80">
              <div className="text-xs font-semibold text-[#0B192C] mb-1">
                Ethical Practice Benchmark
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                All metrics reflect sample Pillar 01 clinical workflow benchmarks designed to replace
                generic promotional claims with verifiable care processes.
              </p>
            </div>
          </motion.div>

          {/* 3 Authority Pillars (Editorial Numbered Rows) */}
          <div className="lg:col-span-7 divide-y divide-slate-200/80 border-y border-slate-200/80">
            {AUTHORITY_PILLARS.map((pillar, index) => (
              <motion.div
                key={pillar.number}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.35,
                  delay: index * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="py-6 sm:py-7 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-start"
              >
                <div className="sm:col-span-4">
                  <div className="text-xs font-mono font-semibold text-[#0F766E] tabular-nums mb-1">
                    {pillar.number}.
                  </div>
                  <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#0B192C] tabular-nums">
                    {pillar.metric}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 leading-snug">
                    {pillar.metricContext}
                  </div>
                </div>

                <div className="sm:col-span-8">
                  <h3 className="font-serif text-xl font-semibold text-[#0B192C] mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* 4-Stage Digital Patient Care Timeline */}
        <div className="pt-12 border-t border-slate-200/80">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
            <div>
              <p className="text-xs font-semibold text-[#0F766E] tracking-wide mb-1.5">
                Patient Experience Timeline
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0B192C]">
                4-Stage Seamless Digital Care Journey
              </h3>
            </div>
            <span className="text-xs text-slate-500">
              End-to-end OPD coordination from triage to guided recovery
            </span>
          </div>

          <div className="relative">
            {/* Desktop Horizontal Timeline Connector */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-8 left-8 right-8 h-px bg-slate-200/90"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {PATIENT_JOURNEY_STEPS.map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.35,
                    delay: idx * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="relative p-6 rounded-2xl bg-[#FAF9F6] border border-slate-200/80 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#0B192C] text-white font-mono text-xs font-semibold tabular-nums">
                        {item.step}
                      </span>
                      <span className="font-mono text-[11px] font-medium text-[#0F766E] tabular-nums">
                        {item.timing}
                      </span>
                    </div>
                    <h4 className="font-serif text-lg font-semibold text-[#0B192C] leading-snug mb-2">
                      {item.title}
                    </h4>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.detail}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
