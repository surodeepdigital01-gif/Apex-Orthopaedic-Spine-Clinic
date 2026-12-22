export type VoiceScenarioKey = 'after-hours' | 'busy-overflow' | 'red-flag';
export type VoiceLanguageKey = 'english' | 'hinglish' | 'bengali';

export type VoiceLanguageLabel = 'English (India)' | 'Hinglish' | 'Bengali';

export interface VoiceTranscriptLine {
  speaker: 'ai' | 'patient';
  timestamp: string;
  text: string;
  /** Short delivery cue used by Gemini neural TTS to keep voice warm & natural */
  style: string;
}

export interface VoiceScenarioMeta {
  key: VoiceScenarioKey;
  label: string;
  shortLabel: string;
  callTimeLabel: string;
  callerLine: string;
  outcome: 'Slot Reserved' | 'Callback Queued' | 'Urgent ER Advised';
  outcomeDetail: string;
  smsTriggerDetail: string;
  syncDestination: string;
  isUrgent?: boolean;
}

export const VOICE_LANGUAGE_OPTIONS: {
  key: VoiceLanguageKey;
  label: VoiceLanguageLabel;
  speechLang: string;
}[] = [
  { key: 'english', label: 'English (India)', speechLang: 'en-IN' },
  { key: 'hinglish', label: 'Hinglish', speechLang: 'hi-IN' },
  { key: 'bengali', label: 'Bengali', speechLang: 'bn-IN' },
];

export const VOICE_SCENARIOS: VoiceScenarioMeta[] = [
  {
    key: 'after-hours',
    label: '8:55 PM After-Hours Call',
    shortLabel: 'After-Hours Call',
    callTimeLabel: '8:55 PM • Routine Knee Pain',
    callerLine: 'Salt Lake Morning OPD Inquiry',
    outcome: 'Slot Reserved',
    outcomeDetail: 'Tomorrow · 10:30 AM (Salt Lake)',
    smsTriggerDetail: 'OPD link & Maps pin sent',
    syncDestination: 'Reception Dashboard + Call Recording',
  },
  {
    key: 'busy-overflow',
    label: 'Busy-Line Overflow Rescue',
    shortLabel: 'Busy-Line Rescue',
    callTimeLabel: '11:20 AM • Line 2 Overflow',
    callerLine: 'Simultaneous Call · Zero Busy Tone',
    outcome: 'Callback Queued',
    outcomeDetail: 'Park Street Annex · Tue 2:30 PM',
    smsTriggerDetail: 'Booking link & fee sheet sent',
    syncDestination: 'Reception Dashboard + Call Recording',
  },
  {
    key: 'red-flag',
    label: 'Acute Injury / Red-Flag Check',
    shortLabel: 'Red-Flag Triage',
    callTimeLabel: '7:40 PM • Fall & Leg Weakness',
    callerLine: 'Priority Safety Escalation',
    outcome: 'Urgent ER Advised',
    outcomeDetail: 'Emergency care instructions shared',
    smsTriggerDetail: 'Nearest ER pin & Dr. alert sent',
    syncDestination: 'ER Alert + Dr. On-Call Log',
    isUrgent: true,
  },
];

export const VOICE_TRANSCRIPTS: Record<
  VoiceScenarioKey,
  Record<VoiceLanguageKey, VoiceTranscriptLine[]>
