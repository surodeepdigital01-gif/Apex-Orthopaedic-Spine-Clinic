export type RevenueChannel = 'all' | 'google-ads' | 'meta-ads' | 'organic-maps';
export type RevenuePeriod = '30d' | '90d' | '12m';

export interface FunnelStage {
  label: string;
  sublabel: string;
  count: number;
  widthPct: number;
  badgeText: string;
}

export interface TrendPoint {
  label: string;
  beforeRevenue: number;
  afterRevenue: number;
  beforeBookings: number;
  afterBookings: number;
}

export interface RevenueDataset {
  qualifiedEnquiries: number;
  enquiriesDelta: string;
  confirmedBookings: number;
  bookingRate: string;
  attendedConsultations: number;
  noShowReduction: string;
  estimatedRevenue: number;
  costPerBookedPatient: string;
  funnel: FunnelStage[];
  trend: TrendPoint[];
}

export const CHANNEL_OPTIONS: { key: RevenueChannel; label: string }[] = [
  { key: 'all', label: 'All Channels' },
  { key: 'google-ads', label: 'Google Search Ads' },
  { key: 'meta-ads', label: 'Meta Ads' },
  { key: 'organic-maps', label: 'Google Maps & Organic' },
];

export const PERIOD_OPTIONS: { key: RevenuePeriod; label: string }[] = [
  { key: '30d', label: '30 Days' },
  { key: '90d', label: '90 Days' },
  { key: '12m', label: '12 Months' },
];

const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(value: number): string {
  return INR_FORMATTER.format(Math.round(value));
}

export function formatCompactINR(value: number): string {
  if (value >= 100000) {
    const lakhs = value / 100000;
    return `₹${lakhs % 1 === 0 ? lakhs.toFixed(0) : lakhs.toFixed(1)}L`;
  }
  if (value >= 1000) {
    return `₹${Math.round(value / 1000)}k`;
  }
  return formatINR(value);
}

interface BaseChannel30d {
  reach: number;
  enquiries: number;
  enquiriesDelta: string;
  booked: number;
  attended: number;
  plans: number;
  revenue: number;
  beforeRevenue: number;
  beforeBookings: number;
  noShowReduction: string;
  costPerBooked: string;
  reachLabel: string;
}

const BASE_30D: Record<RevenueChannel, BaseChannel30d> = {
  all: {
    reach: 4820,
    enquiries: 248,
    enquiriesDelta: '+64% vs. baseline',
    booked: 114,
    attended: 92,
    plans: 64,
    revenue: 845000,
    beforeRevenue: 430000,
    beforeBookings: 58,
    noShowReduction: '41% fewer no-shows',
    costPerBooked: 'Avg. ₹420 / booked patient',
    reachLabel: 'Ad Clicks / Local Maps Views',
  },
  'google-ads': {
    reach: 1640,
    enquiries: 96,
    enquiriesDelta: '+72% vs. baseline',
    booked: 50,
    attended: 42,
    plans: 31,
    revenue: 415000,
    beforeRevenue: 205000,
    beforeBookings: 24,
    noShowReduction: '44% fewer no-shows',
    costPerBooked: 'Avg. ₹540 / booked patient',
    reachLabel: 'High-Intent Search Clicks',
  },
  'meta-ads': {
    reach: 2180,
    enquiries: 84,
    enquiriesDelta: '+58% vs. baseline',
    booked: 30,
    attended: 23,
    plans: 15,
    revenue: 195000,
    beforeRevenue: 98000,
    beforeBookings: 14,
    noShowReduction: '38% fewer no-shows',
    costPerBooked: 'Avg. ₹680 / booked patient',
    reachLabel: 'Reel Views & Profile Clicks',
  },
  'organic-maps': {
    reach: 1000,
    enquiries: 68,
    enquiriesDelta: '+53% vs. baseline',
    booked: 34,
    attended: 27,
    plans: 18,
    revenue: 235000,
    beforeRevenue: 127000,
    beforeBookings: 20,
    noShowReduction: '40% fewer no-shows',
    costPerBooked: '₹0 ad spend (Organic)',
    reachLabel: 'Google Maps & Search Views',
  },
};

const PERIOD_MULTIPLIERS: Record<
  RevenuePeriod,
  { scale: number; revenueBonus: number; labels: string[]; weights: number[] }
> = {
  '30d': {
    scale: 1,
    revenueBonus: 1,
    labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'],
    weights: [0.21, 0.24, 0.26, 0.29],
  },
  '90d': {
    scale: 3,
    revenueBonus: 1.04,
    labels: ['Month 1', 'Month 2', 'Month 3'],
    weights: [0.29, 0.33, 0.38],
  },
  '12m': {
    scale: 12,
    revenueBonus: 1.12,
    labels: ['Q1', 'Q2', 'Q3', 'Q4'],
    weights: [0.19, 0.23, 0.27, 0.31],
  },
};

