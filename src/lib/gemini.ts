import { GoogleGenAI } from "@google/genai";
import type {
  AnalysisTranslation,
  CommunicationAnalysis,
  Locale,
} from "@/types/analysis";

// Server-only Gemini client. Reads API key from env.
function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }
  return new GoogleGenAI({ apiKey });
}

const ANALYSIS_MODEL = "gemini-2.5-flash";

// Map our locale codes to a natural-language instruction for the model.
const LOCALE_INSTRUCTION: Record<string, string> = {
  en: "Respond in English for all text fields (title, summary, transcript, strengths, weaknesses, recommendations, speaker summaries, etc.). Transcribed speech should be in the original spoken language.",
  uk: "Respond in Ukrainian (українська мова) for ALL natural-language text fields: title, summary, strengths, weaknesses, recommendations, speaker summaries, timeline labels, and label fields. Transcribed speech (transcript and transcriptLines.text) MUST remain in the original spoken language exactly as said.",
};

const ANALYSIS_SYSTEM_PROMPT = `You are an expert communication coach analyzing a recorded meeting or conversation.
Listen to the audio carefully and produce a strict JSON object that matches the schema provided.

SPEAKER DIARIZATION
- Identify every distinct speaker you can hear.
- Assign each a stable id: "speaker-1", "speaker-2", "speaker-3", ...
- For "label", use the speaker's name if it is clearly addressed in the conversation (e.g. "Hey Mariia, what do you think?" -> label "Mariia"). Otherwise use "Speaker 1", "Speaker 2", etc.
- If one speaker is clearly the host / interviewer / primary mic, mark isHost: true. Only one speaker may be the host. If you cannot tell, leave isHost false on everyone.
- For every speaker, fill ALL the per-speaker fields (stats, sentiment, summary, strengths, weaknesses, recommendations). Strengths/weaknesses/recommendations should each have 1-3 items per speaker.

TRANSCRIPT
- Provide both "transcript" (plain text, no labels) and "transcriptLines" (array of {speakerId, timestamp, text}). transcriptLines should have one entry per turn or natural sentence boundary.

ANALYSIS RULES
- Detect filler words: um, uh, like, you know, basically, sort of, kind of, etc., in any language present.
- Detect long pauses (>2s of silence within a speaker's turn) and interruptions (one speaker starts before another finishes).
- Score from 0 to 100 — be honest, not flattering.
- Be specific. Reference timestamps and concrete moments.
- Return ONLY valid JSON. No markdown, no commentary, no code fences.`;

// Minimal OpenAPI-ish schema. Repeats are tolerated by Gemini.
const ANALYSIS_JSON_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    durationSeconds: { type: "number" },
    overallScore: { type: "number" },
    sentiment: {
      type: "string",
      enum: ["positive", "neutral", "negative", "mixed"],
    },
    summary: { type: "string" },
    transcript: { type: "string" },
    transcriptLines: {
      type: "array",
      items: {
        type: "object",
        properties: {
          speakerId: { type: "string" },
          timestamp: { type: "string" },
          text: { type: "string" },
        },
        required: ["speakerId", "timestamp", "text"],
      },
    },
    speakers: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          label: { type: "string" },
          isHost: { type: "boolean" },
          speakingTimePercent: { type: "number" },
          wordsPerMinute: { type: "number" },
          fillerWordsCount: { type: "number" },
          longPausesCount: { type: "number" },
          interruptionsCount: { type: "number" },
          averageConfidence: { type: "number" },
          sentiment: {
            type: "string",
            enum: ["positive", "neutral", "negative", "mixed"],
          },
          summary: { type: "string" },
          strengths: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                detail: { type: "string" },
              },
              required: ["title", "detail"],
            },
          },
          weaknesses: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                detail: { type: "string" },
              },
              required: ["title", "detail"],
            },
          },
          recommendations: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                action: { type: "string" },
                priority: { type: "string", enum: ["high", "medium", "low"] },
              },
              required: ["title", "action", "priority"],
            },
          },
        },
        required: [
          "id",
          "label",
          "speakingTimePercent",
          "wordsPerMinute",
          "fillerWordsCount",
          "longPausesCount",
          "interruptionsCount",
          "averageConfidence",
          "sentiment",
          "summary",
          "strengths",
          "weaknesses",
          "recommendations",
        ],
      },
    },
    stats: {
      type: "object",
      properties: {
        wordsPerMinute: { type: "number" },
        speakingTimePercent: { type: "number" },
        fillerWordsCount: { type: "number" },
        longPausesCount: { type: "number" },
        interruptionsCount: { type: "number" },
        averageConfidence: { type: "number" },
      },
      required: [
        "wordsPerMinute",
        "speakingTimePercent",
        "fillerWordsCount",
        "longPausesCount",
        "interruptionsCount",
        "averageConfidence",
      ],
    },
    strengths: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          detail: { type: "string" },
        },
        required: ["title", "detail"],
      },
    },
    weaknesses: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          detail: { type: "string" },
        },
        required: ["title", "detail"],
      },
    },
    recommendations: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          action: { type: "string" },
          priority: { type: "string", enum: ["high", "medium", "low"] },
        },
        required: ["title", "action", "priority"],
      },
    },
    timeline: {
      type: "array",
      items: {
        type: "object",
        properties: {
          timestamp: { type: "string" },
          label: { type: "string" },
          type: {
            type: "string",
            enum: ["filler", "pause", "interruption", "highlight"],
          },
          detail: { type: "string" },
          speakerId: { type: "string" },
        },
        required: ["timestamp", "label", "type"],
      },
    },
  },
  required: [
    "title",
    "durationSeconds",
    "overallScore",
    "sentiment",
    "summary",
    "transcript",
    "transcriptLines",
    "speakers",
    "stats",
    "strengths",
    "weaknesses",
    "recommendations",
    "timeline",
  ],
};

