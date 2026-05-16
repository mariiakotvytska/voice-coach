"use client";

import { motion } from "framer-motion";
import { useT } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

const QUOTES: { quoteKey: MessageKey; authorKey: MessageKey; roleKey: MessageKey }[] = [
  { quoteKey: "testimonials.q1.quote", authorKey: "testimonials.q1.author", roleKey: "testimonials.q1.role" },
  { quoteKey: "testimonials.q2.quote", authorKey: "testimonials.q2.author", roleKey: "testimonials.q2.role" },
  { quoteKey: "testimonials.q3.quote", authorKey: "testimonials.q3.author", roleKey: "testimonials.q3.role" },
];

export function Testimonials() {
  const { t } = useT();
  return (
    <section id="testimonials" className="relative py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-gradient mb-4">
            {t("testimonials.title")}
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {QUOTES.map((q, i) => (
            <motion.figure
              key={q.authorKey}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="glass rounded-2xl p-7"
            >
              <blockquote className="text-white/85 leading-relaxed">
                &ldquo;{t(q.quoteKey)}&rdquo;
              </blockquote>
              <figcaption className="mt-5 pt-5 border-t border-white/10">
                <div className="text-sm font-medium text-white">{t(q.authorKey)}</div>
                <div className="text-xs text-white/50">{t(q.roleKey)}</div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
