"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  TrendingUp,
  Mic,
  Zap,
  MessageSquare,
  Pause,
  AlertTriangle,
  Star,
  Sparkles,
  Loader2,
  Languages,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { getAnalysis, updateAnalysis } from "@/lib/storage";
import type {
  AnalysisTranslation,
  CommunicationAnalysis,
  TimelineMoment,
  SentimentLabel,
  Locale,
} from "@/types/analysis";
import { formatDuration } from "@/lib/utils";
import {
  SpeakersSection,
  SpeakerTranscript,
  speakerColor,
} from "@/components/dashboard/speakers-section";
import { useT } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

function MomentIcon({ type }: { type: TimelineMoment["type"] }) {
  if (type === "filler") return <Zap className="size-4 text-amber-300" />;
  if (type === "pause") return <Pause className="size-4 text-blue-300" />;
  if (type === "interruption") return <AlertTriangle className="size-4 text-red-300" />;
  return <Star className="size-4 text-emerald-300" />;
}

const SENTIMENT_VARIANT: Record<
  SentimentLabel,
  "success" | "warning" | "destructive" | "primary"
> = {
  positive: "success",
  neutral: "primary",
  negative: "destructive",
  mixed: "warning",
};

const SENTIMENT_KEY: Record<SentimentLabel, MessageKey> = {
  positive: "common.sentiment.positive",
  neutral: "common.sentiment.neutral",
  negative: "common.sentiment.negative",
  mixed: "common.sentiment.mixed",
};

const PRIORITY_KEY: Record<"high" | "medium" | "low", MessageKey> = {
  high: "common.priority.high",
  medium: "common.priority.medium",
  low: "common.priority.low",
};

const LANG_DISPLAY_KEY: Record<Locale, MessageKey> = {
  en: "lang.english",
  uk: "lang.ukrainian",
};

// Merge a translation cache entry onto the base analysis, returning a copy
// with locale-appropriate text fields. Numbers, IDs, transcript stay base.
function applyTranslation(
  base: CommunicationAnalysis,
  tr: AnalysisTranslation,
): CommunicationAnalysis {
  const speakers = base.speakers?.map((s, i) => {
    const t = tr.speakers?.[i];
    if (!t) return s;
    return {
      ...s,
      label: t.label,
      summary: t.summary,
      strengths: t.strengths,
      weaknesses: t.weaknesses,
      recommendations: t.recommendations,
    };
  });
  const timeline = base.timeline.map((m, i) => {
    const t = tr.timelineLabels?.[i];
    if (!t) return m;
    return { ...m, label: t.label, detail: t.detail ?? m.detail };
  });
  return {
    ...base,
    title: tr.title ?? base.title,
    summary: tr.summary ?? base.summary,
    strengths: tr.strengths ?? base.strengths,
    weaknesses: tr.weaknesses ?? base.weaknesses,
    recommendations: tr.recommendations ?? base.recommendations,
    timeline,
    speakers,
  };
}

