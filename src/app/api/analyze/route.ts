import { NextResponse } from "next/server";
import { analyzeAudio } from "@/lib/gemini";
import { buildMockAnalysis } from "@/lib/mock-analysis";
import type { CommunicationAnalysis } from "@/types/analysis";

// Server route — receives the audio blob and returns a structured analysis.
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const audio = form.get("audio");
    const title = (form.get("title") as string) || "Untitled session";
    const rawLocale = (form.get("locale") as string) || "en";
    const locale = rawLocale === "uk" ? "uk" : "en";

    if (!(audio instanceof Blob)) {
      return NextResponse.json({ error: "Missing audio" }, { status: 400 });
    }

    const buffer = Buffer.from(await audio.arrayBuffer());
    const base64 = buffer.toString("base64");
    const mimeType = audio.type || "audio/webm";

    try {
      const result = await analyzeAudio({ base64, mimeType }, { locale });
      const analysis: CommunicationAnalysis = {
        ...result,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        title: result.title || title,
        language: locale,
      };
      return NextResponse.json(analysis);
    } catch (err) {
      // Gemini failed — return a clearly-marked mock so the UI still works.
      console.error("Gemini analysis failed, returning mock:", err);
      const mock = buildMockAnalysis(`${title} (demo data)`);
      return NextResponse.json(mock);
    }
  } catch (err) {
    console.error("Analyze route error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 },
    );
  }
}
