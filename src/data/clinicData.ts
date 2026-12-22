export const WHATSAPP_DEMO_NUMBER = '918293471447';
export const MAIN_SITE_URL = 'https://clinicgrowthhelpers.com';
export const RETELL_DEMO_URL = 'https://clinicgrowthhelpers.com';

export type TreatmentCategory = 'All Conditions' | 'Knee & Joint' | 'Spine & Back' | 'Sports Injury';

export interface TreatmentPathway {
  id: string;
  number: string;
  title: string;
  category: Exclude<TreatmentCategory, 'All Conditions'>;
  secondaryCategory?: Exclude<TreatmentCategory, 'All Conditions'>;
  painAreaValue: string;
  conservativeFirst: string;
  whenSurgeryNeeded: string;
  typicalRecovery: string;
}

export const TREATMENT_CATEGORIES: TreatmentCategory[] = [
  'All Conditions',
  'Knee & Joint',
  'Spine & Back',
  'Sports Injury',
];

export const TREATMENT_PATHWAYS: TreatmentPathway[] = [
  {
    id: 'knee-oa',
    number: '01',
    title: 'Knee Osteoarthritis & Joint Preservation',
    category: 'Knee & Joint',
    painAreaValue: 'Knee & Joint Pain',
    conservativeFirst:
      'Targeted quadriceps & hip-abductor strengthening, gait offloading, and ultrasound-guided viscosupplementation where indicated.',
    whenSurgeryNeeded:
      'Grade IV bone-on-bone arthritis causing severe night pain or limiting essential walking despite 12 weeks of structured rehabilitation.',
    typicalRecovery:
      '4–6 weeks for conservative pain relief; 6–8 weeks assisted-to-independent walking following joint replacement.',
  },
  {
    id: 'spine-sciatica',
    number: '02',
    title: 'Slip Disc, Sciatica & Minimally Invasive Spine Care',
    category: 'Spine & Back',
    painAreaValue: 'Spine, Slip Disc & Sciatica',
    conservativeFirst:
      'McKenzie directional decompression, ergonomic posture correction, and short-course nerve-root inflammation control.',
    whenSurgeryNeeded:
      'Progressive foot drop, bowel/bladder red flags, or persistent radiating sciatica unresponsive to 6 weeks of supervised care.',
    typicalRecovery:
      '80% settle within 3–6 weeks non-surgically; 24–48 hour mobilization after keyhole microdiscectomy.',
  },
  {
    id: 'acl-sports',
    number: '03',
    title: 'ACL / Ligament Tears & Arthroscopy',
    category: 'Sports Injury',
    painAreaValue: 'Sports & Ligament Injury',
    conservativeFirst:
      'Acute effusion control, protective bracing, and neuromuscular stability training for partial or low-demand ligament injuries.',
    whenSurgeryNeeded:
      'Complete ACL or repairable meniscal tear causing recurrent knee instability during pivoting, stairs, or sport.',
    typicalRecovery:
      '6–8 weeks for everyday desk and walking routines; 6–9 months milestone-based return to competitive sport.',
  },
  {
    id: 'shoulder-rehab',
    number: '04',
    title: 'Frozen Shoulder & Post-Fracture Rehab',
    category: 'Knee & Joint',
    secondaryCategory: 'Sports Injury',
    painAreaValue: 'Shoulder & Fracture Rehab',
    conservativeFirst:
      'Capsular stretching protocols, scapular stabilization, glycemic co-management, and graded joint mobilization.',
    whenSurgeryNeeded:
      'Refractory adhesive capsulitis beyond 6 months of therapy or displaced peri-articular fractures requiring anatomical fixation.',
    typicalRecovery:
      '6–12 weeks progressive range-of-motion restoration with home exercise compliance.',
  },
];

export interface AuthorityPillar {
  number: string;
  title: string;
  metric: string;
  metricContext: string;
  description: string;
}

export const AUTHORITY_PILLARS: AuthorityPillar[] = [
  {
    number: '01',
    title: 'Conservative-First Protocol',
    metric: '78%',
    metricContext: 'Patients managed without surgery via guided physiotherapy',
    description:
      'Every consultation evaluates non-surgical joint preservation, posture rehabilitation, and targeted pain relief before discussing operative options.',
  },
  {
    number: '02',
    title: 'Transparent Fee & Procedure Estimates',
    metric: '100%',
    metricContext: 'Written itemized OPD & surgical package counseling upfront',
    description:
      'Clear consultation fees, diagnostic necessity explanations, and implant-tier breakdowns provided in writing with zero hidden ward charges.',
  },
  {
    number: '03',
    title: '24/7 Instant WhatsApp Triage',
    metric: '< 3 min',
    metricContext: 'Automated pre-visit checklist & Google Maps pin delivery',
    description:
      'Zero missed patient inquiries after clinic hours. Patients select a slot online and immediately receive arrival instructions and prior film reminders.',
  },
];