export function ResultsView({ id }: { id: string }) {
  const { t, locale } = useT();
  const [analysis, setAnalysis] = useState<CommunicationAnalysis | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState(false);
  // Ref-tracked busy flag so we don't put it in the effect's deps and
  // re-trigger the cleanup mid-fetch.
  const inflightRef = useRef(false);

  useEffect(() => {
    const a = getAnalysis(id);
    if (!a) setNotFound(true);
    else setAnalysis(a);
  }, [id]);

  // Auto-translate when the current UI locale doesn't match the analysis
  // language and we don't have a cached translation yet.
  useEffect(() => {
    if (!analysis) return;
    const baseLang: Locale = analysis.language ?? "en";
    if (locale === baseLang) return; // already in the right language
    if (analysis.translations?.[locale]) return; // cache hit
    if (inflightRef.current) return; // request already in flight

    let cancelled = false;
    inflightRef.current = true;
    setTranslating(true);
    setTranslateError(false);

    (async () => {
      try {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ analysis, target: locale }),
        });
        if (!res.ok) throw new Error(await res.text());
        const translation = (await res.json()) as AnalysisTranslation;
        if (cancelled) return;
        const updated = updateAnalysis(analysis.id, {
          translations: {
            ...(analysis.translations ?? {}),
            [locale]: translation,
          },
        });
        if (updated) setAnalysis(updated);
      } catch (err) {
        console.error("Translation failed:", err);
        if (!cancelled) setTranslateError(true);
      } finally {
        inflightRef.current = false;
        if (!cancelled) setTranslating(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [analysis, locale]);

  // Render-time: pick the right language layer.
  const view = useMemo(() => {
    if (!analysis) return null;
    const baseLang: Locale = analysis.language ?? "en";
    if (locale === baseLang) return analysis;
    const cached = analysis.translations?.[locale];
    if (cached) return applyTranslation(analysis, cached);
    return analysis; // fall back to base while translation is in flight
  }, [analysis, locale]);

  if (notFound) {
    return (
      <div className="p-10 max-w-3xl mx-auto text-center">
        <h2 className="text-2xl font-semibold text-white mb-2">
          {t("results.notFound.title")}
        </h2>
        <p className="text-white/60 mb-6">{t("results.notFound.desc")}</p>
        <Button asChild>
          <Link href="/dashboard">
            <ArrowLeft className="size-4" /> {t("results.notFound.cta")}
          </Link>
        </Button>
      </div>
    );
  }

  if (!view) {
    return (
      <div className="min-h-[60vh] grid place-items-center text-white/60 text-sm">
        {t("results.loading")}
      </div>
    );
  }

  const a = view;
  const showingFallback =
    (a.language ?? "en") !== locale && !a.translations?.[locale];

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8 flex items-start justify-between flex-wrap gap-4"
      >
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm text-white/50 hover:text-white mb-3 transition"
          >
            <ArrowLeft className="size-3.5" /> {t("results.backToDashboard")}
          </Link>
          <h1 className="text-2xl md:text-3xl font-semibold text-white tracking-tight">
            {a.title}
          </h1>
          <div className="flex items-center gap-3 text-sm text-white/50 mt-2">
            <span>
              {new Date(a.createdAt).toLocaleString(
                locale === "uk" ? "uk-UA" : "en-US",
              )}
            </span>
            <span>·</span>
            <span>{formatDuration(a.durationSeconds)}</span>
            <span>·</span>
            <Badge variant={SENTIMENT_VARIANT[a.sentiment]}>
              {t(SENTIMENT_KEY[a.sentiment])}
            </Badge>
          </div>
        </div>
      </motion.div>

      {/* Translation banner */}
      {(translating || translateError) && showingFallback && (
        <div
          className={`mb-6 rounded-2xl border px-4 py-3 flex items-center gap-3 text-sm ${
            translateError
              ? "border-amber-500/30 bg-amber-500/10 text-amber-200"
              : "border-[#7c5cff]/30 bg-[#7c5cff]/10 text-[#c4b5fd]"
          }`}
        >
          {translateError ? (
            <Languages className="size-4 shrink-0" />
          ) : (
            <Loader2 className="size-4 shrink-0 animate-spin" />
          )}
          <span className="flex-1">
            {translateError
              ? t("results.translateFailed")
              : t("results.translating", {
                  lang: t(LANG_DISPLAY_KEY[locale]),
                })}
          </span>
          {translateError && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setTranslateError(false);
                // Re-trigger by nudging state — useEffect will re-run.
                setAnalysis((prev) => (prev ? { ...prev } : prev));
              }}
            >
              {t("results.translateRetry")}
            </Button>
          )}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <Card className="lg:col-span-1">
          <CardContent className="p-7 text-center">
            <div className="text-xs uppercase tracking-wider text-white/40 mb-2">
              {t("results.score.title")}
            </div>
            <div className="text-6xl font-semibold text-gradient mb-3">
              {a.overallScore}
            </div>
            <Progress value={a.overallScore} className="mb-3" />
            <p className="text-xs text-white/50">{t("results.score.detail")}</p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="size-4 text-[#c4b5fd]" /> {t("results.summary")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-white/80 leading-relaxed">{a.summary}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-white/50">{t("results.stats.wpm")}</span>
              <Mic className="size-4 text-white/60" />
            </div>
            <div className="text-2xl font-semibold text-white">
              {a.stats.wordsPerMinute}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-white/50">{t("results.stats.speakingTime")}</span>
              <MessageSquare className="size-4 text-white/60" />
            </div>
            <div className="text-2xl font-semibold text-white">
              {a.stats.speakingTimePercent}%
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-white/50">{t("results.stats.fillers")}</span>
              <Zap className="size-4 text-white/60" />
            </div>
            <div className="text-2xl font-semibold text-white">
              {a.stats.fillerWordsCount}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-white/50">{t("results.stats.confidence")}</span>
              <TrendingUp className="size-4 text-white/60" />
            </div>
            <div className="text-2xl font-semibold text-white">
              {a.stats.averageConfidence}/100
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>{t("results.strengths")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {a.strengths.map((s, i) => (
              <div key={i} className="flex gap-3">
                <div className="size-8 shrink-0 rounded-lg bg-emerald-500/15 border border-emerald-500/30 grid place-items-center">
                  <Star className="size-4 text-emerald-300" />
                </div>
                <div>
                  <div className="text-sm font-medium text-white">{s.title}</div>
                  <div className="text-xs text-white/60 mt-0.5 leading-relaxed">
                    {s.detail}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("results.weaknesses")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {a.weaknesses.map((w, i) => (
              <div key={i} className="flex gap-3">
                <div className="size-8 shrink-0 rounded-lg bg-amber-500/15 border border-amber-500/30 grid place-items-center">
                  <AlertTriangle className="size-4 text-amber-300" />
                </div>
                <div>
                  <div className="text-sm font-medium text-white">{w.title}</div>
                  <div className="text-xs text-white/60 mt-0.5 leading-relaxed">
                    {w.detail}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {a.speakers && a.speakers.length > 0 && (
        <div className="mb-6">
          <SpeakersSection speakers={a.speakers} />
        </div>
      )}

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{t("results.timeline")}</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="relative border-l border-white/10 ml-2">
            {a.timeline.map((m, i) => {
              const speakerIdx =
                a.speakers?.findIndex((s) => s.id === m.speakerId) ?? -1;
              const speaker =
                speakerIdx >= 0 ? a.speakers![speakerIdx] : null;
              const color = speaker ? speakerColor(speakerIdx) : null;
              return (
                <li key={i} className="pl-6 pb-5 relative">
                  <span className="absolute -left-[7px] top-1 size-3 rounded-full bg-gradient-to-br from-[#7c5cff] to-[#19d3ff]" />
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-xs font-mono text-white/50">
                      {m.timestamp}
                    </span>
                    <MomentIcon type={m.type} />
                    <span className="text-sm text-white font-medium">
                      {m.label}
                    </span>
                    {speaker && color && (
                      <span
                        className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-white/10 ${color.bg} ${color.text}`}
                      >
                        {speaker.label}
                      </span>
                    )}
                  </div>
                  {m.detail && (
                    <p className="text-xs text-white/60">{m.detail}</p>
                  )}
                </li>
              );
            })}
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("results.recommendations")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {a.recommendations.map((r, i) => (
            <div
              key={i}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-medium text-white">{r.title}</div>
                <Badge
                  variant={
                    r.priority === "high"
                      ? "destructive"
                      : r.priority === "medium"
                        ? "warning"
                        : "primary"
                  }
                >
                  {t(PRIORITY_KEY[r.priority])}
                </Badge>
              </div>
              <p className="text-sm text-white/70">{r.action}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <details className="mt-6">
        <summary className="text-sm text-white/60 hover:text-white cursor-pointer">
          {t("results.transcript.toggle")}
        </summary>
        <div className="mt-3 rounded-xl border border-white/10 bg-black/30 p-5 text-sm text-white/75 leading-relaxed">
          {a.transcriptLines && a.transcriptLines.length > 0 && a.speakers ? (
            <SpeakerTranscript lines={a.transcriptLines} speakers={a.speakers} />
          ) : (
            <p className="whitespace-pre-wrap">{a.transcript}</p>
          )}
        </div>
      </details>
    </div>
  );
}
