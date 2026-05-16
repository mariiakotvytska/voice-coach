// Shared types for communication analysis results.

export type Locale = "en" | "uk";

export type SentimentLabel = "positive" | "neutral" | "negative" | "mixed";

export interface AnalysisStrength {
  title: string;
  detail: string;
}

export interface AnalysisWeakness {
  title: string;
  detail: string;
}

export interface AnalysisRecommendation {
  title: string;
  action: string;
  priority: "high" | "medium" | "low";
}

export interface TimelineMoment {
  timestamp: string; // mm:ss
  label: string;
  type: "filler" | "pause" | "interruption" | "highlight";
  detail?: string;
  speakerId?: string; // optional — which speaker this moment belongs to
}

export interface SpeakingStats {
  wordsPerMinute: number;
  speakingTimePercent: number;
  fillerWordsCount: number;
  longPausesCount: number;
  interruptionsCount: number;
  averageConfidence: number; // 0-100
}

// Stats and qualitative analysis for a single speaker in the recording.
export interface SpeakerProfile {
  id: string; // "speaker-1", "speaker-2", ...
  label: string; // "Speaker 1" or an inferred name like "Mariia"
  isHost?: boolean; // true for the user / primary mic where we can tell
  speakingTimePercent: number;
  wordsPerMinute: number;
  fillerWordsCount: number;
  longPausesCount: number;
  interruptionsCount: number;
  averageConfidence: number;
  sentiment: SentimentLabel;
  summary: string; // 1-2 sentences on their contribution
  strengths: AnalysisStrength[];
  weaknesses: AnalysisWeakness[];
  recommendations: AnalysisRecommendation[];
}

export interface TranscriptLine {
  speakerId: string;
  timestamp: string;
  text: string;
}

// Translated content for a single locale. Index-aligned with the base
// arrays where applicable (timeline[i] <-> translation.timeline[i]).
export interface AnalysisTranslation {
  title?: string;
  summary?: string;
  strengths?: AnalysisStrength[];
  weaknesses?: AnalysisWeakness[];
  recommendations?: AnalysisRecommendation[];
  // Timeline: only label/detail are translated, type/timestamp/speakerId stay.
  timelineLabels?: { label: string; detail?: string }[];
  // Per-speaker translatable fields (index-aligned with base speakers[]).
  speakers?: {
    label: string;
    summary: string;
    strengths: AnalysisStrength[];
    weaknesses: AnalysisWeakness[];
    recommendations: AnalysisRecommendation[];
  }[];
}

export interface CommunicationAnalysis {
  id: string;
  createdAt: string;
  title: string;
  durationSeconds: number;
  overallScore: number; // 0-100
  sentiment: SentimentLabel;
  summary: string;
  transcript: string; // legacy / plain-text full transcript
  // Optional: speaker-segmented transcript. May be empty for legacy records.
  transcriptLines?: TranscriptLine[];
  speakers?: SpeakerProfile[];
  stats: SpeakingStats;
  strengths: AnalysisStrength[];
  weaknesses: AnalysisWeakness[];
  recommendations: AnalysisRecommendation[];
  timeline: TimelineMoment[];
  // Language of the base fields above (what Gemini originally emitted).
  language?: Locale;
  // Cache of translations into other locales — populated on first view.
  translations?: Partial<Record<Locale, AnalysisTranslation>>;
}