export const VISIT_TYPES = [
  'In-Clinic OPD Consultation',
  'Second Opinion / MRI Review',
  'Physiotherapy Assessment',
] as const;

export const BOOKING_DAYS = ['Today', 'Tomorrow', 'Saturday'] as const;

export const TIME_SLOTS = [
  { time: '11:00 AM', period: 'Morning OPD', status: 'Available' },
  { time: '4:30 PM', period: 'Evening OPD', status: 'Available' },
  { time: '6:15 PM', period: 'Evening OPD', status: '2 slots left' },
  { time: '7:30 PM', period: 'Late OPD', status: 'Available' },
] as const;

export const PAIN_AREAS = [
  'Knee & Joint Pain',
  'Spine, Slip Disc & Sciatica',
  'Shoulder & Rotator Cuff',
  'Sports & Ligament Injury',
  'Shoulder & Fracture Rehab',
  'General Orthopaedic Review',
] as const;

export interface ConditionExplorerItem {
  id: string;
  label: string;
  clinicalTitle: string;
  subtitle: string;
  painAreaValue: string;
  commonSymptoms: string[];
  conservativeProtocol: string;
  minimallyInvasiveOption: string;
  recoveryWindow: string;
  surgicalAvoidanceStat: string;
}

export const CONDITION_EXPLORER_ITEMS: ConditionExplorerItem[] = [
  {
    id: 'knee-joint',
    label: 'Knee & Joint',
    clinicalTitle: 'Osteoarthritis, Meniscal Wear & Joint Preservation',
    subtitle: 'Stair-climbing stiffness, crepitus, and medial knee pain',
    painAreaValue: 'Knee & Joint Pain',
    commonSymptoms: [
      'Morning joint stiffness lasting under 30 minutes',
      'Pain rising from low chairs, Indian-style seating, or stairs',
      'Intermittent swelling or mild locking sensation',
    ],
    conservativeProtocol:
      'Physiotherapy (VMO & hip-abductor strengthening), footwear offloading insoles, and targeted viscosupplementation or PRP injections where indicated.',
    minimallyInvasiveOption:
      'Keyhole knee arthroscopy for mechanical meniscal catching, or muscle-sparing navigated knee resurfacing in end-stage Grade IV wear.',
    recoveryWindow: '4–6 weeks with structured rehab · 6–8 weeks post-arthroplasty',
    surgicalAvoidanceStat: '76% managed non-surgically',
  },
  {
    id: 'spine-sciatica',
    label: 'Spine & Sciatica',
    clinicalTitle: 'Lumbar Slip Disc, Nerve Compression & Cervical Pain',
    subtitle: 'Radiating leg pain, tingling, and posture-triggered back spasm',
    painAreaValue: 'Spine, Slip Disc & Sciatica',
    commonSymptoms: [
      'Sharp shooting pain radiating from lower back down the buttock or leg',
      'Numbness, pins-and-needles, or heaviness after prolonged sitting',
      'Neck stiffness radiating toward the shoulder blade',
    ],
    conservativeProtocol:
      'McKenzie directional preference exercises, core stabilization physiotherapy, ergonomic desk correction, and short-course nerve-root inflammation control.',
    minimallyInvasiveOption:
      'Transforaminal selective nerve-root block or keyhole endoscopic microdiscectomy through an 8mm incision when weakness persists.',
    recoveryWindow: '3–6 weeks conservative relief · 24–48 hr walk post-microdiscectomy',
    surgicalAvoidanceStat: '84% recover without surgery',
  },
  {
    id: 'shoulder-rotator',
    label: 'Shoulder & Rotator Cuff',
    clinicalTitle: 'Rotator Cuff Tendinopathy, Impingement & Frozen Shoulder',
    subtitle: 'Night shoulder pain, overhead reach limitation, and stiffness',
    painAreaValue: 'Shoulder & Rotator Cuff',
    commonSymptoms: [
      'Deep ache over the outer upper arm when lying on the affected side',
      'Difficulty combing hair, reaching overhead, or fastening behind the back',
      'Progressive stiffness in patients with diabetes or thyroid imbalance',
    ],
    conservativeProtocol:
      'Capsular stretching, scapular dyskinesis rehab, ultrasound-guided subacromial anti-inflammatory therapy, and glycemic co-care.',
    minimallyInvasiveOption:
      'All-arthroscopic rotator cuff repair or gentle capsular release for refractory frozen shoulder unresponsive to 6 months of rehab.',
    recoveryWindow: '6–10 weeks guided mobility · 12–16 weeks post-cuff repair',
    surgicalAvoidanceStat: '81% resolve with physio & targeted care',
  },
  {
    id: 'sports-acl',
    label: 'Sports & ACL',
    clinicalTitle: 'ACL / PCL Instability, Ankle Sprains & Ligament Tears',
    subtitle: 'Pivot buckling, post-match swelling, and athletic return-to-play',
    painAreaValue: 'Sports & Ligament Injury',
    commonSymptoms: [
      'Audible pop during pivoting, badminton, football, or gym landing',
      'Rapid knee swelling within hours and feeling of joint giving way',
      'Persistent instability on uneven ground or rapid direction changes',
    ],
    conservativeProtocol:
      'Early RICE offloading, hinged brace protection, and neuromuscular proprioception training for partial tears or low-demand lifestyles.',
    minimallyInvasiveOption:
      'Anatomical arthroscopic ACL reconstruction with hamstring/peroneus autograft and all-inside meniscal repair.',
    recoveryWindow: '6–8 weeks daily gait · 6–9 months milestone return-to-sport',
    surgicalAvoidanceStat: 'Protocol tailored to activity demand',
  },
];

