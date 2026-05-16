"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Upload,
  TrendingUp,
  Mic,
  Zap,
  MessageSquare,
  ArrowUpRight,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AuthGate, useCurrentUser } from "@/components/dashboard/auth-gate";
import { listAnalyses } from "@/lib/storage";
import type { CommunicationAnalysis } from "@/types/analysis";
import { formatDuration } from "@/lib/utils";
import { useT } from "@/lib/i18n/provider";

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string;
  hint: string;
  icon: typeof Mic;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-white/50">{label}</span>
          <Icon className="size-4 text-white/60" />
        </div>
        <div className="text-3xl font-semibold text-white">{value}</div>
        <div className="text-xs text-emerald-400 mt-1">{hint}</div>
      </CardContent>
    </Card>
  );
}

export function DashboardHome() {
  return (
    <AuthGate>
      <DashboardContent />
    </AuthGate>
  );
}

function DashboardContent() {
  const user = useCurrentUser();
  const { t, locale } = useT();
  const name = user?.name ?? "there";
  const firstName = name.split(" ")[0];
  const [analyses, setAnalyses] = useState<CommunicationAnalysis[]>([]);

  useEffect(() => {
    setAnalyses(listAnalyses());
  }, []);

  const latest = analyses[0];

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between mb-8 flex-wrap gap-3"
      >
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold text-white tracking-tight">
            {t("dashboard.welcome", { name: firstName })}
          </h1>
          <p className="text-sm text-white/60 mt-1">
            {t("dashboard.subtitle")}
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/upload">
            <Plus className="size-4" />
            {t("dashboard.newAnalysis")}
          </Link>
        </Button>
      </motion.div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label={t("dashboard.stat.score")}
          value={latest ? String(latest.overallScore) : "—"}
          hint={
            latest
              ? t("dashboard.stat.scoreHintFilled")
              : t("dashboard.stat.scoreHintEmpty")
          }
          icon={TrendingUp}
        />
        <StatCard
          label={t("dashboard.stat.wpm")}
          value={latest ? String(latest.stats.wordsPerMinute) : "—"}
          hint={t("dashboard.stat.wpmHint")}
          icon={Mic}
        />
        <StatCard
          label={t("dashboard.stat.fillers")}
          value={latest ? String(latest.stats.fillerWordsCount) : "—"}
          hint={t("dashboard.stat.fillersHint")}
          icon={Zap}
        />
        <StatCard
          label={t("dashboard.stat.sessions")}
          value={String(analyses.length)}
          hint={t("dashboard.stat.sessionsHint")}
          icon={MessageSquare}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-8">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t("dashboard.latest.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            {latest ? (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="font-medium text-white">{latest.title}</div>
                    <div className="text-xs text-white/50">
                      {formatDuration(latest.durationSeconds)} ·{" "}
                      {new Date(latest.createdAt).toLocaleDateString(
                        locale === "uk" ? "uk-UA" : "en-US",
                      )}
                    </div>
                  </div>
                  <Badge variant="success">{latest.overallScore}/100</Badge>
                </div>
                <Progress value={latest.overallScore} className="mb-4" />
                <p className="text-sm text-white/70 leading-relaxed line-clamp-3 mb-4">
                  {latest.summary}
                </p>
                <Button asChild variant="secondary" size="sm">
                  <Link href={`/dashboard/results/${latest.id}`}>
                    {t("dashboard.latest.openReport")} <ArrowUpRight className="size-3" />
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="py-10 text-center">
                <div className="mx-auto size-14 rounded-2xl bg-white/5 border border-white/10 grid place-items-center mb-4">
                  <Upload className="size-6 text-white/70" />
                </div>
                <h3 className="text-white font-medium mb-1">
                  {t("dashboard.latest.empty.title")}
                </h3>
                <p className="text-sm text-white/60 mb-5">
                  {t("dashboard.latest.empty.subtitle")}
                </p>
                <Button asChild>
                  <Link href="/dashboard/upload">
                    {t("dashboard.latest.empty.cta")}
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("dashboard.tip.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="primary" className="mb-3">
              {t("dashboard.tip.badge")}
            </Badge>
            <p className="text-sm text-white/80 leading-relaxed">
              {t("dashboard.tip.text")}
            </p>
            <p className="mt-4 text-xs text-white/40">
              {t("dashboard.tip.footer")}
            </p>
          </CardContent>
        </Card>
      </div>

      {analyses.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle>{t("dashboard.recent.title")}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-white/5">
              {analyses.slice(0, 6).map((a) => (
                <li key={a.id}>
                  <Link
                    href={`/dashboard/results/${a.id}`}
                    className="flex items-center justify-between px-6 py-4 hover:bg-white/[0.03] transition"
                  >
                    <div>
                      <div className="text-white text-sm font-medium">
                        {a.title}
                      </div>
                      <div className="text-xs text-white/50">
                        {new Date(a.createdAt).toLocaleString(
                          locale === "uk" ? "uk-UA" : "en-US",
                        )}{" "}
                        · {formatDuration(a.durationSeconds)}
                      </div>
                    </div>
                    <Badge variant={a.overallScore >= 75 ? "success" : "warning"}>
                      {a.overallScore}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
