"use client";

import {
  Mic,
  Zap,
  Pause,
  AlertTriangle,
  Star,
  TrendingUp,
  Crown,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type {
  SpeakerProfile,
  SentimentLabel,
  TranscriptLine,
} from "@/types/analysis";
import { useT } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

// Distinct colors per speaker — cycled by index.
const SPEAKER_PALETTE = [
  { ring: "ring-[#7c5cff]/40", bg: "bg-[#7c5cff]/15", text: "text-[#c4b5fd]", solid: "#7c5cff" },
  { ring: "ring-[#19d3ff]/40", bg: "bg-[#19d3ff]/15", text: "text-[#67e8f9]", solid: "#19d3ff" },
  { ring: "ring-emerald-400/40", bg: "bg-emerald-400/15", text: "text-emerald-300", solid: "#34d399" },
  { ring: "ring-amber-400/40", bg: "bg-amber-400/15", text: "text-amber-300", solid: "#fbbf24" },
  { ring: "ring-rose-400/40", bg: "bg-rose-400/15", text: "text-rose-300", solid: "#fb7185" },
];

export function speakerColor(index: number) {
  return SPEAKER_PALETTE[index % SPEAKER_PALETTE.length];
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

function initials(label: string) {
  return label
    .split(/\s+/)
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

interface SpeakersSectionProps {
  speakers: SpeakerProfile[];
}

export function SpeakersSection({ speakers }: SpeakersSectionProps) {
  const { t } = useT();
  if (!speakers || speakers.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2 flex-wrap">
          <span>{t("speakers.title")}</span>
          <Badge variant="default">
            {t("speakers.detected", { count: speakers.length })}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue={speakers[0].id}>
          <TabsList className="flex-wrap">
            {speakers.map((s, i) => {
              const c = speakerColor(i);
              return (
                <TabsTrigger key={s.id} value={s.id}>
                  <span
                    className={cn(
                      "size-5 rounded-full grid place-items-center text-[10px] font-semibold",
                      c.bg,
                      c.text,
                    )}
                  >
                    {initials(s.label)}
                  </span>
                  <span>{s.label}</span>
                  {s.isHost && <Crown className="size-3 text-amber-300" />}
                </TabsTrigger>
              );
            })}
          </TabsList>

          {speakers.map((s, i) => (
            <TabsContent key={s.id} value={s.id}>
              <SpeakerDetail speaker={s} colorIndex={i} />
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}

function SpeakerDetail({
  speaker,
  colorIndex,
}: {
  speaker: SpeakerProfile;
  colorIndex: number;
}) {
  const { t } = useT();
  const c = speakerColor(colorIndex);

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-4 flex-wrap">
        <div
          className={cn(
            "size-14 rounded-2xl grid place-items-center font-semibold text-lg",
            c.bg,
            c.text,
            "ring-2",
            c.ring,
          )}
        >
          {initials(speaker.label)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-lg font-semibold text-white">
              {speaker.label}
            </span>
            {speaker.isHost && (
              <Badge variant="warning">
                <Crown className="size-3" /> {t("speakers.host")}
              </Badge>
            )}
            <Badge variant={SENTIMENT_VARIANT[speaker.sentiment]}>
              {t(SENTIMENT_KEY[speaker.sentiment])}
            </Badge>
          </div>
          <p className="text-sm text-white/70 leading-relaxed">
            {speaker.summary}
          </p>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2 text-xs text-white/60">
          <span>{t("speakers.speakingTime")}</span>
          <span className="text-white font-medium">
            {speaker.speakingTimePercent}%
          </span>
        </div>
        <Progress value={speaker.speakingTimePercent} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatTile label={t("speakers.stat.wpm")} value={speaker.wordsPerMinute} icon={Mic} />
        <StatTile label={t("speakers.stat.fillers")} value={speaker.fillerWordsCount} icon={Zap} />
        <StatTile label={t("speakers.stat.pauses")} value={speaker.longPausesCount} icon={Pause} />
        <StatTile
          label={t("speakers.stat.confidence")}
          value={`${speaker.averageConfidence}/100`}
          icon={TrendingUp}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <h4 className="text-sm font-medium text-white mb-2 flex items-center gap-2">
            <Star className="size-4 text-emerald-300" /> {t("speakers.strengths")}
          </h4>
          <ul className="space-y-2">
            {speaker.strengths.map((s, i) => (
              <li
                key={i}
                className="rounded-lg border border-white/10 bg-white/[0.02] p-3"
              >
                <div className="text-sm font-medium text-white">{s.title}</div>
                <div className="text-xs text-white/60 mt-0.5">{s.detail}</div>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-medium text-white mb-2 flex items-center gap-2">
            <AlertTriangle className="size-4 text-amber-300" /> {t("speakers.weaknesses")}
          </h4>
          <ul className="space-y-2">
            {speaker.weaknesses.map((w, i) => (
              <li
                key={i}
                className="rounded-lg border border-white/10 bg-white/[0.02] p-3"
              >
                <div className="text-sm font-medium text-white">{w.title}</div>
                <div className="text-xs text-white/60 mt-0.5">{w.detail}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {speaker.recommendations.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-white mb-2">
            {t("speakers.recommendations")}
          </h4>
          <div className="space-y-2">
            {speaker.recommendations.map((r, i) => (
              <div
                key={i}
                className="rounded-lg border border-white/10 bg-white/[0.03] p-3"
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="text-sm font-medium text-white">
                    {r.title}
                  </div>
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
                <p className="text-xs text-white/70">{r.action}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatTile({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: typeof Mic;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-white/50">{label}</span>
        <Icon className="size-3.5 text-white/50" />
      </div>
      <div className="text-lg font-semibold text-white">{value}</div>
    </div>
  );
}

// Speaker-labeled transcript renderer.
export function SpeakerTranscript({
  lines,
  speakers,
}: {
  lines: TranscriptLine[];
  speakers: SpeakerProfile[];
}) {
  const lookup = new Map(speakers.map((s, i) => [s.id, { s, i }]));

  return (
    <div className="space-y-3">
      {lines.map((line, idx) => {
        const entry = lookup.get(line.speakerId);
        const label = entry?.s.label ?? line.speakerId;
        const c = entry ? speakerColor(entry.i) : speakerColor(0);
        return (
          <div key={idx} className="flex gap-3">
            <div
              className={cn(
                "size-8 shrink-0 rounded-lg grid place-items-center text-xs font-semibold",
                c.bg,
                c.text,
              )}
              title={label}
            >
              {initials(label)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className={cn("text-xs font-medium", c.text)}>
                  {label}
                </span>
                <span className="text-xs font-mono text-white/40">
                  {line.timestamp}
                </span>
              </div>
              <p className="text-sm text-white/80 leading-relaxed">
                {line.text}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
