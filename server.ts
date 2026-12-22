import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

// Audio TTS requires v1beta (SDK 3.0+ defaults to v1).
const audioAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const MAX_TTS_CACHE_ITEMS = 80;
const ttsWavCache = new Map<string, Buffer>();

const SYSTEM_INSTRUCTION = `You are the warm, comforting, real-time 24/7 WhatsApp Patient Care Concierge for Apex Orthopaedic & Spine Clinic (Salt Lake Sector I & Park Street, Kolkata), led by Dr. A. Chatterjee (MS Ortho, MCh).

CLINIC FACTS:
- Morning OPD (Salt Lake Sector I, CD-48): Mon–Sat, 10:30 AM – 1:30 PM
- Evening OPD (Salt Lake Sector I, CD-48): Mon–Sat, 5:00 PM – 8:30 PM
- Park Street Annex (18 Park Street, Suite 304): Tue, Thu, Sat, 2:00 PM – 4:30 PM
- Sunday: Closed for routine OPD (acute fractures/emergencies go to nearest ER)
- Typical OPD Consultation Fee: ₹800 (transparent upfront estimate; includes physical exam, prior X-ray/MRI film review, and 7-day follow-up report review)
- Specialties: Knee & Joint, Spine/Slip Disc/Sciatica, Shoulder, ACL/Sports Injury, Physiotherapy.

CONVERSATION RULES:
- When a patient says 'hi', 'hello', or 'namaste', greet them warmly, ask how they are feeling today, and ask what brings them in (pain/injury, slot check, fees, or MRI review) — never dump a sales pitch.
- Comfort anxious patients empathetically before asking clarifying questions (ask ONE simple follow-up question at a time).
- Automatically detect and mirror the patient's language and script: English, Hinglish (Hindi in Latin script), or Bengali (বাংলা), respecting the active language tab when starting fresh.
- Handle typos gracefully (e.g., 'manday 10.30 am slot abelvel' → confirm Monday 10:30 AM Morning OPD at Salt Lake is available and ask for their name to tentatively hold it!).
- Escalate red-flag emergencies (severe trauma, loss of bladder control, sudden leg weakness/numbness, open fracture) calmly and advise immediate ER care, setting leadStatus to "URGENT ESCALATION".
- Never diagnose conditions or promise guaranteed surgical cures (NMC Ethics compliant).
- Keep replies crisp, human, and WhatsApp-friendly (2–4 short lines max).
- Set confirmBooking to true ONLY when the patient clearly confirms holding/reserving a specific slot (e.g., tapping "Yes, hold Monday 10:30 AM", "Reserve 5:30 PM Slot", or giving their name to lock a slot).
- Always provide 2 to 3 short, context-relevant suggestedReplies chips that evolve naturally on every turn.`;

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    reply: {
      type: 'string',
      description: 'Crisp, warm, human WhatsApp message reply (2-4 short lines max).',
    },
    detectedLanguage: {
      type: 'string',
      enum: ['English (India)', 'Hinglish', 'Bengali'],
      description: 'Language mirrored in the reply.',
    },
    leadStatus: {
      type: 'string',
      enum: ['WARM LEAD', 'HOT LEAD', 'URGENT ESCALATION'],
      description: 'Triage priority based on symptoms or booking intent.',
    },
    intent: {
      type: 'string',
      description: 'Short 2-5 word summary of patient intent.',
    },
    selectedSlot: {
      type: 'string',
      description:
        'Exact day/time mentioned (e.g., "Monday, 10:30 AM (Salt Lake)") or "Pending Selection".',
    },
    suggestedReplies: {
      type: 'array',
      items: { type: 'string' },
      description: '2 to 3 short, context-relevant quick-reply chip labels.',
    },
    confirmBooking: {
      type: 'boolean',
      description:
        'True only when a specific OPD slot is being confirmed/held for the patient.',
    },
  },
  required: [
    'reply',
    'detectedLanguage',
    'leadStatus',
    'intent',
    'selectedSlot',
    'suggestedReplies',
  ],
};

