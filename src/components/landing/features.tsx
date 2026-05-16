"use client";

import { motion } from "framer-motion";
import {
  Mic,
  Activity,
  Brain,
  Gauge,
  Sparkles,
  Target,
} from "lucide-react";
import { useT } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

const FEATURES: {
  icon: typeof Mic;
  titleKey: MessageKey;
  descKey: MessageKey;
}[] = [
  { icon: Mic, titleKey: "features.record.title", descKey: "features.record.desc" },
  { icon: Brain, titleKey: "features.transcribe.title", descKey: "features.transcribe.desc" },
  { icon: Activity, titleKey: "features.analytics.title", descKey: "features.analytics.desc" },
  { icon: Gauge, titleKey: "features.score.title", descKey: "features.score.desc" },
  { icon: Target, titleKey: "features.coaching.title", descKey: "features.coaching.desc" },
  { icon: Sparkles, titleKey: "features.sentiment.title", descKey: "features.sentiment.desc" },
];

export function Features() {
  const { t } = useT();
  return (
    <section id="features" className="relative py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-gradient mb-4">
            {t("features.title")}
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            {t("features.subtitle")}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.titleKey}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="glass rounded-2xl p-6 hover:bg-white/[0.07] transition group"
            >
              <div className="size-11 rounded-xl bg-gradient-to-br from-[#7c5cff]/30 to-[#19d3ff]/20 border border-white/10 grid place-items-center mb-4 group-hover:scale-110 transition">
                <f.icon className="size-5 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{t(f.titleKey)}</h3>
              <p className="text-sm text-white/60 leading-relaxed">{t(f.descKey)}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
