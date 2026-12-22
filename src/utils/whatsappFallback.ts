export type LanguageLabel = 'English (India)' | 'Hinglish' | 'Bengali';
export type LeadStatus = 'WARM LEAD' | 'HOT LEAD' | 'URGENT ESCALATION';

export interface ConciergeAiResponse {
  reply: string;
  detectedLanguage: LanguageLabel;
  leadStatus: LeadStatus;
  intent: string;
  selectedSlot: string;
  suggestedReplies: string[];
  confirmBooking?: boolean;
}

function detectLanguage(text: string, activeLanguage: LanguageLabel): LanguageLabel {
  if (/[\u0980-\u09FF]/.test(text)) {
    return 'Bengali';
  }
  const hinglishHints =
    /\b(namaste|kya|kal|aaj|shaam|subah|dard|takleef|mujhe|mera|meri|hai|hain|kitna|kitni|kab|kahan|baje|theek|chahiye|dikha|bataye|batao|karwa|karna|ji|haan|nahi)\b/i;
  if (hinglishHints.test(text)) {
    return 'Hinglish';
  }
  const bengaliTranslit = /\b(nomoskar|kemon|achhen|kobe|kothay|byatha|koto|hobe|daktar)\b/i;
  if (bengaliTranslit.test(text)) {
    return 'Bengali';
  }
  return activeLanguage;
}

