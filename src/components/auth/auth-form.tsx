"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { Mic } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { signIn } from "@/lib/auth";
import { useT } from "@/lib/i18n/provider";

interface AuthFormProps {
  mode: "signin" | "signup";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { t } = useT();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");

  const isSignup = mode === "signup";

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    signIn(email, name || undefined);
    setTimeout(() => router.push("/dashboard"), 400);
  }

  return (
    <div className="min-h-screen grid place-items-center px-6 py-20 relative">
      <div className="absolute top-6 right-6">
        <LanguageToggle />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Link href="/" className="flex items-center gap-2 justify-center mb-8 text-white">
          <span className="size-9 rounded-lg bg-gradient-to-br from-[#7c5cff] to-[#19d3ff] grid place-items-center shadow-lg shadow-[#7c5cff]/40">
            <Mic className="size-4 text-white" />
          </span>
          <span className="font-semibold tracking-tight text-lg">VoiceCoach</span>
        </Link>

        <div className="glass rounded-2xl p-8 glow">
          <h1 className="text-2xl font-semibold text-white mb-1">
            {isSignup ? t("auth.signup.title") : t("auth.signin.title")}
          </h1>
          <p className="text-sm text-white/60 mb-6">
            {isSignup ? t("auth.signup.subtitle") : t("auth.signin.subtitle")}
          </p>

          <form onSubmit={onSubmit} className="space-y-4">
            {isSignup && (
              <div className="space-y-2">
                <Label htmlFor="name">{t("auth.field.name")}</Label>
                <Input
                  id="name"
                  placeholder={t("auth.field.namePlaceholder")}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">{t("auth.field.email")}</Label>
              <Input
                id="email"
                type="email"
                placeholder={t("auth.field.emailPlaceholder")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t("auth.field.password")}</Label>
              <Input id="password" type="password" placeholder="••••••••" required />
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading
                ? t("auth.loading")
                : isSignup
                  ? t("auth.signup.button")
                  : t("auth.signin.button")}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-white/40">
            <div className="flex-1 h-px bg-white/10" />
            <span>{t("auth.or")}</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <Button variant="secondary" className="w-full" type="button">
            {t("auth.google")}
          </Button>

          <p className="mt-6 text-sm text-white/60 text-center">
            {isSignup ? (
              <>
                {t("auth.haveAccount")}{" "}
                <Link href="/signin" className="text-[#c4b5fd] hover:underline">
                  {t("auth.signinLink")}
                </Link>
              </>
            ) : (
              <>
                {t("auth.newHere")}{" "}
                <Link href="/signup" className="text-[#c4b5fd] hover:underline">
                  {t("auth.signupLink")}
                </Link>
              </>
            )}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
