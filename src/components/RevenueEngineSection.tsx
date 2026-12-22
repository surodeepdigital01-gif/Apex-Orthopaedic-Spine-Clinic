import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  CalendarCheck,
  UserCheck,
  IndianRupee,
  BarChart3,
  Filter,
  Star,
  Activity,
  RotateCw,
  ArrowRight,
  ArrowUp,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { MAIN_SITE_URL } from '../data/clinicData';
import {
  CHANNEL_OPTIONS,
  PERIOD_OPTIONS,
  RECALL_LOOP_CARDS,
  FIVE_PILLAR_CHAIN,
  getRevenueDataset,
  formatINR,
  formatCompactINR,
  type RevenueChannel,
  type RevenuePeriod,
} from '../data/revenueEngineData';

interface RevenueEngineSectionProps {
  onJumpToPillar: (targetId: string) => void;
}

export function RevenueEngineSection({ onJumpToPillar }: RevenueEngineSectionProps) {
  const [channel, setChannel] = useState<RevenueChannel>('all');
  const [period, setPeriod] = useState<RevenuePeriod>('30d');
  const [chartMode, setChartMode] = useState<'revenue' | 'bookings'>('revenue');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const data = useMemo(() => getRevenueDataset(channel, period), [channel, period]);

  const maxChartValue = useMemo(() => {
    const vals = data.trend.flatMap((d) =>
      chartMode === 'revenue'
        ? [d.beforeRevenue, d.afterRevenue]
        : [d.beforeBookings, d.afterBookings]
    );
    return Math.max(...vals, 1) * 1.15;
  }, [data.trend, chartMode]);

  const totalBefore = useMemo(
    () =>
      data.trend.reduce(
        (sum, d) => sum + (chartMode === 'revenue' ? d.beforeRevenue : d.beforeBookings),
        0
      ),
    [data.trend, chartMode]
  );
  const totalAfter = useMemo(
    () =>
      data.trend.reduce(
        (sum, d) => sum + (chartMode === 'revenue' ? d.afterRevenue : d.afterBookings),
        0
      ),
    [data.trend, chartMode]
  );
  const overallLiftPct =
    totalBefore > 0 ? Math.round(((totalAfter - totalBefore) / totalBefore) * 100) : 0;

  return (
    <section
      id="pillar-05-revenue"
      className="no-print scroll-mt-28 py-16 lg:py-20 bg-[#FAF9F6] text-[#0B192C] border-b border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8"
        >
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold text-[#0F766E] tracking-wide mb-2.5">
              <span
                className="inline-block w-2 h-2 rounded-full bg-[#14B8A6] animate-pulse"
                aria-hidden="true"
              />
              <span>PILLAR 05 LIVE DEMO • Full-Funnel Ads, CRM, Recall &amp; Revenue Tracking</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#0B192C] tracking-tight leading-[1.13] mb-3">
              Know Every Rupee In — and Every Patient Out.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              Stop paying agencies for vanity likes and random clicks. Track high-intent Google
              Search &amp; Meta Ads, booked OPD slots, attended consultations, and 6-month patient
              recalls in one clean clinic dashboard.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200/90 text-[11px] font-mono text-slate-600 shrink-0 self-start lg:self-auto shadow-2xs">
            <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">Illustrative Sample Clinic Dashboard</span>
          </div>
        </motion.div>

        {/* Interactive Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-7">
          {/* Channel Pills */}
          <div
            role="tablist"
            aria-label="Filter dashboard by acquisition channel"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            {CHANNEL_OPTIONS.map((opt) => {
              const active = channel === opt.key;
              return (
                <button
                  key={opt.key}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setChannel(opt.key)}
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                    active
                      ? 'bg-[#0B192C] text-white border-[#0B192C] shadow-xs'
                      : 'bg-white text-slate-600 border-slate-200/90 hover:text-[#0B192C] hover:border-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Period Toggle */}
          <div
            role="tablist"
            aria-label="Filter dashboard by timeframe"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-slate-200/90 self-start lg:self-auto shrink-0 shadow-2xs"
          >
            {PERIOD_OPTIONS.map((opt) => {
              const active = period === opt.key;
              return (
                <button
                  key={opt.key}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setPeriod(opt.key)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                    active
                      ? 'bg-[#0F766E] text-white shadow-2xs'
                      : 'text-slate-600 hover:text-[#0B192C] hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 Executive KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-4 sm:p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                Qualified Enquiries
              </span>
              <span className="w-7 h-7 rounded-lg bg-[#0F766E]/10 flex items-center justify-center shrink-0">
                <TrendingUp className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
              </span>
            </div>
            <div className="font-serif text-3xl sm:text-[34px] font-semibold text-[#0B192C] tabular-nums leading-none mb-2">
              {data.qualifiedEnquiries.toLocaleString('en-IN')}
            </div>
            <div className="text-xs font-medium text-[#0F766E]">{data.enquiriesDelta}</div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-4 sm:p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                Confirmed OPD Bookings
              </span>
              <span className="w-7 h-7 rounded-lg bg-[#0F766E]/10 flex items-center justify-center shrink-0">
                <CalendarCheck className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
              </span>
            </div>
            <div className="font-serif text-3xl sm:text-[34px] font-semibold text-[#0B192C] tabular-nums leading-none mb-2">
              {data.confirmedBookings.toLocaleString('en-IN')}
            </div>
            <div className="text-xs font-medium text-slate-600 tabular-nums">
              {data.bookingRate}
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-4 sm:p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                Attended Consultations
              </span>
              <span className="w-7 h-7 rounded-lg bg-[#0F766E]/10 flex items-center justify-center shrink-0">
                <UserCheck className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
              </span>
            </div>
            <div className="font-serif text-3xl sm:text-[34px] font-semibold text-[#0B192C] tabular-nums leading-none mb-2">
              {data.attendedConsultations.toLocaleString('en-IN')}
            </div>
            <div className="text-xs font-medium text-[#0F766E]">{data.noShowReduction}</div>
          </div>

          <div className="rounded-2xl bg-[#0B192C] border border-[#0B192C] shadow-sm p-4 sm:p-5 flex flex-col justify-between text-[#FAF9F6]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-300">
                Est. Clinic Revenue
              </span>
              <span className="w-7 h-7 rounded-lg bg-[#14B8A6]/20 flex items-center justify-center shrink-0">
                <IndianRupee className="w-4 h-4 text-[#14B8A6]" aria-hidden="true" />
              </span>
            </div>
            <div className="font-serif text-2xl sm:text-[30px] font-semibold text-white tabular-nums leading-none mb-2">
              {formatINR(data.estimatedRevenue)}
            </div>
            <div className="text-xs font-medium text-[#5EEAD4] tabular-nums">
              {data.costPerBookedPatient}
            </div>
          </div>
        </div>

        {/* Split Dashboard Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch mb-8">
          {/* LEFT (5 cols): End-to-End Patient Acquisition Funnel */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-3.5 mb-5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-[#0F766E] shrink-0" aria-hidden="true" />
                  <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#0B192C]">
                    Patient Acquisition Funnel
                  </h3>
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  5 Stages
                </span>
              </div>

              <div className="space-y-4">
                {data.funnel.map((stage, idx) => (
                  <div key={stage.label} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs sm:text-[13px] font-semibold text-[#0B192C] truncate">
                          {idx + 1}. {stage.label}
                        </div>
                        <div className="text-[11px] text-slate-500">{stage.sublabel}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-mono text-sm font-semibold text-[#0B192C] tabular-nums">
                          {stage.count.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <div className="relative h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${stage.widthPct}%` }}
                        transition={{
                          duration: 0.55,
                          delay: idx * 0.06,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className={`h-full rounded-full ${
                          idx === 0
                            ? 'bg-slate-400'
                            : idx === 1
                            ? 'bg-[#0F766E]/65'
                            : idx === 2
                            ? 'bg-[#0F766E]/80'
                            : idx === 3
                            ? 'bg-[#0F766E]'
                            : 'bg-[#14B8A6]'
                        }`}
                      />
                    </div>

                    <div className="flex justify-end">
                      <span className="text-[10px] font-mono font-semibold text-[#0F766E] tabular-nums">
                        {stage.badgeText}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-3.5 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
              Every drop-off stage is automatically protected by Pillar 02 WhatsApp reminders and
              Pillar 03 zero-busy-tone call rescue.
            </div>
          </div>

          {/* RIGHT (7 cols): Revenue & Booked Patients Trend Chart */}
          <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 sm:p-6 flex flex-col justify-between">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#0F766E] shrink-0" aria-hidden="true" />
                <div>
                  <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#0B192C] leading-tight">
                    Before vs. With 5-Pillar Engine
                  </h3>
                </div>
              </div>

              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200/70 self-start sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => setChartMode('revenue')}
                  className={`px-3 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    chartMode === 'revenue'
                      ? 'bg-white text-[#0B192C] shadow-2xs'
                      : 'text-slate-600 hover:text-[#0B192C]'
                  }`}
                >
                  Revenue (₹)
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('bookings')}
                  className={`px-3 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    chartMode === 'bookings'
                      ? 'bg-white text-[#0B192C] shadow-2xs'
                      : 'text-slate-600 hover:text-[#0B192C]'
                  }`}
                >
                  Booked Patients
                </button>
              </div>
            </div>

            {/* Legend & Lift Summary */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-slate-300" aria-hidden="true" />
                  <span>Before CGH System</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-[#0F766E]" aria-hidden="true" />
                  <span className="font-medium text-[#0B192C]">With 5-Pillar Engine</span>
                </span>
              </div>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-mono font-semibold text-[#0F766E] tabular-nums">
                +{overallLiftPct}% sample lift
              </span>
            </div>

            {/* Responsive Animated Grouped Bar Chart */}
            <div className="relative flex-1 min-h-[250px] flex flex-col justify-end pt-8">
              {/* Subtle Horizontal Reference Lines */}
              <div
                className="pointer-events-none absolute inset-x-0 top-8 bottom-8 flex flex-col justify-between"
                aria-hidden="true"
              >
                {[1, 0.66, 0.33, 0].map((tick) => (
                  <div key={tick} className="w-full border-t border-dashed border-slate-200/80" />
                ))}
              </div>

              <div className="relative z-10 flex items-end justify-around gap-3 sm:gap-6 h-[220px] px-2">
                {data.trend.map((pt, idx) => {
                  const beforeVal =
                    chartMode === 'revenue' ? pt.beforeRevenue : pt.beforeBookings;
                  const afterVal =
                    chartMode === 'revenue' ? pt.afterRevenue : pt.afterBookings;
                  const beforePct = Math.max(8, Math.round((beforeVal / maxChartValue) * 100));
                  const afterPct = Math.max(12, Math.round((afterVal / maxChartValue) * 100));
                  const ptLift =
                    beforeVal > 0 ? Math.round(((afterVal - beforeVal) / beforeVal) * 100) : 0;
                  const isHovered = hoveredIdx === idx;

                  return (
                    <div
                      key={`${channel}-${period}-${chartMode}-${pt.label}`}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      onFocus={() => setHoveredIdx(idx)}
                      onBlur={() => setHoveredIdx(null)}
                      tabIndex={0}
                      className="relative flex-1 max-w-[120px] h-full flex flex-col justify-end items-center group outline-none cursor-pointer"
                    >
                      {/* Hover Tooltip */}
                      {isHovered && (
                        <div className="absolute -top-2 -translate-y-full left-1/2 -translate-x-1/2 z-30 w-44 rounded-xl bg-[#0B192C] text-white p-2.5 shadow-xl border border-white/10 text-[11px] pointer-events-none">
                          <div className="flex items-center justify-between font-mono font-semibold text-[#5EEAD4] mb-1">
                            <span>{pt.label}</span>
                            <span>+{ptLift}%</span>
                          </div>
                          <div className="flex justify-between text-slate-300 tabular-nums">
                            <span>Before:</span>
                            <span>
                              {chartMode === 'revenue' ? formatINR(beforeVal) : `${beforeVal} pts`}
                            </span>
                          </div>
                          <div className="flex justify-between text-white font-semibold tabular-nums mt-0.5">
                            <span>With CGH:</span>
                            <span>
                              {chartMode === 'revenue' ? formatINR(afterVal) : `${afterVal} pts`}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Value Labels Above Bar Pair */}
                      <div className="font-mono text-[10px] sm:text-[11px] font-semibold text-[#0F766E] tabular-nums mb-1.5 whitespace-nowrap">
                        {chartMode === 'revenue' ? formatCompactINR(afterVal) : afterVal}
                      </div>

                      {/* Paired Bars */}
                      <div className="w-full h-full flex items-end justify-center gap-1.5 sm:gap-2">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${beforePct}%` }}
                          transition={{
                            duration: 0.48,
                            delay: idx * 0.05,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="w-5 sm:w-8 rounded-t-md bg-slate-300/90 group-hover:bg-slate-400/90 transition-colors"
                        />
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${afterPct}%` }}
                          transition={{
                            duration: 0.56,
                            delay: idx * 0.05 + 0.06,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="w-5 sm:w-8 rounded-t-md bg-gradient-to-t from-[#0F766E] to-[#14B8A6] group-hover:brightness-110 transition-all shadow-xs"
                        />
                      </div>

                      {/* X-Axis Period Label */}
                      <div className="mt-2.5 text-[11px] font-mono font-semibold text-slate-600 whitespace-nowrap">
                        {pt.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
              <span>Hover any bar group to inspect exact before/after figures.</span>
              <span className="font-mono text-slate-600 tabular-nums">
                Baseline:{' '}
                {chartMode === 'revenue'
                  ? formatINR(totalBefore)
                  : `${totalBefore.toLocaleString('en-IN')} bookings`}
              </span>
            </div>
          </div>
        </div>

        {/* Automated 6-Month Patient Recall & Google Review Engine (3 Compact Cards) */}
        <div className="mb-10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="font-serif text-2xl font-semibold text-[#0B192C]">
              Automated 6-Month Patient Recall &amp; Google Review Engine
            </h3>
            <span className="text-[11px] font-mono font-semibold text-[#0F766E]">
              Zero Manual Follow-Up Chasing
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {RECALL_LOOP_CARDS.map((card, idx) => (
              <div
                key={card.dayTag}
                className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0F766E]/10 text-[#0F766E] text-[11px] font-mono font-semibold">
                      {idx === 0 ? (
                        <Star className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : idx === 1 ? (
                        <Activity className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{card.dayTag}</span>
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">WhatsApp Loop</span>
                  </div>

                  <h4 className="font-serif text-lg font-semibold text-[#0B192C] mb-2 leading-snug">
                    {idx === 0
                      ? 'Day 7 Post-OPD Review Loop'
                      : idx === 1
                      ? 'Day 30 Physio / Rehab Check-In'
                      : 'Day 180 Dormant Reactivation'}
                  </h4>
                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mb-4">
                    {card.detail}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-semibold text-[#0F766E]">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{card.metric}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Unified 5-Pillar Completion Banner (Deep Clinical Navy #0B192C Card) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-3xl bg-[#0B192C] text-[#FAF9F6] p-6 sm:p-8 lg:p-10 shadow-xl border border-white/10"
        >
          <div
            className="pointer-events-none absolute -top-20 right-0 w-[400px] h-[400px] rounded-full bg-[#14B8A6]/18 blur-[100px]"
            aria-hidden="true"
          />

          <div className="relative flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#14B8A6]/15 border border-[#14B8A6]/35 text-[11px] font-mono font-semibold text-[#5EEAD4] tracking-wide mb-5">
              <span
                className="w-2 h-2 rounded-full bg-[#14B8A6] animate-pulse"
                aria-hidden="true"
              />
              <span>COMPLETE SYSTEM ACTIVE • 5 OF 5 PILLARS CONNECTED</span>
            </div>

            {/* Visual Mini-Chain */}
            <div className="flex flex-wrap items-center justify-center gap-2 mb-6 max-w-4xl">
              {FIVE_PILLAR_CHAIN.map((item, idx) => (
                <div key={item.num} className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onJumpToPillar(item.targetId)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                      item.num === '05'
                        ? 'bg-[#0F766E] text-white border-[#14B8A6]/50'
                        : 'bg-white/[0.06] text-slate-200 border-white/15 hover:bg-white/[0.14]'
                    }`}
                  >
                    {item.num} {item.label}
                  </button>
                  {idx < FIVE_PILLAR_CHAIN.length - 1 && (
                    <ArrowRight
                      className="w-3.5 h-3.5 text-[#14B8A6]/70 shrink-0 hidden sm:block"
                      aria-hidden="true"
                    />
                  )}
                </div>
              ))}
            </div>

            <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-white tracking-tight leading-tight max-w-2xl mb-3">
              Ready to Install This Complete 5-Pillar Engine Inside Your Clinic?
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed mb-7">
              All metrics above represent an illustrative sample clinic dashboard prepared for
              educational demonstration (zero fabricated patient claims; 100% NMC-compliant).
            </p>

            {/* Dual CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto">
              <a
                href={MAIN_SITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#0B192C] bg-[#14B8A6] hover:bg-[#5EEAD4] rounded-xl transition-colors whitespace-nowrap shadow-sm"
              >
                <span>Deploy This System for My Clinic</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={() => onJumpToPillar('top')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-transparent hover:bg-white/10 border border-white/25 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                <ArrowUp className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Explore Pillar 01 Hero</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
