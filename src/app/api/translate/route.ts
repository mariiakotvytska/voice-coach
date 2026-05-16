import { NextResponse } from "next/server";
import { translateAnalysis } from "@/lib/gemini";
import type {
  AnalysisTranslation,
  CommunicationAnalysis,
  Locale,
} from "@/types/analysis";

export const runtime = "nodejs";
export const maxDuration = 30;

interface TranslateRequest {
  analysis: CommunicationAnalysis;
  target: Locale;
}

// POST /api/translate
// Body: { analysis: CommunicationAnalysis, target: 'en' | 'uk' }
// Returns: AnalysisTranslation
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as TranslateRequest;
    if (!body?.analysis || !body?.target) {
      return NextResponse.json(
        { error: "Missing analysis or target locale" },
        { status: 400 },
      );
    }

    const target: Locale = body.target === "uk" ? "uk" : "en";
    const translation: AnalysisTranslation = await translateAnalysis(
      body.analysis,
      target,
    );
    return NextResponse.json(translation);
  } catch (err) {
    console.error("Translate route error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Translation failed" },
      { status: 500 },
    );
  }
}