export function runLocalFallbackRouter(
  userInput: string,
  activeLanguage: LanguageLabel,
  turnCount: number,
  currentSlot: string
): ConciergeAiResponse {
  const q = userInput.toLowerCase().trim();
  const lang = detectLanguage(userInput, activeLanguage);

  // 1. Emergency / Red-flag symptoms
  if (
    /(bladder|bowel|foot drop|cant walk|can't walk|unable to walk|numb|tingling|severe|unbearable|accident|fracture|broken|bleeding|radiating|emergen)/i.test(
      q
    )
  ) {
    const replyByLang: Record<LanguageLabel, string> = {
      'English (India)':
        "I'm really sorry you're experiencing intense pain. If there is sudden leg weakness, numbness, loss of bladder control, or a suspected fracture, please go to the nearest Emergency Room right away. Would you like our Salt Lake desk to alert Dr. Chatterjee's priority trauma line?",
      Hinglish:
        'Aapki takleef sun kar dukh hua. Agar pair mein achanak sunn-pan, kamzori, ya fracture ka shak ho to kripya turant nazdeeki Emergency Room jaayein. Kya main Salt Lake desk par priority triage alert bhej doon?',
      Bengali:
        'আপনার তীব্র কষ্টের কথা শুনে খারাপ লাগছে। হঠাৎ পা অবশ লাগা, দুর্বলতা বা ফ্র্যাকচারের আশঙ্কা থাকলে দয়া করে অবিলম্বে নিকটস্থ ইমার্জেন্সিতে যান। আমি কি সল্টলেক ডেস্কে প্রায়োরিটি অ্যালার্ট পাঠাব?',
    };
    return {
      reply: replyByLang[lang],
      detectedLanguage: lang,
      leadStatus: 'URGENT ESCALATION',
      intent: 'Red-Flag Pain Triage',
      selectedSlot: 'Urgent Priority Review',
      suggestedReplies: [
        'No numbness, book earliest OPD',
        'Share Salt Lake address',
        'Check OPD consultation fee',
      ],
    };
  }

  // 2. Explicit booking confirmation or slot hold
  if (
    /(hold|confirm|book|reserve|lock|yes.*10:30|yes.*5:30|my name is)/i.test(q) &&
    (currentSlot !== 'Pending Selection' ||
      /(10:?30|5:?30|6:?15|7:?00|7:?30|mon|manday|tue|wed|thu|fri|sat|today|tomorrow)/i.test(
        q
      ))
  ) {
    const matchedSlot = /10[:.]?30/.test(q)
      ? 'Monday, 10:30 AM (Salt Lake)'
      : /5[:.]?30/.test(q)
      ? 'Tomorrow, 5:30 PM (Salt Lake)'
      : /6[:.]?15/.test(q)
      ? 'Tomorrow, 6:15 PM (Salt Lake)'
      : currentSlot !== 'Pending Selection'
      ? currentSlot
      : 'Tomorrow, 5:30 PM (Salt Lake)';

    const replyByLang: Record<LanguageLabel, string> = {
      'English (India)': `Done! I've tentatively held ${matchedSlot} with Dr. A. Chatterjee. Please carry any prior X-ray or MRI films when you arrive 10 minutes early.`,
      Hinglish: `Confirm ho gaya! Maine Dr. A. Chatterjee ke saath ${matchedSlot} tentatively hold kar diya hai. Visit ke waqt purane X-ray ya MRI reports saath laayein.`,
      Bengali: `হয়ে গেছে! ডঃ এ. চ্যাটার্জির সাথে ${matchedSlot} স্লটটি রাখা হয়েছে। আসার সময় পুরনো এক্স-রে বা এমআরআই রিপোর্ট সাথে আনবেন।`,
    };
    return {
      reply: replyByLang[lang],
      detectedLanguage: lang,
      leadStatus: 'HOT LEAD',
      intent: 'OPD Slot Confirmed',
      selectedSlot: matchedSlot,
      confirmBooking: true,
      suggestedReplies: [
        'Share Salt Lake Maps pin',
        'What is the OPD fee?',
        'What to bring for MRI review?',
      ],
    };
  }

  // 3. Days / Times / Slot Availability (typo-tolerant: manday, abelvel, slott, etc.)
  if (
    /(mon|manday|mnday|tue|tues|wed|thu|thurs|fri|sat|sun|sunday|today|tomorrow|kal|aaj|10[:.]?30|11[:.]?00|2[:.]?00|4[:.]?30|5[:.]?00|5[:.]?30|6[:.]?15|7[:.]?00|7[:.]?30|slot|slott|time|timing|available|abelvel|avail|open)/i.test(
      q
    )
  ) {
    if (/(sun|sunday)/i.test(q)) {
      return {
        reply:
          lang === 'Hinglish'
            ? 'Sunday ko routine OPD band rehta hai (acute fractures ke liye nearest ER jaayein). Monday 10:30 AM Morning OPD ya Saturday 5:30 PM available hai — kaunsa din aapko suit karega?'
            : lang === 'Bengali'
            ? 'রবিবার রুটিন ওপিডি বন্ধ থাকে। সোমবার সকাল ১০:৩০ AM অথবা শনিবার বিকেল ৫:৩০ PM স্লট খোলা আছে — কোন দিনটি আপনার সুবিধা হবে?'
            : 'Routine OPD is closed on Sundays (acute fractures go to the nearest ER). We have Monday 10:30 AM Morning OPD and Saturday slots open — which day works best for you?',
        detectedLanguage: lang,
        leadStatus: 'HOT LEAD',
        intent: 'Sunday OPD Availability Check',
        selectedSlot: 'Pending Selection',
        suggestedReplies: [
          'Hold Monday 10:30 AM',
          'Check Saturday 5:30 PM',
          'What is the OPD fee?',
        ],
      };
    }

    const isMondayMorning = /(mon|manday|mnday|10[:.]?30|11[:.]?00|morning)/i.test(q);
    const isParkStreet = /(park|2[:.]?00|2[:.]?30|3[:.]?00|4[:.]?00)/i.test(q);
    const slotText = isMondayMorning
      ? 'Monday, 10:30 AM (Salt Lake)'
      : isParkStreet
      ? 'Tuesday, 2:30 PM (Park Street)'
      : 'Tomorrow, 5:30 PM (Salt Lake)';

    const replyByLang: Record<LanguageLabel, string> = {
      'English (India)': isMondayMorning
        ? 'Yes, Monday 10:30 AM Morning OPD at Salt Lake Sector I (10:30 AM – 1:30 PM) is available with Dr. Chatterjee. May I know your name to tentatively hold this slot for you?'
        : isParkStreet
        ? 'Our Park Street Annex runs Tue, Thu & Sat (2:00 PM – 4:30 PM), and Salt Lake Evening OPD runs Mon–Sat (5:00 PM – 8:30 PM). Should I hold Tomorrow 5:30 PM or a Park Street slot?'
        : 'Yes, Dr. Chatterjee has Morning OPD (10:30 AM – 1:30 PM) and Evening OPD (5:00 PM – 8:30 PM) Mon–Sat at Salt Lake. Would you like me to hold Tomorrow at 5:30 PM?',
      Hinglish: isMondayMorning
        ? 'Ji haan, Monday 10:30 AM Morning OPD (Salt Lake Sector I) available hai. Kya main aapke naam se yeh slot tentatively hold kar doon?'
        : 'Ji haan, Mon–Sat Salt Lake OPD (10:30 AM–1:30 PM aur 5:00 PM–8:30 PM) aur Park Street Tue/Thu/Sat (2:00 PM–4:30 PM) open hai. Kya kal 5:30 PM hold karein?',
      Bengali: isMondayMorning
        ? 'হ্যাঁ, সোমবার সকাল ১০:৩০ AM সল্টলেক সেক্টর I-এ মর্নিং ওপিডি খোলা আছে। আমি কি আপনার নামে স্লটটি ধরে রাখব?'
        : 'হ্যাঁ, সোম–শনি সল্টলেক ওপিডি (১০:৩০ AM–১:৩০ PM ও ৫:০০ PM–৮:৩০ PM) খোলা আছে। কাল বিকেল ৫:৩০ PM স্লটটি কি বুক করে দেব?',
    };

    return {
      reply: replyByLang[lang],
      detectedLanguage: lang,
      leadStatus: 'HOT LEAD',
      intent: isMondayMorning ? 'Monday 10:30 AM Slot Check' : 'OPD Slot Availability Check',
      selectedSlot: slotText,
      suggestedReplies: [
        `Yes, hold ${slotText.split(' (')[0]}`,
        'What is the OPD fee?',
        'Bring prior MRI reports?',
      ],
    };
  }

  // 4. Fees / Cost / Insurance
  if (/(fee|fees|cost|charg|price|rs|rupee|800|kitna|koto|insur|tpa|mediclaim)/i.test(q)) {
    const replyByLang: Record<LanguageLabel, string> = {
      'English (India)':
        'Our typical OPD consultation fee is ₹800, covering specialist exam, review of prior X-ray/MRI films, and a 7-day follow-up report review. Which day or time works best for your visit?',
      Hinglish:
        'Standard OPD consultation fee ₹800 hai, jisme specialist exam, purani MRI/X-ray review aur 7-day follow-up shamil hai. Aap kis din aana chahenge?',
      Bengali:
        'আমাদের ওপিডি কনসাল্টেশন ফি ₹৮০০, যার মধ্যে সম্পূর্ণ পরীক্ষা, পুরনো এক্স-রে/এমআরআই রিভিউ ও ৭ দিনের ফলো-আপ অন্তর্ভুক্ত। কোন দিন আপনার সুবিধা হবে?',
    };
    return {
      reply: replyByLang[lang],
      detectedLanguage: lang,
      leadStatus: 'HOT LEAD',
      intent: 'Consultation Fee Inquiry',
      selectedSlot: currentSlot,
      suggestedReplies: [
        'Hold Monday 10:30 AM',
        'Reserve 5:30 PM Slot',
        'Check Salt Lake address',
      ],
    };
  }

  // 5. Pain / Symptoms / Injury
  if (
    /(pain|pane|ache|knee|back|spine|neck|shoulder|slip|disc|sciatica|acl|ligament|swelling|stiff|injury|hurt|dard|byatha|hath|pair)/i.test(
      q
    )
  ) {
    const replyByLang: Record<LanguageLabel, string> = {
      'English (India)':
        "I understand how uncomfortable ongoing joint or spine pain can be. Most patients here improve with physiotherapy-first care without surgery. How many days have you had this pain, and is it mild stiffness or sharp pain?",
      Hinglish:
        'Dard se pareshani samajh sakta hoon. Yahan zyada-tar patients bina surgery physiotherapy-first care se theek ho jaate hain. Yeh takleef kitne din se hai — halka dard hai ya tez?',
      Bengali:
        'ব্যথার কষ্টটা বুঝতে পারছি। আমাদের ক্লিনিকে বেশিরভাগ রোগীই সার্জারি ছাড়া ফিজিওথেরাপি-ফার্স্ট চিকিৎসায় সুস্থ হয়ে ওঠেন। এই ব্যথা কতদিন ধরে হচ্ছে এবং এটি কি হালকা না তীব্র?',
    };
    return {
      reply: replyByLang[lang],
      detectedLanguage: lang,
      leadStatus: 'HOT LEAD',
      intent: 'Symptom & Pain Triage',
      selectedSlot: currentSlot,
      suggestedReplies: [
        'Mild stiffness for a few days',
        'Reserve 5:30 PM Slot',
        'What is the OPD fee?',
      ],
    };
  }

  // 6. Location / Parking / MRI / X-ray
  if (/(locat|address|adres|park|salt|lake|metro|map|mri|xray|x-ray|scan|report|bring)/i.test(q)) {
    const replyByLang: Record<LanguageLabel, string> = {
      'English (India)':
        'Main OPD is at CD-48, Salt Lake Sector I (400m from City Centre I Metro, dedicated patient parking). Please bring any prior X-ray or MRI films — same-day digital X-ray review is available in-clinic. Would you like to reserve a slot?',
      Hinglish:
        'Main OPD CD-48, Salt Lake Sector I (City Centre I Metro ke paas, patient parking uplabdh) mein hai. Purane X-ray/MRI reports saath laayein. Kya hum slot book karein?',
      Bengali:
        'আমাদের মেইন ওপিডি CD-48, সল্টলেক সেক্টর I-এ (সিটি সেন্টার I মেট্রোর কাছে, পার্কিং সুবিধা আছে)। পুরনো এক্স-রে বা এমআরআই রিপোর্ট সাথে আনবেন। আমি কি একটি স্লট বুক করব?',
    };
    return {
      reply: replyByLang[lang],
      detectedLanguage: lang,
      leadStatus: 'WARM LEAD',
      intent: 'Location & MRI Guidance',
      selectedSlot: currentSlot,
      suggestedReplies: [
        'Hold Monday 10:30 AM',
        'Reserve 5:30 PM Slot',
        'Check Park Street timings',
      ],
    };
  }

  // 7. Greetings (hi / hello / hey / namaste / nomoskar)
  if (/^(hi|hii+|hello+|hey+|namaste|nomoskar|good\s*(morning|afternoon|evening))/i.test(q)) {
    const replyByLang: Record<LanguageLabel, string> = {
      'English (India)':
        "Hello! Welcome to Apex Orthopaedic & Spine Clinic. How are you feeling today? Let me know if you're dealing with joint or back pain, checking OPD timings, or looking for an MRI review.",
      Hinglish:
        'Namaste! Apex Orthopaedic & Spine Clinic mein aapka swagat hai. Aaj aap kaisa mehsoos kar rahe hain? Kya aap dard ke liye advice, OPD timing, ya slot check karna chahte hain?',
      Bengali:
        'নমস্কার! অ্যাপেক্স অর্থোপেডিক অ্যান্ড স্পাইন ক্লিনিকে স্বাগতম। আজ কেমন আছেন? জয়েন্ট বা কোমরের ব্যথা, ওপিডি সময়সূচি, নাকি স্লট বুকিং—কীভাবে সাহায্য করতে পারি?',
    };
    return {
      reply: replyByLang[lang],
      detectedLanguage: lang,
      leadStatus: 'WARM LEAD',
      intent: 'General Greeting',
      selectedSlot: currentSlot,
      suggestedReplies: [
        'Check Monday 10:30 AM slot',
        'Knee or back pain advice',
        'OPD fee & timings',
      ],
    };
  }

  // 8. Varied contextual fallback (never repeats the exact same text)
  const rotatingReplies: string[] = [
    'Thank you for sharing that. Would you like to check Dr. Chatterjee’s Salt Lake or Park Street OPD slots, ask about the ₹800 consultation fee, or discuss a joint/spine concern?',
    'Got it — to guide you accurately, are you looking to book an upcoming OPD visit (Mon–Sat), check our ₹800 consultation details, or discuss a knee/spine symptom?',
  ];
  const rotatingChips: string[][] = [
    ['Check Monday 10:30 AM slot', 'What is the OPD fee?', 'Discuss knee/back pain'],
    ['Reserve 5:30 PM Slot', 'Share Salt Lake address', 'Bring prior MRI reports?'],
  ];
  const idx = turnCount % rotatingReplies.length;

  return {
    reply: rotatingReplies[idx],
    detectedLanguage: lang,
    leadStatus: 'WARM LEAD',
    intent: 'General Patient Inquiry',
    selectedSlot: currentSlot,
    suggestedReplies: rotatingChips[idx],
  };
}
