export type StudioFormatFilter =
  | 'All Assets'
  | 'Educational Reels'
  | 'Myth-Busting Carousels'
  | 'Script Decks';

export interface ReelScriptSegment {
  timecode: string;
  phase: 'Hook' | 'Clinical Explanation' | 'Takeaway & Safe CTA';
  spokenText: string;
  visualCue: string;
}

export interface CarouselSlide {
  slideNumber: number;
  tag: string;
  headline: string;
  body: string;
  clinicalNote: string;
}

export interface DeckFaqRow {
  number: string;
  topic: string;
  hookTitle: string;
  searchIntent: string;
  format: string;
  duration: string;
  language: string;
}

export interface DeckHookItem {
  number: string;
  title: string;
  patientAnxiety: string;
  openingHook: string;
  whatsappBridge: string;
}

export interface StudioAssetBase {
  id: string;
  category: Exclude<StudioFormatFilter, 'All Assets'>;
  kind: 'reel' | 'carousel' | 'faq-deck' | 'hook-deck';
  title: string;
  subtitle: string;
  metaPill: string;
  languageTag: string;
  platformTag: string;
}

export interface ReelAsset extends StudioAssetBase {
  kind: 'reel';
  duration: string;
  segments: ReelScriptSegment[];
  shootChecklist: string[];
  redFlagDisclaimer?: string;
}

export interface CarouselAsset extends StudioAssetBase {
  kind: 'carousel';
  slideCount: number;
  slides: CarouselSlide[];
  captionPreview: string;
}

export interface FaqDeckAsset extends StudioAssetBase {
  kind: 'faq-deck';
  itemCount: number;
  rows: DeckFaqRow[];
}

export interface HookDeckAsset extends StudioAssetBase {
  kind: 'hook-deck';
  itemCount: number;
  hooks: DeckHookItem[];
}

export type StudioAsset = ReelAsset | CarouselAsset | FaqDeckAsset | HookDeckAsset;

export const STUDIO_FILTERS: StudioFormatFilter[] = [
  'All Assets',
  'Educational Reels',
  'Myth-Busting Carousels',
  'Script Decks',
];

