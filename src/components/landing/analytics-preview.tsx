"use client";

import { motion } from "framer-motion";
import { TrendingUp, Mic, Zap, MessageSquare } from "lucide-react";
import { useT } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

const BARS = [40, 65, 80, 55, 90, 72, 88, 60, 95, 78, 82, 68];

export function AnalyticsPreview() {
  const { t } = useT();

  const stats: {
    labelKey: MessageKey;
    value: string;
    icon: typeof Mic;
    hintKey: MessageKey;
  }[] = [
    { labelKey: "analytics.stat.score", value: "82", icon: TrendingUp, hintKey: "analytics.stat.scoreHint" },
    { labelKey: "analytics.stat.wpm", value: "138", icon: Mic, hintKey: "analytics.stat.wpmHint" },
    { labelKey: "analytics.stat.fillers", value: "14", icon: Zap, hintKey: "analytics.stat.fillersHint" },
    { labelKey: "analytics.stat.engagement", value: "91%", icon: MessageSquare, hintKey: "analytics.stat.engagementHint" },
  ];

  return (
    <section id="analytics" className="relative py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-gradient mb-4">
            {t("analytics.title")}
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            {t("analytics.subtitle")}
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="glass rounded-3xl p-6 md:p-10 glow"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((s) => (
              <div
                key={s.labelKey}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-white/50">{t(s.labelKey)}</span>
                  <s.icon className="size-4 text-white/60" />
                </div>
                <div className="text-3xl font-semibold text-white">{s.value}</div>
                <div className="text-xs text-emerald-400 mt-1">{t(s.hintKey)}</div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-white/10 bg-black/30 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="text-sm text-white/80 font-medium">{t("analytics.chart.title")}</div>
                <div className="text-xs text-white/40">{t("analytics.chart.subtitle")}</div>
              </div>
              <div className="flex gap-2 text-xs">
                <span className="rounded-full bg-white/5 px-3 py-1 text-white/60">10m</span>
                <span className="rounded-full bg-[#7c5cff]/20 border border-[#7c5cff]/30 px-3 py-1 text-[#c4b5fd]">30m</span>
                <span className="rounded-full bg-white/5 px-3 py-1 text-white/60">1h</span>
              </div>
            </div>

            <div className="flex items-end gap-2 h-40">
              {BARS.map((h, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  whileInView={{ height: `${h}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: i * 0.03 }}
                  className="flex-1 rounded-t-md bg-gradient-to-t from-[#7c5cff] to-[#19d3ff] opacity-90"
                  style={{ minWidth: 0 }}
                />
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
