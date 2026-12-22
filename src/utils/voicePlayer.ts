/**
 * Selects the most natural, human-sounding browser SpeechSynthesis voice available
 * as a graceful fallback when server neural TTS audio is unavailable.
 */
const PREFERRED_VOICE_PATTERNS = [
  /natural/i,
  /neural/i,
  /online/i,
  /google.*india|google.*hindi|google.*bengali|google uk english female/i,
  /samantha|veena|rishi|karen|moira|tessa|daniel|serena|enhanced|premium/i,
  /google/i,
];

function scoreVoice(
  voice: SpeechSynthesisVoice,
  targetLang: string,
  speaker: 'ai' | 'patient' | 'doctor'
): number {
  let score = 0;
  const vLang = voice.lang.toLowerCase();
  const baseLang = targetLang.toLowerCase().split('-')[0];

  if (vLang === targetLang.toLowerCase()) score += 45;
  else if (vLang.startsWith(baseLang)) score += 30;
  else if (vLang.startsWith('en-in')) score += 24;
  else if (vLang.startsWith('en-gb') || vLang.startsWith('en-us')) score += 12;

  for (let i = 0; i < PREFERRED_VOICE_PATTERNS.length; i++) {
    if (PREFERRED_VOICE_PATTERNS[i].test(voice.name)) {
      score += 40 - i * 4;
      break;
    }
  }

  // Prefer avoiding noticeably robotic legacy desktop voices
  if (/espeak|festival|compact/i.test(voice.name)) score -= 35;

  const looksFemale = /female|samantha|karen|veena|moira|tessa|serena|heera|lekha|priya|aditi|neerja/i.test(
    voice.name
  );
  const looksMale = /male|rishi|daniel|arjun|prabhat|ravi/i.test(voice.name);

  if (speaker === 'ai' && looksFemale) score += 14;
  if ((speaker === 'patient' || speaker === 'doctor') && looksMale) score += 14;

  return score;
}

export function pickBestHumanVoice(
  targetLang: string,
  speaker: 'ai' | 'patient' | 'doctor'
): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -Infinity;

  for (const voice of voices) {
    const s = scoreVoice(voice, targetLang, speaker);
    if (s > bestScore) {
      bestScore = s;
      best = voice;
    }
  }

  return best;
}

/**
 * Estimates a realistic reading duration in ms when audio synthesis is unavailable.
 */
export function estimateLineDurationMs(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(3200, Math.min(9500, words * 360));
}