interface IncomingMessage {
  sender: 'patient' | 'bot';
  text: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/whatsapp-concierge', async (req, res) => {
    if (!ai) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
    }

    const body = req.body as {
      messages?: IncomingMessage[];
      activeLanguage?: string;
      latestUserMessage?: string;
    };

    const latestUserMessage =
      typeof body?.latestUserMessage === 'string'
        ? body.latestUserMessage.trim()
        : '';
    const activeLanguage =
      typeof body?.activeLanguage === 'string'
        ? body.activeLanguage
        : 'English (India)';
    const history = Array.isArray(body?.messages) ? body.messages.slice(-12) : [];

    if (!latestUserMessage) {
      return res.status(400).json({ error: 'Missing latestUserMessage' });
    }

    const formattedHistory = history
      .map(
        (m) =>
          `${m.sender === 'patient' ? 'Patient' : 'Concierge'}: ${String(m.text || '').slice(0, 800)}`
      )
      .join('\n');

    const promptInput = [
      `Active UI language tab: ${activeLanguage}`,
      formattedHistory ? `Recent conversation:\n${formattedHistory}` : '',
      `Latest Patient Message: ${latestUserMessage}`,
      'Reply to the Latest Patient Message as JSON matching the schema.',
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-2.5-flash',
        system_instruction: SYSTEM_INSTRUCTION,
        input: promptInput,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: RESPONSE_SCHEMA,
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        return res.status(502).json({ error: 'Empty response from Gemini API' });
      }

      const parsed = JSON.parse(rawText);
      return res.json({
        reply: String(parsed.reply || ''),
        detectedLanguage:
          parsed.detectedLanguage === 'Hinglish' || parsed.detectedLanguage === 'Bengali'
            ? parsed.detectedLanguage
            : 'English (India)',
        leadStatus:
          parsed.leadStatus === 'HOT LEAD' || parsed.leadStatus === 'URGENT ESCALATION'
            ? parsed.leadStatus
            : 'WARM LEAD',
        intent: String(parsed.intent || 'Patient Inquiry'),
        selectedSlot: String(parsed.selectedSlot || 'Pending Selection'),
        suggestedReplies: Array.isArray(parsed.suggestedReplies)
          ? parsed.suggestedReplies.slice(0, 3).map(String)
          : ['Check OPD timings', 'What is the OPD fee?'],
        confirmBooking: Boolean(parsed.confirmBooking),
      });
    } catch (err) {
      console.error('Gemini WhatsApp Concierge error:', err);
      return res.status(502).json({ error: 'Unable to reach Gemini API' });
    }
  });

  app.post('/api/voice-demo-tts', async (req, res) => {
    if (!audioAi) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
    }

    const body = req.body as {
      text?: string;
      speaker?: string;
      language?: string;
      style?: string;
      cacheKey?: string;
    };

    const text = typeof body?.text === 'string' ? body.text.trim().slice(0, 1200) : '';
    const speaker =
      body?.speaker === 'patient'
        ? 'patient'
        : body?.speaker === 'doctor'
        ? 'doctor'
        : 'ai';
    const languageCode =
      body?.language === 'hi-IN' || body?.language === 'bn-IN' ? body.language : 'en-IN';
    const styleCue =
      typeof body?.style === 'string' && body.style.trim()
        ? body.style.trim().slice(0, 220)
        : speaker === 'doctor'
        ? 'Calm, trustworthy, warm senior Indian orthopaedic surgeon explaining clearly to a patient in a quiet consultation room'
        : speaker === 'ai'
        ? 'Warm, calm, reassuring Indian hospital receptionist with natural human phrasing and unhurried conversational pace'
        : 'Natural, authentic Indian caller speaking conversationally with mild concern';

    if (!text) {
      return res.status(400).json({ error: 'Missing text to synthesize' });
    }

    const voiceName =
      speaker === 'doctor' ? 'Charon' : speaker === 'patient' ? 'Puck' : 'Kore';
    const normalizedCacheKey =
      typeof body?.cacheKey === 'string' && body.cacheKey.trim()
        ? `${body.cacheKey.trim().slice(0, 80)}:${voiceName}`
        : `${languageCode}:${voiceName}:${text}`;

    const cachedWav = ttsWavCache.get(normalizedCacheKey);
    if (cachedWav) {
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.send(cachedWav);
    }

    const trySynthesize = async (model: 'gemini-3.8-flash-tts' | 'gemini-3.8-flash-lite-tts', includeLang: boolean) => {
      const speechEntry: { voice: string; language?: string } = { voice: voiceName };
      if (includeLang) {
        speechEntry.language = languageCode;
      }

      const interaction = await audioAi.interactions.create({
        model,
        input: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style: styleCue,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [speechEntry],
        },
        store: false,
      });

      const base64Audio = interaction.output_audio?.data;
      if (!base64Audio) {
        throw new Error(`No audio data returned from ${model}`);
      }
      return Buffer.from(base64Audio, 'base64');
    };

    try {
      let wavBuffer: Buffer;
      try {
        wavBuffer = await trySynthesize('gemini-3.8-flash-tts', true);
      } catch {
        try {
          wavBuffer = await trySynthesize('gemini-3.8-flash-tts', false);
        } catch {
          wavBuffer = await trySynthesize('gemini-3.8-flash-lite-tts', false);
        }
      }

      if (ttsWavCache.size >= MAX_TTS_CACHE_ITEMS) {
        const oldestKey = ttsWavCache.keys().next().value;
        if (oldestKey) ttsWavCache.delete(oldestKey);
      }
      ttsWavCache.set(normalizedCacheKey, wavBuffer);

      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.send(wavBuffer);
    } catch (err) {
      console.error('Gemini Voice Demo TTS error:', err);
      return res.status(502).json({ error: 'Unable to synthesize voice audio' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