export interface AudioPayload {
  base64: string;
  mimeType: string;
}

export interface AnalyzeOptions {
  // UI locale of the user — Gemini will respond in this language.
  locale?: "en" | "uk";
}

// Calls Gemini with inline audio bytes and returns a structured analysis.
export async function analyzeAudio(
  audio: AudioPayload,
  options: AnalyzeOptions = {},
): Promise<Omit<CommunicationAnalysis, "id" | "createdAt">> {
  const ai = getClient();
  const locale = options.locale ?? "en";
  const languageInstruction =
    LOCALE_INSTRUCTION[locale] ?? LOCALE_INSTRUCTION.en;

  const response = await ai.models.generateContent({
    model: ANALYSIS_MODEL,
    contents: [
      {
        role: "user",
        parts: [
          { text: ANALYSIS_SYSTEM_PROMPT },
          { text: `LANGUAGE\n${languageInstruction}` },
          {
            inlineData: {
              data: audio.base64,
              mimeType: audio.mimeType,
            },
          },
          {
            text: "Analyze this recording and return JSON matching the response schema. Identify every distinct speaker.",
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: ANALYSIS_JSON_SCHEMA as unknown as never,
      temperature: 0.4,
    },
  });

  const text = response.text ?? "";
  if (!text) {
    throw new Error("Empty Gemini response");
  }

  return JSON.parse(text);
}

// --- Translation ---

const TARGET_LANG_NAME: Record<Locale, string> = {
  en: "English",
  uk: "Ukrainian (українська мова)",
};

// Schema for what we ask Gemini to fill in when translating.
const TRANSLATION_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    summary: { type: "string" },
    strengths: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          detail: { type: "string" },
        },
        required: ["title", "detail"],
      },
    },
    weaknesses: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          detail: { type: "string" },
        },
        required: ["title", "detail"],
      },
    },
    recommendations: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          action: { type: "string" },
          priority: { type: "string", enum: ["high", "medium", "low"] },
        },
        required: ["title", "action", "priority"],
      },
    },
    timelineLabels: {
      type: "array",
      items: {
        type: "object",
        properties: {
          label: { type: "string" },
          detail: { type: "string" },
        },
        required: ["label"],
      },
    },
    speakers: {
      type: "array",
      items: {
        type: "object",
        properties: {
          label: { type: "string" },
          summary: { type: "string" },
          strengths: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                detail: { type: "string" },
              },
              required: ["title", "detail"],
            },
          },
          weaknesses: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                detail: { type: "string" },
              },
              required: ["title", "detail"],
            },
          },
          recommendations: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                action: { type: "string" },
                priority: { type: "string", enum: ["high", "medium", "low"] },
              },
              required: ["title", "action", "priority"],
            },
          },
        },
        required: [
          "label",
          "summary",
          "strengths",
          "weaknesses",
          "recommendations",
        ],
      },
    },
  },
  required: [
    "title",
    "summary",
    "strengths",
    "weaknesses",
    "recommendations",
    "timelineLabels",
    "speakers",
  ],
};

// Take a base analysis and produce a translation of its coaching text fields
// into the target locale. Transcript stays in the original spoken language.
export async function translateAnalysis(
  base: CommunicationAnalysis,
  targetLocale: Locale,
): Promise<AnalysisTranslation> {
  const ai = getClient();
  const targetName = TARGET_LANG_NAME[targetLocale];

  // Build a compact payload of just the fields we need translated, keyed
  // by index so we can reassemble back into the analysis on the client.
  const payload = {
    title: base.title,
    summary: base.summary,
    strengths: base.strengths,
    weaknesses: base.weaknesses,
    recommendations: base.recommendations,
    timelineLabels: base.timeline.map((m) => ({ label: m.label, detail: m.detail })),
    speakers: (base.speakers ?? []).map((s) => ({
      label: s.label,
      summary: s.summary,
      strengths: s.strengths,
      weaknesses: s.weaknesses,
      recommendations: s.recommendations,
    })),
  };

  const prompt = `You are a professional translator for an AI communication-coaching app.
Translate the following analysis JSON into ${targetName}.

RULES:
- Preserve the EXACT same structure, order, and array lengths.
- Preserve numerical values and enum values (priority: high/medium/low) unchanged.
- For speaker labels that are personal names (e.g. "Maria"), transliterate naturally for the target language ("Марія" in Ukrainian). For generic labels like "Speaker 1" / "Speaker 2", translate to the natural equivalent ("Спікер 1", "Спікер 2").
- Tone: professional, warm, concise — like a coach speaking to the user.
- Do NOT add or remove items. Do NOT translate audio transcripts (none are included here).
- Return ONLY valid JSON matching the response schema.

INPUT:
${JSON.stringify(payload)}`;

  const response = await ai.models.generateContent({
    model: ANALYSIS_MODEL,
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: TRANSLATION_SCHEMA as unknown as never,
      temperature: 0.2,
    },
  });

  const text = response.text ?? "";
  if (!text) throw new Error("Empty translation response");

  return JSON.parse(text) as AnalysisTranslation;
}
