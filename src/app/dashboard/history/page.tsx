"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AuthGate } from "@/components/dashboard/auth-gate";
import { listAnalyses } from "@/lib/storage";
import type { CommunicationAnalysis } from "@/types/analysis";
import { formatDuration } from "@/lib/utils";
import { useT } from "@/lib/i18n/provider";

export default function HistoryPage() {
  return (
    <AuthGate>
      <HistoryContent />
    </AuthGate>
  );
}

function HistoryContent() {
  const { t, locale } = useT();
  const [analyses, setAnalyses] = useState<CommunicationAnalysis[]>([]);

  useEffect(() => setAnalyses(listAnalyses()), []);

  return (
    <div className="p-6 md:p-10 max-w-4xl">
      <h1 className="text-2xl font-semibold text-white mb-6">{t("history.title")}</h1>
      {analyses.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-white/60">
            {t("history.empty.before")}
            <Link href="/dashboard/upload" className="text-[#c4b5fd] hover:underline">
              {t("history.empty.link")}
            </Link>
            {t("history.empty.after")}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <ul className="divide-y divide-white/5">
              {analyses.map((a) => (
                <li key={a.id}>
                  <Link
                    href={`/dashboard/results/${a.id}`}
                    className="flex items-center justify-between px-6 py-4 hover:bg-white/[0.03] transition"
                  >
                    <div>
                      <div className="text-white text-sm font-medium">{a.title}</div>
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