export const CLINIC_LOCATIONS = [
  {
    id: 'salt-lake',
    name: 'Salt Lake Sector I (Main OPD)',
    address: 'CD-48, Sector I, Salt Lake City, Kolkata, West Bengal 700064',
    landmark: '400m from City Centre I Metro & Swimming Pool Crossing',
    hours: 'Mon – Sat · 10:30 AM – 1:30 PM & 5:00 PM – 8:30 PM',
    mapsQuery: 'https://maps.google.com/?q=Sector+1+Salt+Lake+Kolkata+700064',
  },
  {
    id: 'park-street',
    name: 'Park Street Annex (Consults & MRI Review)',
    address: 'Suite 304, 18 Park Street, Taltala, Kolkata, West Bengal 700016',
    landmark: '250m from Park Street Metro Gate 3 (Beside Apeejay House)',
    hours: 'Tue, Thu & Sat · 2:00 PM – 4:30 PM (By Appointment)',
    mapsQuery: 'https://maps.google.com/?q=Park+Street+Kolkata+700016',
  },
] as const;

export type FaqCategory =
  | 'All Topics'
  | 'Consultation Fees'
  | 'Insurance Coverage'
  | 'Post-Operative Care';

export interface FaqItem {
  id: string;
  number: string;
  category: Exclude<FaqCategory, 'All Topics'>;
  question: string;
  answer: string;
}

export const FAQ_CATEGORIES: FaqCategory[] = [
  'All Topics',
  'Consultation Fees',
  'Insurance Coverage',
  'Post-Operative Care',
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-opd-fee',
    number: '01',
    category: 'Consultation Fees',
    question: 'What is included in the standard OPD consultation fee?',
    answer:
      'Your consultation covers an unrushed physical orthopaedic examination, detailed review of prior X-rays or MRI films, a conservative-first physiotherapy or medication plan, and one follow-up report review within 7 days. Any fresh digital X-rays or blood tests, if clinically required, are billed transparently at standard diagnostic rates.',
  },
  {
    id: 'faq-written-estimate',
    number: '02',
    category: 'Consultation Fees',
    question: 'Do you provide written cost estimates before any procedure or surgery?',
    answer:
      'Yes. If surgical intervention such as arthroscopy, microdiscectomy, or joint replacement is medically indicated, our desk provides a 100% itemized written estimate upfront—detailing surgeon fees, implant options, OT charges, and expected hospital stay with zero hidden ward surcharges.',
  },
  {
    id: 'faq-cashless-insurance',
    number: '03',
    category: 'Insurance Coverage',
    question: 'Is cashless Mediclaim or TPA health insurance supported for surgery?',
    answer:
      'Yes. Surgical procedures are performed at empaneled Kolkata partner hospitals supporting major private TPAs and PSU Mediclaim policies. Our care coordinator assists with pre-authorization paperwork, clinical necessity documentation, and discharge summaries so families avoid last-minute billing surprises.',
  },
  {
    id: 'faq-opd-insurance',
    number: '04',
    category: 'Insurance Coverage',
    question: 'Are outpatient consultations, physiotherapy, or MRIs covered by insurance?',
    answer:
      'Most standard Indian health insurance policies cover inpatient hospitalization and eligible day-care procedures such as knee arthroscopy. Routine OPD visits, standalone X-rays/MRIs, and outpatient physiotherapy are typically self-pay unless your policy specifically includes an active OPD benefit rider.',
  },
  {
    id: 'faq-mobilization',
    number: '05',
    category: 'Post-Operative Care',
    question: 'How soon do patients start walking and physiotherapy after surgery?',
    answer:
      'With muscle-sparing joint resurfacing and minimally invasive spine protocols, most patients stand and begin assisted walking within 24 to 48 hours under supervised inpatient physiotherapy. You are discharged with a week-by-week home mobility and strength progression chart.',
  },
  {
    id: 'faq-followup-rehab',
    number: '06',
    category: 'Post-Operative Care',
    question: 'How are post-operative wound checks and rehab milestones monitored?',
    answer:
      'Every surgical patient follows scheduled 2-week suture/dressing checks, 6-week alignment reviews, and 12-week functional assessments—supported by automated WhatsApp rehab exercise reminders and direct triage access if any swelling or stiffness arises.',
  },
];