export const STUDIO_ASSETS: StudioAsset[] = [
  {
    id: 'reel-knee-replacement-myth',
    category: 'Educational Reels',
    kind: 'reel',
    title: 'Knee Pain ≠ Automatic Replacement',
    subtitle: 'Dispelling fear of surgery for early & moderate knee osteoarthritis patients',
    metaPill: '0:45 Reel',
    duration: '0:45',
    languageTag: 'Hinglish / English',
    platformTag: 'Instagram · YouTube Shorts',
    segments: [
      {
        timecode: '0:00 – 0:06',
        phase: 'Hook',
        spokenText:
          '“Namaste. If your X-ray shows less knee gap, it does not mean you need surgery tomorrow.”',
        visualCue: 'Tight framing, eye-level camera in Salt Lake OPD desk. Warm, gentle smile and clear subtitles.',
      },
      {
        timecode: '0:06 – 0:35',
        phase: 'Clinical Explanation',
        spokenText:
          'Most people with mild or moderate knee pain feel much better with simple, gentle care first. Regular thigh exercises take heavy load off your knee joint. Comfortable footwear, healthy weight, and targeted pain-relief treatment help calm the swelling naturally. We only talk about knee replacement when severe pain stops your daily walking or disturbs your sleep after months of proper physiotherapy.',
        visualCue: 'Clean side graphic showing Gentle Care First: Exercises → Footwear → Targeted Relief → Surgery only if needed.',
      },
      {
        timecode: '0:35 – 0:45',
        phase: 'Takeaway & Safe CTA',
        spokenText:
          'Always bring your standing X-ray for an honest, calm discussion. For a gentle second opinion, simply message our clinic desk on WhatsApp.',
        visualCue: 'End card with Apex Orthopaedic monogram, Salt Lake & Park Street OPD hours, and NMC disclosure footer.',
      },
    ],
    shootChecklist: [
      'Clean white coat or tailored clinical shirt; stethoscope optional',
      'Eye-level tripod beside soft window light (zero ring-light glare)',
      'Clip-on lapel mic positioned 6 inches below chin',
      'One standing knee X-ray film visible only as anonymized reference prop',
      'Speak slowly and gently — full clip finishes comfortably in ~45 seconds',
    ],
  },
  {
    id: 'reel-slip-disc-rest',
    category: 'Educational Reels',
    kind: 'reel',
    title: 'Slip Disc: When Rest Hurts More Than Movement',
    subtitle: 'Why prolonged bed rest delays recovery in routine lumbar disc bulges',
    metaPill: '0:45 Reel',
    duration: '0:45',
    languageTag: 'Bengali / English',
    platformTag: 'Instagram · Facebook · Shorts',
    segments: [
      {
        timecode: '0:00 – 0:06',
        phase: 'Hook',
        spokenText:
          '“নমস্কার। কোমরে slip disc হলে কি একটানা bed rest দরকার? আসলে কিন্তু ঠিক উল্টোটাই হয়।”',
        visualCue: 'Calm direct-to-camera opening with crisp Bengali + easy English lower-third captions.',
      },
      {
        timecode: '0:06 – 0:35',
        phase: 'Clinical Explanation',
        spokenText:
          'প্রথম এক-দুই দিন একটু rest নিলে টানটান pain-টা কমে। কিন্তু তার বেশি দিন বিছানায় শুয়ে থাকলে কোমরের muscle দুর্বল হয়ে যায় আর stiffness বেড়ে যায়। হালকা হাঁটা আর doctor-এর দেখানো সহজ exercise করলে nerve-এর আশেপাশে blood flow ভালো হয়। প্রায় ৮০ শতাংশ সাধারণ slip disc ৩ থেকে ৬ সপ্তাহের মধ্যে physiotherapy-তেই আরাম হয়ে যায়।',
        visualCue: 'Minimal spine graphic showing gentle movement, blood flow & easy physiotherapy recovery.',
      },
      {
        timecode: '0:35 – 0:45',
        phase: 'Takeaway & Safe CTA',
        spokenText:
          'তাই হালকা active থাকুন আর সঠিক advice নিন। মনে রাখবেন, হঠাৎ পা দুর্বল লাগলে বা numbness হলে সরাসরি hospital emergency-তে যাবেন। সাধারণ পরামর্শের জন্য আমাদের WhatsApp করুন।',
        visualCue: 'Calm closing slide showing red-flag reminder strip + WhatsApp inquiry link for routine OPD.',
      },
    ],
    shootChecklist: [
      'Natural seated posture at OPD consultation desk',
      'Teleprompter font set to 36pt Bengali + easy English mixed script',
      'Neutral warm background wall (no distracting clinic posters)',
      'Speak calmly in natural Kolkata tone — full clip finishes comfortably in ~45 seconds',
    ],
    redFlagDisclaimer:
      'Red-Flag Safety Disclaimer Included: Progressive leg weakness, foot drop, saddle numbness, or sudden bowel/bladder difficulty require immediate hospital emergency evaluation — never wait for routine OPD.',
  },
  {
    id: 'carousel-daily-back-habits',
    category: 'Myth-Busting Carousels',
    kind: 'carousel',
    title: '5 Daily Habits Accelerating Early Back Stiffness',
    subtitle: 'High-save educational carousel tailored for Kolkata desk & commuter lifestyles',
    metaPill: '5 Slides',
    languageTag: 'English (India)',
    platformTag: 'Instagram · LinkedIn',
    slideCount: 5,
    slides: [
      {
        slideNumber: 1,
        tag: 'Habit 01 · Morning Loading',
        headline: 'Bending Straight Forward Within 20 Minutes of Waking',
        body: 'Spinal discs absorb fluid overnight and feel stiffer first thing in the morning. Sudden deep forward bending — tying shoes or lifting a heavy bucket — places peak pressure on lumbar rings.',
        clinicalNote: 'Wait 20–30 minutes and hinge gently at the hips with bent knees.',
      },
      {
        slideNumber: 2,
        tag: 'Habit 02 · Desk Posture',
        headline: 'Sitting 90+ Minutes Without a 60-Second Reset',
        body: 'Even an expensive ergonomic chair cannot prevent lower-back fatigue during uninterrupted sitting. Prolonged flexion gradually shifts load from your core muscles to passive spinal ligaments.',
        clinicalNote: 'Stand, gently extend backward, and walk for 1 minute every hour.',
      },
      {
        slideNumber: 3,
        tag: 'Habit 03 · Wallet & Commute',
        headline: 'Thick Back-Pocket Wallets During Long Drives',
        body: 'Sitting on a bulky wallet tilts your pelvis unevenly for 30 to 60 minutes daily. Over months, this subtle asymmetry irritates the piriformis muscle and mimics early sciatica-like aching.',
        clinicalNote: 'Shift wallets and phones to a front pocket or bag before sitting.',
      },
      {
        slideNumber: 4,
        tag: 'Habit 04 · Weekend Lifting',
        headline: 'Skipping Core Bracing When Lifting Groceries or Luggage',
        body: 'Most acute back spasms happen not during heavy gym workouts, but when twisting quickly to pick up an unexpected light object — like a laptop bag from the car seat.',
        clinicalNote: 'Face the object, keep it close to your chest, and move your feet to turn.',
      },
      {
        slideNumber: 5,
        tag: 'Habit 05 · Weak Glutes',
        headline: 'Treating Pain Only With Painkillers Instead of Strength',
        body: 'Short-term pain relief helps you sleep, but weak glutes and deep core muscles force the lower spine to carry everyday walking loads. Structured physiotherapy addresses the root load imbalance.',
        clinicalNote: 'Educational awareness by Dr. A. Chatterjee · Individual evaluation always recommended.',
      },
    ],
    captionPreview:
      'Back stiffness rarely starts from one dramatic injury — it builds quietly from everyday habits. Swipe through 5 practical shifts that help protect your spine during long desk and commute hours. (Educational awareness only; not a substitute for clinical examination.)',
  },
  {
    id: 'carousel-acl-recovery',
    category: 'Myth-Busting Carousels',
    kind: 'carousel',
    title: 'ACL Tear Recovery: Surgery vs. Guided Rehab',
    subtitle: 'Evidence-based decision guide for recreational athletes and active adults',
    metaPill: '5 Slides',
    languageTag: 'English (India)',
    platformTag: 'Instagram · LinkedIn',
    slideCount: 5,
    slides: [
      {
        slideNumber: 1,
        tag: 'Overview · Step 01',
        headline: 'Does Every ACL Tear Require Arthroscopic Surgery?',
        body: 'Not always. Surgical versus non-surgical care depends on tear grade, associated meniscus injury, knee stability during daily life, and whether you return to pivoting sports.',
        clinicalNote: 'MRI reports describe anatomy; a physical stability exam guides care.',
      },
      {
        slideNumber: 2,
        tag: 'Non-Surgical Path',
        headline: 'When Guided Rehabilitation Works First',
        body: 'Partial tears or low-demand lifestyles without buckling episodes often do well with swelling control, temporary hinged bracing, and 8–12 weeks of neuromuscular proprioception training.',
        clinicalNote: 'Many desk-based walkers regain steady, pain-free daily gait.',
      },
      {
        slideNumber: 3,
        tag: 'Surgical Path',
        headline: 'When Keyhole ACL Reconstruction Helps',
        body: 'Complete tears causing repeated knee giving-way on stairs, repairable meniscus tears, or active football, badminton, and cricket players often benefit from anatomical arthroscopic reconstruction.',
        clinicalNote: 'Small keyhole portals support cleaner early joint mobilization.',
      },
      {
        slideNumber: 4,
        tag: 'Realistic Timelines',
        headline: 'Milestone-Based Recovery (Never Rushed)',
        body: 'Everyday walking resumes in roughly 6–8 weeks post-reconstruction, light jogging around 3–4 months, and competitive pivoting sports only after passing strength tests at 6–9 months.',
        clinicalNote: 'Strength symmetry matters more than calendar weeks alone.',
      },
      {
        slideNumber: 5,
        tag: 'Conservative-First Principle',
        headline: 'Protect Your Meniscus & Long-Term Joint Cartilage',
        body: 'Whichever path fits your goals, never ignore a swollen knee that keeps buckling. Early structured assessment prevents secondary cartilage wear years down the line.',
        clinicalNote: 'Dr. A. Chatterjee · Apex Orthopaedic & Spine Clinic (Salt Lake & Park Street).',
      },
    ],
    captionPreview:
      'Heard a pop on the badminton court or turf? An ACL tear does not have a one-size-fits-all answer. Here is how orthopaedic specialists weigh conservative rehab against keyhole reconstruction based on your real-world activity goals.',
  },
  {
    id: 'deck-monthly-faq-march',
    category: 'Script Decks',
    kind: 'faq-deck',
    title: 'Monthly Patient FAQ Batch (March Edition)',
    subtitle: '8 high-intent search scripts answering what Kolkata patients ask before booking',
    metaPill: '8 Ready Scripts',
    languageTag: 'English / Hinglish / Bengali',
    platformTag: 'Notion / PDF Teleprompter Pack',
    itemCount: 8,
    rows: [
      {
        number: '01',
        topic: 'Sciatica vs. Muscle Pull',
        hookTitle: 'How to tell simple back pain from nerve-root sciatica',
        searchIntent: 'High-intent symptom triage',
        format: 'Short Reel',
        duration: '0:45',
        language: 'Hinglish',
      },
      {
        number: '02',
        topic: 'Frozen Shoulder & Diabetes',
        hookTitle: 'Why diabetic shoulders freeze faster — and how stretching helps',
        searchIntent: 'Chronic care trust',
        format: 'Short Reel',
        duration: '0:50',
        language: 'Bengali',
      },
      {
        number: '03',
        topic: 'Meniscus Tear Myths',
        hookTitle: 'Can a mild meniscus tear heal without keyhole surgery?',
        searchIntent: 'Conservative-first proof',
        format: 'Carousel + Reel',
        duration: '0:48',
        language: 'English',
      },
      {
        number: '04',
        topic: 'Steroid Injections Safety',
        hookTitle: 'Are targeted joint injections safe — and how often are they used?',
        searchIntent: 'Treatment fear removal',
        format: 'Talking Head',
        duration: '0:55',
        language: 'Hinglish',
      },
      {
        number: '05',
        topic: 'Knee Clicking / Crepitus',
        hookTitle: 'Painless knee cracking on stairs: when to relax vs. evaluate',
        searchIntent: 'Top organic search FAQ',
        format: 'Short Reel',
        duration: '0:40',
        language: 'English',
      },
      {
        number: '06',
        topic: 'Heel Pain on First Step',
        hookTitle: 'Sharp morning heel pain: simple plantar fascia relief steps',
        searchIntent: 'Daily life quick value',
        format: 'Carousel',
        duration: '5 Slides',
        language: 'Bengali',
      },
      {
        number: '07',
        topic: 'Cervical Neck & Phone Use',
        hookTitle: 'Tingling in fingers from desk posture vs. true disc bulge',
        searchIntent: 'IT hub (Salt Lake) fit',
        format: 'Short Reel',
        duration: '0:50',
        language: 'English',
      },
      {
        number: '08',
        topic: 'Bone Density After 45',
        hookTitle: 'When parents should get a simple Vitamin D & DEXA check',
        searchIntent: 'Family caregiver reach',
        format: 'Talking Head',
        duration: '0:45',
        language: 'Bengali',
      },
    ],
  },
  {
    id: 'deck-previsit-mri-hooks',
    category: 'Script Decks',
    kind: 'hook-deck',
    title: 'Pre-Visit MRI & Second Opinion Explainer',
    subtitle: '4 short educational hooks connecting viewer curiosity straight to WhatsApp triage',
    metaPill: '4 Video Hooks',
    languageTag: 'English / Hinglish',
    platformTag: 'Pre-Visit Education · Pillar 02 Link',
    itemCount: 4,
    hooks: [
      {
        number: '01',
        title: '“Bring Your Films, Not Just the Printed Report”',
        patientAnxiety: 'Patients arrive with only a typed MRI summary and feel frustrated when scans need repeat review.',
        openingHook:
          '“A printed MRI report is like reading a movie summary — the actual films or CD let us examine the nerve root ourselves.”',
        whatsappBridge: 'Auto-triggers pre-visit checklist reminder in Pillar 02 WhatsApp Concierge.',
      },
      {
        number: '02',
        title: '“3 Calm Questions Before Agreeing to Spine Surgery”',
        patientAnxiety: 'Families worried about rushed surgical advice seek an ethical, unhurried second opinion.',
        openingHook:
          '“Before anyone schedules spine surgery, ask: Is there a red-flag nerve deficit? Have we tried guided rehab? What exact symptom improves?”',
        whatsappBridge: 'Routes viewers directly to Park Street MRI Second-Opinion slot check (Tue/Thu/Sat).',
      },
      {
        number: '03',
        title: '“Why Mild Disc Bulges Appear on Healthy MRIs”',
        patientAnxiety: 'Seeing words like “disc desiccation” or “bulge” online triggers unnecessary panic before OPD.',
        openingHook:
          '“Just like grey hair on the outside, mild disc wear on an MRI is very common after age 35 — we always treat the patient, never the scan alone.”',
        whatsappBridge: 'Opens gentle WhatsApp symptom check so anxious patients book a calm review.',
      },
      {
        number: '04',
        title: '“What Happens Inside Your First 15-Minute Ortho Exam”',
        patientAnxiety: 'First-time patients worry about hurried visits, surprise fees, or immediate procedure pressure.',
        openingHook:
          '“From movement testing to transparent ₹800 OPD fee counseling and written rehab steps — here is what to expect at your very first visit.”',
        whatsappBridge: 'Links straight to Salt Lake Sector I directions and 1-tap OPD confirmation.',
      },
    ],
  },
];

export const DOCTOR_MONTHLY_WORKFLOW = [
  {
    step: '01',
    title: 'Research & Scripting',
    detail: 'Our team writes 100% NMC-safe scripts',
  },
  {
    step: '02',
    title: '30-Min Clinic Shoot',
    detail: 'Doctor only reads teleprompter once/month',
  },
  {
    step: '03',
    title: 'Edit & Compliance Check',
    detail: 'Clean subtitles, graphics & ethics review',
  },
  {
    step: '04',
    title: 'Publish + WhatsApp CTA',
    detail: 'Links viewers straight to 24/7 OPD booking',
  },
] as const;