export function getRevenueDataset(
  channel: RevenueChannel,
  period: RevenuePeriod
): RevenueDataset {
  const base = BASE_30D[channel];
  const cfg = PERIOD_MULTIPLIERS[period];

  const reach = Math.round(base.reach * cfg.scale);
  const qualifiedEnquiries = Math.round(base.enquiries * cfg.scale);
  const confirmedBookings = Math.round(base.booked * cfg.scale);
  const attendedConsultations = Math.round(base.attended * cfg.scale);
  const carePlans = Math.round(base.plans * cfg.scale);
  const estimatedRevenue =
    period === '30d'
      ? base.revenue
      : Math.round((base.revenue * cfg.scale * cfg.revenueBonus) / 1000) * 1000;
  const beforeTotalRevenue =
    period === '30d'
      ? base.beforeRevenue
      : Math.round((base.beforeRevenue * cfg.scale) / 1000) * 1000;
  const beforeTotalBookings = Math.round(base.beforeBookings * cfg.scale);

  const bookingRatePct = Math.round((confirmedBookings / qualifiedEnquiries) * 100);
  const showRatePct = Math.round((attendedConsultations / confirmedBookings) * 100);
  const planRatePct = Math.round((carePlans / attendedConsultations) * 100);
  const inquiryRatePct = ((qualifiedEnquiries / reach) * 100).toFixed(1);

  const funnel: FunnelStage[] = [
    {
      label: base.reachLabel,
      sublabel: 'Top-of-funnel local discovery',
      count: reach,
      widthPct: 100,
      badgeText: '100% reach',
    },
    {
      label: 'WhatsApp & AI Voice Enquiries',
      sublabel: 'Captured 24/7 with <5s response',
      count: qualifiedEnquiries,
      widthPct: 78,
      badgeText: `${inquiryRatePct}% CTR`,
    },
    {
      label: 'AI-Qualified & Slot Reserved',
      sublabel: 'Triaged by symptom & OPD timing',
      count: confirmedBookings,
      widthPct: 58,
      badgeText: `${bookingRatePct}% booked`,
    },
    {
      label: 'Attended OPD Visit',
      sublabel: 'Protected by 2-hr reminder loop',
      count: attendedConsultations,
      widthPct: 44,
      badgeText: `${showRatePct}% show-up`,
    },
    {
      label: 'Treatment / Physio / Surgical Plan',
      sublabel: 'Conservative-first care adoption',
      count: carePlans,
      widthPct: 31,
      badgeText: `${planRatePct}% initiated`,
    },
  ];

  // Construct progressive trend points showing clear growth lift over time
  const beforeWeights = cfg.labels.map((_, i) => {
    const step = 1 / cfg.labels.length;
    return step * (0.96 + i * 0.025);
  });
  const beforeWeightSum = beforeWeights.reduce((a, b) => a + b, 0);

  const trend: TrendPoint[] = cfg.labels.map((label, idx) => {
    const wAfter = cfg.weights[idx];
    const wBefore = beforeWeights[idx] / beforeWeightSum;
    return {
      label,
      beforeRevenue: Math.round((beforeTotalRevenue * wBefore) / 1000) * 1000,
      afterRevenue: Math.round((estimatedRevenue * wAfter) / 1000) * 1000,
      beforeBookings: Math.max(1, Math.round(beforeTotalBookings * wBefore)),
      afterBookings: Math.max(1, Math.round(confirmedBookings * wAfter)),
    };
  });

  const costPerBookedPatient =
    channel === 'organic-maps'
      ? '₹0 ad spend (Organic)'
      : period === '12m'
      ? `${base.costPerBooked.replace('Avg. ', 'Blended ')}`
      : base.costPerBooked;

  return {
    qualifiedEnquiries,
    enquiriesDelta: base.enquiriesDelta,
    confirmedBookings,
    bookingRate: `${bookingRatePct}% booking rate`,
    attendedConsultations,
    noShowReduction: base.noShowReduction,
    estimatedRevenue,
    costPerBookedPatient,
    funnel,
    trend,
  };
}

export const RECALL_LOOP_CARDS = [
  {
    dayTag: 'Day 7',
    title: 'Post-OPD Review Loop',
    detail:
      'Sends an ethical feedback check-in via WhatsApp; happy patients receive a 1-tap Google Maps review link while concerns route privately to the clinic manager.',
    metric: 'Steady local trust & Maps ranking',
  },
  {
    dayTag: 'Day 30',
    title: 'Physio & Rehab Check-In',
    detail:
      'Catches dropped-off knee and spine patients before stiffness returns — inviting them for a quick progress check and keeping conservative care plans on track.',
    metric: 'Higher rehab completion rate',
  },
  {
    dayTag: 'Day 180',
    title: 'Dormant Reactivation',
    detail:
      'Re-engages past clinic patients with seasonal joint-care reminders and priority check-up slots automatically — generating return visits without extra ad spend.',
    metric: '₹0 repeat acquisition cost',
  },
] as const;

export const FIVE_PILLAR_CHAIN = [
  { num: '01', label: 'Website', targetId: 'top' },
  { num: '02', label: 'WhatsApp AI', targetId: 'pillar-02-whatsapp' },
  { num: '03', label: 'Voice AI', targetId: 'pillar-03-voice' },
  { num: '04', label: 'Authority Studio', targetId: 'pillar-04-studio' },
  { num: '05', label: 'Revenue Engine', targetId: 'pillar-05-revenue' },
] as const;