> = {
  'after-hours': {
    english: [
      {
        speaker: 'ai',
        timestamp: '00:01',
        text: "Good evening, thank you for calling Apex Orthopaedic & Spine Clinic. Our clinic desk closed at 8:30 PM, but I'm right here to help you. How can I assist you tonight?",
        style: 'Warm, calm, welcoming Indian hospital receptionist answering an evening call with gentle reassurance',
      },
      {
        speaker: 'patient',
        timestamp: '00:09',
        text: 'Oh thank goodness someone picked up. My mother has had aching pain in her right knee since morning, especially on the stairs. Can Dr. Chatterjee see her tomorrow?',
        style: 'Relieved, caring adult child calling on behalf of their mother, natural everyday Indian English',
      },
      {
        speaker: 'ai',
        timestamp: '00:18',
        text: "I'm sorry to hear she's uncomfortable. Yes, Dr. A. Chatterjee has Salt Lake Sector I morning OPD tomorrow from 10:30 AM to 1:30 PM, and evening OPD from 5:00 PM to 8:30 PM. We always begin with a conservative-first evaluation and physiotherapy before ever considering surgery.",
        style: 'Empathetic, calm, reassuring medical receptionist speaking clearly at an unhurried natural pace',
      },
      {
        speaker: 'patient',
        timestamp: '00:31',
        text: 'Morning works best for her. Also, could you tell me what the consultation fee is?',
        style: 'Polite, natural conversational Indian caller',
      },
      {
        speaker: 'ai',
        timestamp: '00:37',
        text: 'Of course. Our transparent OPD consultation fee is ₹800, which covers an unrushed physical exam, review of any prior X-ray or MRI films, and a 7-day follow-up review. Shall I tentatively hold tomorrow’s 10:30 AM Salt Lake slot for her?',
        style: 'Helpful, transparent, warm and unhurried voice',
      },
      {
        speaker: 'patient',
        timestamp: '00:48',
        text: 'Yes, please hold 10:30 AM. That makes things so much easier for us.',
        style: 'Grateful, calm Indian caller',
      },
      {
        speaker: 'ai',
        timestamp: '00:53',
        text: "Consider it done. I'm sending a WhatsApp confirmation right now with your booking link, Google Maps pin to Salt Lake Sector I, and a quick reminder to bring any previous X-rays. Wishing your mother a restful night.",
        style: 'Warm, comforting, smiling closing tone of a caring clinic receptionist',
      },
    ],
    hinglish: [
      {
        speaker: 'ai',
        timestamp: '00:01',
        text: 'Namaste, Apex Orthopaedic & Spine Clinic mein call karne ke liye shukriya. Clinic desk 8:30 PM par band ho chuka hai, par main aapki poori madad ke liye hoon. Bataiye, kya takleef hai?',
        style: 'Warm, comforting Indian receptionist speaking natural conversational Hinglish softly and clearly',
      },
      {
        speaker: 'patient',
        timestamp: '00:09',
        text: 'Shukriya call uthane ke liye. Meri maa ke right knee mein subah se kaafi dard hai, seedhi chadhne mein dikkat ho rahi hai. Kya kal Dr. Chatterjee mil sakte hain?',
        style: 'Concerned yet relieved Indian caller speaking natural Hinglish',
      },
      {
        speaker: 'ai',
        timestamp: '00:18',
        text: 'Sun kar bura laga ki unhe takleef hai. Ji bilkul, Dr. A. Chatterjee kal Salt Lake Sector I mein subah 10:30 AM se 1:30 PM aur shaam 5:00 PM se 8:30 PM tak milenge. Hum pehle physiotherapy aur non-surgical care par focus karte hain.',
        style: 'Empathetic, gentle, reassuring Hinglish voice at a calm conversational pace',
      },
      {
        speaker: 'patient',
        timestamp: '00:31',
        text: 'Subah ka time unke liye theek rahega. Consultation fee kitni hoti hai?',
        style: 'Polite everyday Indian caller in Hinglish',
      },
      {
        speaker: 'ai',
        timestamp: '00:36',
        text: 'OPD consultation fee ₹800 hai — ismein detailed exam, purani X-ray ya MRI film ka review, aur 7-day follow-up review shaamil hai. Kya main kal subah 10:30 AM ka Salt Lake slot hold kar doon?',
        style: 'Warm, honest, reassuring Hinglish receptionist',
      },
      {
        speaker: 'patient',
        timestamp: '00:47',
        text: 'Haan ji, please 10:30 AM hold kar dijiye. Bahut aasani ho gayi.',
        style: 'Relieved, polite caller in Hinglish',
      },
      {
        speaker: 'ai',
        timestamp: '00:52',
        text: 'Bilkul hold ho gaya. Main abhi WhatsApp par booking link aur Salt Lake Sector I ka Google Maps pin bhej rahi hoon. Purane X-ray saath le aaiyega. Apni maa ka khayal rakhiyega, shubh ratri.',
        style: 'Caring, warm, gentle closing Hinglish voice',
      },
    ],
    bengali: [
      {
        speaker: 'ai',
        timestamp: '00:01',
        text: 'নমস্কার, অ্যাপেক্স অর্থোপেডিক অ্যান্ড স্পাইন ক্লিনিকে ফোন করার জন্য ধন্যবাদ। রাত ৮:৩০টার পর আমাদের রিসেপশন বন্ধ থাকলেও আমি আপনাকে সাহায্য করতে পারি। বলুন, কীভাবে সাহায্য করব?',
        style: 'Warm, gentle, polite Kolkata Bengali female clinic receptionist speaking softly and naturally',
      },
      {
        speaker: 'patient',
        timestamp: '00:10',
        text: 'ধন্যবাদ ফোন ধরার জন্য। সকাল থেকে মায়ের ডান হাঁটুতে খুব ব্যথা, সিঁড়ি দিয়ে উঠতে পারছেন না। কাল কি ডঃ চ্যাটার্জিকে দেখানো যাবে?',
        style: 'Caring, slightly worried Bengali caller speaking natural Kolkata Bengali',
      },
      {
        speaker: 'ai',
        timestamp: '00:19',
        text: 'উনার কষ্ট হচ্ছে শুনে খারাপ লাগল। হ্যাঁ, ডঃ এ. চ্যাটার্জি আগামীকাল সল্টলেক সেক্টর I ক্লিনিকে সকাল ১০:৩০ থেকে ১:৩০ এবং সন্ধ্যায় ৫:০০ থেকে ৮:৩০ পর্যন্ত বসবেন। আমরা আগে ফিজিওথেরাপি ও কনজারভেটিভ চিকিৎসার ওপর জোর দিই।',
        style: 'Empathetic, calm, soothing Kolkata Bengali receptionist speaking naturally',
      },
      {
        speaker: 'patient',
        timestamp: '00:32',
        text: 'সকালের সময়টাই মায়ের জন্য সুবিধে হবে। কনসালটেশন ফি কত হবে একটু বলবেন?',
        style: 'Polite, natural Bengali caller',
      },
      {
        speaker: 'ai',
        timestamp: '00:38',
        text: 'নিশ্চয়ই। আমাদের ওপিডি কনসালটেশন ফি ৮০০ টাকা। এর মধ্যেই বিস্তারিত পরীক্ষা, পুরোনো এক্স-রে বা এমআরআই দেখা এবং ৭ দিনের ফলো-আপ রিভিউ থাকছে। আমি কি কাল সকাল ১০:৩০টার সল্টলেক স্লটটা রেখে দেব?',
        style: 'Clear, transparent, warm Bengali receptionist voice',
      },
      {
        speaker: 'patient',
        timestamp: '00:49',
        text: 'হ্যাঁ, প্লিজ সকাল ১০:৩০টা বুক করে দিন। অনেকটা নিশ্চিন্ত হলাম।',
        style: 'Relieved, appreciative Bengali caller',
      },
      {
        speaker: 'ai',
        timestamp: '00:54',
        text: 'হয়ে গেছে। আমি এখনই আপনার হোয়াটসঅ্যাপে বুকিং লিঙ্ক এবং সল্টলেক সেক্টর I-এর গুগল ম্যাপস পিন পাঠিয়ে দিচ্ছি। পুরোনো রিপোর্ট থাকলে সঙ্গে আনবেন। মায়ের যত্ন নেবেন, শুভরাত্রি।',
        style: 'Warm, caring, comforting closing Kolkata Bengali tone',
      },
    ],
  },
  'busy-overflow': {
    english: [
      {
        speaker: 'ai',
        timestamp: '00:01',
        text: "Hello, Apex Orthopaedic & Spine Clinic! Our front desk is helping another patient right now, so I picked up straight away so you don't have to wait on hold. How can I help?",
        style: 'Bright, reassuring, warm Indian hospital receptionist answering promptly',
      },
      {
        speaker: 'patient',
        timestamp: '00:09',
        text: "Oh nice, I hate getting a busy tone. I wanted to check if you have a Park Street chamber this week for my shoulder stiffness and MRI review.",
        style: 'Pleasantly surprised, casual natural Indian caller',
      },
      {
        speaker: 'ai',
        timestamp: '00:18',
        text: 'Yes, we do! Our Park Street Annex at 18 Park Street, Suite 304 is open every Tuesday, Thursday, and Saturday from 2:00 PM to 4:30 PM by appointment, specifically for consultations and MRI reviews.',
        style: 'Clear, friendly, knowledgeable clinic receptionist',
      },
      {
        speaker: 'patient',
        timestamp: '00:29',
        text: "That's right near my office. What's the fee for a second opinion MRI review?",
        style: 'Conversational, interested Indian caller',
      },
      {
        speaker: 'ai',
        timestamp: '00:34',
        text: "It's ₹800 flat — the same transparent OPD fee, including your physical shoulder assessment and MRI review. Let me queue a priority callback from our Park Street coordinator and text you our booking link right now.",
        style: 'Reassuring, crisp, warm human receptionist tone',
      },
      {
        speaker: 'patient',
        timestamp: '00:46',
        text: 'Sounds great, please send the WhatsApp link. Thank you!',
        style: 'Appreciative, relaxed Indian caller',
      },
      {
        speaker: 'ai',
        timestamp: '00:50',
        text: "Already on its way to your WhatsApp along with the Park Street Metro Gate 3 directions. Our coordinator will confirm your Tuesday 2:30 PM slot shortly. Have a comfortable day ahead!",
        style: 'Warm, upbeat, courteous closing tone',
      },
    ],
    hinglish: [
      {
        speaker: 'ai',
        timestamp: '00:01',
        text: 'Hello, Apex Orthopaedic & Spine Clinic! Hamara reception desk abhi dusri call par hai, isliye aapko hold na karna pade iske liye maine turant pick up kiya. Bataiye, kaise madad karoon?',
        style: 'Warm, prompt, helpful Indian receptionist speaking natural Hinglish',
      },
      {
        speaker: 'patient',
        timestamp: '00:09',
        text: 'Achha laga busy tone nahi mila. Mujhe Park Street branch mein shoulder stiffness aur MRI review ke liye appointment chahiye tha.',
        style: 'Relieved, polite Indian caller in Hinglish',
      },
      {
        speaker: 'ai',
        timestamp: '00:18',
        text: 'Ji bilkul! Hamara Park Street Annex — 18 Park Street, Suite 304 — har Tuesday, Thursday aur Saturday ko dopahar 2:00 PM se 4:30 PM tak khulta hai, consultations aur MRI review ke liye.',
        style: 'Clear, helpful, friendly Hinglish receptionist',
      },
      {
        speaker: 'patient',
        timestamp: '00:29',
        text: 'Mere office ke paas hi hai. MRI second opinion ki fee kitni hai?',
        style: 'Casual, natural Hinglish caller',
      },
      {
        speaker: 'ai',
        timestamp: '00:34',
        text: 'Fee bilkul transparent hai — ₹800 OPD charge, jismein shoulder exam aur MRI review dono shaamil hain. Main abhi priority callback queue kar deti hoon aur aapko booking link WhatsApp par bhej deti hoon.',
        style: 'Warm, trustworthy, calm Hinglish tone',
      },
      {
        speaker: 'patient',
        timestamp: '00:46',
        text: 'Bahut badhiya, WhatsApp par link bhej dijiye. Dhanyavaad!',
        style: 'Happy, appreciative caller in Hinglish',
      },
      {
        speaker: 'ai',
        timestamp: '00:50',
        text: 'Link aur Park Street Metro Gate 3 ka location abhi pahunch raha hai. Hamari team Tuesday 2:30 PM confirm karne ke liye jald hi call karegi. Take care!',
        style: 'Warm, cheerful closing Hinglish voice',
      },
    ],
    bengali: [
      {
        speaker: 'ai',
        timestamp: '00:01',
        text: 'নমস্কার, অ্যাপেক্স অর্থোপেডিক অ্যান্ড স্পাইন ক্লিনিক! আমাদের রিসেপশন ডেস্ক এখন অন্য একটি কলে ব্যস্ত, তাই আপনাকে অপেক্ষা না করিয়ে আমি সাথে সাথে ধরলাম। বলুন, কী সাহায্য করব?',
        style: 'Warm, prompt, courteous Kolkata Bengali receptionist',
      },
      {
        speaker: 'patient',
        timestamp: '00:10',
        text: 'ভালো লাগল বিজি টোন পেলাম না। কাঁধের ব্যথা আর এমআরআই দেখানোর জন্য পার্ক স্ট্রিট চেম্বারে কি অ্যাপয়েন্টমেন্ট পাওয়া যাবে?',
        style: 'Pleasantly surprised, polite Bengali caller',
      },
      {
        speaker: 'ai',
        timestamp: '00:19',
        text: 'হ্যাঁ, অবশ্যই। আমাদের পার্ক স্ট্রিট অ্যানেক্স — ১৮ পার্ক স্ট্রিট, স্যুট ৩০৪ — প্রতি মঙ্গল, বৃহস্পতি ও শনিবার দুপুর ২:০০টা থেকে ৪:৩০টা পর্যন্ত খোলা থাকে, কনসালটেশন ও এমআরআই রিভিউয়ের জন্য।',
        style: 'Clear, polite, friendly Kolkata Bengali receptionist',
      },
      {
        speaker: 'patient',
        timestamp: '00:31',
        text: 'ওটা তো আমার অফিসের খুব কাছে। এমআরআই রিভিউয়ের ফি কত?',
        style: 'Natural, conversational Bengali caller',
      },
      {
        speaker: 'ai',
        timestamp: '00:36',
        text: 'কনসালটেশন ফি ৮০০ টাকা — এর মধ্যেই পরীক্ষা আর এমআরআই রিপোর্ট রিভিউ দুটোই থাকছে। আমি আমাদের পার্ক স্ট্রিট কো-অর্ডিনেটরের কলব্যাক কিউ করে এখনই হোয়াটসঅ্যাপে বুকিং লিঙ্ক পাঠিয়ে দিচ্ছি।',
        style: 'Reassuring, warm, transparent Bengali voice',
      },
      {
        speaker: 'patient',
        timestamp: '00:47',
        text: 'খুব ভালো, হোয়াটসঅ্যাপে পাঠিয়ে দিন। অনেক ধন্যবাদ।',
        style: 'Grateful, warm Bengali caller',
      },
      {
        speaker: 'ai',
        timestamp: '00:52',
        text: 'এখনই পাঠিয়ে দিচ্ছি পার্ক স্ট্রিট মেট্রো গেট ৩-এর লোকেশন সহ। মঙ্গলবার দুপুর ২:৩০টার স্লট কনফার্ম করতে আমাদের টিম শিগগিরই ফোন করবে। ভালো থাকবেন!',
        style: 'Warm, caring closing Kolkata Bengali voice',
      },
    ],
  },
  'red-flag': {
    english: [
      {
        speaker: 'ai',
        timestamp: '00:01',
        text: "Good evening, Apex Orthopaedic & Spine Clinic. I'm here to help you right away. What happened?",
        style: 'Calm, attentive, reassuring hospital receptionist',
      },
      {
        speaker: 'patient',
        timestamp: '00:06',
        text: 'My father just slipped on the wet stairs. His lower back hurts badly and his left leg suddenly feels numb and weak — he cannot stand up.',
        style: 'Anxious, breathless, urgent family member calling after a fall',
      },
      {
        speaker: 'ai',
        timestamp: '00:15',
        text: 'Please take a deep breath — you did the right thing calling right away. Because there is sudden leg weakness and numbness after a fall, please do not try to lift or walk him. Keep him lying flat and comfortable, and head to the nearest hospital emergency department immediately.',
        style: 'Very calm, steady, deeply comforting yet clear emergency triage nurse/receptionist voice',
      },
      {
        speaker: 'patient',
        timestamp: '00:29',
        text: "Okay, I'll call an ambulance right now. Should I wait for Dr. Chatterjee's morning OPD?",
        style: 'Worried, seeking clear guidance',
      },
      {
        speaker: 'ai',
        timestamp: '00:35',
        text: 'No, please do not wait for routine morning OPD. Sudden weakness or loss of sensation after trauma needs urgent emergency imaging right away. I am logging this priority alert for our on-call doctor now and texting you the nearest ER pin and safe spine precautions.',
        style: 'Steady, empathetic, crystal-clear compassionate guidance without causing panic',
      },
      {
        speaker: 'patient',
        timestamp: '00:48',
        text: 'Thank you so much for guiding me clearly. Calling the ambulance now.',
        style: 'Focused, reassured family member',
      },
      {
        speaker: 'ai',
        timestamp: '00:53',
        text: "Stay right beside him and keep him still until paramedics arrive. The emergency checklist and nearest ER directions are on your WhatsApp right now. Please follow up once he's safely admitted.",
        style: 'Gentle, steady, deeply reassuring closing tone',
      },
    ],
    hinglish: [
      {
        speaker: 'ai',
        timestamp: '00:01',
        text: 'Namaste, Apex Orthopaedic & Spine Clinic. Main aapki madad ke liye hoon — bataiye kya hua?',
        style: 'Calm, attentive Indian receptionist speaking natural Hinglish',
      },
      {
        speaker: 'patient',
        timestamp: '00:06',
        text: 'Mere papa abhi geeli seedhi par fisal gaye. Lower back mein bahut tez dard hai aur left leg achanak sunn aur kamzor lag raha hai — woh khade nahi ho pa rahe.',
        style: 'Anxious, urgent Indian caller speaking natural Hinglish',
      },
      {
        speaker: 'ai',
        timestamp: '00:15',
        text: 'Gehri saans lijiye, aapne sahi kiya turant call karke. Girne ke baad achanak pair mein kamzori ya sunn-pan aaye, toh please unhe uthane ya chalane ki koshish bilkul mat kijiye. Unhe seedha leta rehne dein aur turant nazdeeki hospital ER le jayein.',
        style: 'Very calm, reassuring, steady emergency triage Hinglish voice',
      },
      {
        speaker: 'patient',
        timestamp: '00:29',
        text: 'Theek hai, main abhi ambulance bula raha hoon. Kya kal subah OPD ka wait karein?',
        style: 'Worried, seeking clear direction in Hinglish',
      },
      {
        speaker: 'ai',
        timestamp: '00:35',
        text: 'Nahi, bilkul wait mat kijiye. Trauma ke baad achanak leg weakness ko turant emergency scan ki zaroorat hoti hai. Main abhi on-call doctor ko priority alert log kar rahi hoon aur aapko nazdeeki ER pin WhatsApp par bhej rahi hoon.',
        style: 'Calm, firm yet compassionate Hinglish voice',
      },
      {
        speaker: 'patient',
        timestamp: '00:47',
        text: 'Sahi guidance ke liye bahut shukriya. Main abhi ambulance ko call kar raha hoon.',
        style: 'Calmer, thankful Hinglish caller',
      },
      {
        speaker: 'ai',
        timestamp: '00:52',
        text: 'Paramedics ke aane tak unke paas rahiye aur hilne mat dijiye. Safety checklist aur ER location WhatsApp par bhej diya gaya hai. Himmat rakhiye.',
        style: 'Deeply empathetic, steady, comforting closing Hinglish voice',
      },
    ],
    bengali: [
      {
        speaker: 'ai',
        timestamp: '00:01',
        text: 'নমস্কার, অ্যাপেক্স অর্থোপেডিক অ্যান্ড স্পাইন ক্লিনিক। আমি শুনছি — কী হয়েছে বলুন?',
        style: 'Calm, attentive, reassuring Kolkata Bengali receptionist',
      },
      {
        speaker: 'patient',
        timestamp: '00:06',
        text: 'বাবা এইমাত্র ভেজা সিঁড়িতে পড়ে গেছেন। কোমরে খুব ব্যথা আর বাঁ পাটা হঠাৎ অবশ লাগছে, কিছুতেই দাঁড়াতে পারছেন না।',
        style: 'Very worried, urgent Bengali caller',
      },
      {
        speaker: 'ai',
        timestamp: '00:15',
        text: 'অস্থির হবেন না, আপনি একদম ঠিক সময়ে ফোন করেছেন। পড়ে যাওয়ার পর হঠাৎ পা অবশ বা দুর্বল হয়ে গেলে দয়া করে উনাকে তোলার বা হাঁটানোর চেষ্টা করবেন না। উনাকে সোজা শুইয়ে রাখুন এবং এখনই কাছের হাসপাতালের ইমার্জেন্সিতে নিয়ে যান।',
        style: 'Very calm, steady, deeply reassuring Kolkata Bengali voice',
      },
      {
        speaker: 'patient',
        timestamp: '00:30',
        text: 'ঠিক আছে, আমি অ্যাম্বুলেন্স ডাকছি। কাল সকালের ওপিডির জন্য কি অপেক্ষা করব?',
        style: 'Anxious, looking for clear Bengali guidance',
      },
      {
        speaker: 'ai',
        timestamp: '00:36',
        text: 'না, দয়া করে সকাল পর্যন্ত অপেক্ষা করবেন না। এই অবস্থায় জরুরি ইমার্জেন্সি স্ক্যান প্রয়োজন। আমি এখনই আমাদের অন-কল ডাক্তারকে প্রায়োরিটি অ্যালার্ট পাঠাচ্ছি এবং হোয়াটসঅ্যাপে কাছের ইআর লোকেশন দিচ্ছি।',
        style: 'Calm, clear, compassionate Kolkata Bengali guidance',
      },
      {
        speaker: 'patient',
        timestamp: '00:48',
        text: 'সঠিক পরামর্শ দেওয়ার জন্য অনেক ধন্যবাদ। আমি এখনই অ্যাম্বুলেন্সে ফোন করছি।',
        style: 'Focused, reassured Bengali caller',
      },
      {
        speaker: 'ai',
        timestamp: '00:53',
        text: 'অ্যাম্বুলেন্স আসা পর্যন্ত বাবার পাশে থাকুন এবং নড়াচড়া করতে দেবেন না। হোয়াটসঅ্যাপে জরুরি নির্দেশিকা ও লোকেশন চলে গেছে। সাহস রাখুন।',
        style: 'Gentle, steady, deeply caring closing Bengali voice',
      },
    ],
  },
};
