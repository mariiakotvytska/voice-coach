"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  Mic,
  Square,
  Loader2,
  Sparkles,
  FileAudio,
  Monitor,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { saveAnalysis } from "@/lib/storage";
import type { CommunicationAnalysis } from "@/types/analysis";
import { useT } from "@/lib/i18n/provider";

type Mode = "idle" | "recording" | "analyzing" | "error";
type Source = "mic" | "meeting";

export function Uploader() {
  const router = useRouter();
  const { t, locale } = useT();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const cleanupRef = useRef<(() => void)[]>([]);
  const chunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [mode, setMode] = useState<Mode>("idle");
  const [source, setSource] = useState<Source>("mic");
  const [error, setError] = useState<string | null>(null);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [progress, setProgress] = useState("");

  function reset() {
    setMode("idle");
    setError(null);
    setRecordSeconds(0);
    setProgress("");
    chunksRef.current = [];
    if (recordTimerRef.current) clearInterval(recordTimerRef.current);
  }

  function tearDown() {
    cleanupRef.current.forEach((fn) => {
      try {
        fn();
      } catch {}
    });
    cleanupRef.current = [];
    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      audioContextRef.current.close().catch(() => {});
    }
    audioContextRef.current = null;
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
  }

  async function analyze(blob: Blob, title: string) {
    setMode("analyzing");
    setProgress(t("upload.progress.uploading"));

    const form = new FormData();
    form.append("audio", blob, "recording.webm");
    form.append("title", title);
    // Tell the server what language the analysis text should come back in.
    form.append("locale", locale);

    try {
      setProgress(t("upload.progress.transcribing"));
      const res = await fetch("/api/analyze", { method: "POST", body: form });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Analysis failed");
      }
      const analysis: CommunicationAnalysis = await res.json();
      setProgress(t("upload.progress.saving"));
      saveAnalysis(analysis);
      router.push(`/dashboard/results/${analysis.id}`);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : t("upload.errors.generic"));
      setMode("error");
    }
  }

  async function startMicRecording() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      cleanupRef.current.push(() =>
        stream.getTracks().forEach((track) => track.stop()),
      );
      beginRecording(stream, `Solo · ${new Date().toLocaleString()}`);
    } catch (err) {
      setError(t("upload.errors.micDenied"));
      setMode("error");
      console.error(err);
    }
  }

  async function startMeetingCapture() {
    setError(null);
    setSource("meeting");

    try {
      const display = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });

      const tabAudio = display.getAudioTracks();
      display.getVideoTracks().forEach((track) => track.stop());

      if (tabAudio.length === 0) {
        display.getTracks().forEach((track) => track.stop());
        setError(t("upload.errors.tabAudio"));
        setMode("error");
        return;
      }

      cleanupRef.current.push(() => tabAudio.forEach((track) => track.stop()));

      tabAudio[0].addEventListener("ended", () => {
        if (mediaRecorderRef.current?.state === "recording") {
          stopRecording();
        }
      });

      let micStream: MediaStream | null = null;
      try {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        cleanupRef.current.push(() =>
          micStream?.getTracks().forEach((track) => track.stop()),
        );
      } catch {
        console.warn("Mic unavailable, capturing tab audio only.");
      }

      const ctx = new AudioContext();
      audioContextRef.current = ctx;
      const dest = ctx.createMediaStreamDestination();

      ctx.createMediaStreamSource(new MediaStream(tabAudio)).connect(dest);
      if (micStream) {
        ctx.createMediaStreamSource(micStream).connect(dest);
      }

      const title = `Meeting · ${new Date().toLocaleString()}`;
      beginRecording(dest.stream, title);
    } catch (err) {
      const message =
        err instanceof Error && err.name === "NotAllowedError"
          ? t("upload.errors.shareCancelled")
          : t("upload.errors.generic");
      setError(message);
      setMode("error");
      console.error(err);
      tearDown();
    }
  }

  function beginRecording(stream: MediaStream, title: string) {
    const candidates = [
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/ogg;codecs=opus",
    ];
    const mimeType =
      candidates.find((c) => MediaRecorder.isTypeSupported(c)) ?? "";

    const recorder = new MediaRecorder(
      stream,
      mimeType ? { mimeType } : undefined,
    );
    chunksRef.current = [];

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, {
        type: mimeType || "audio/webm",
      });
      tearDown();
      analyze(blob, title);
    };

    mediaRecorderRef.current = recorder;
    recorder.start(1000);
    setMode("recording");
    setRecordSeconds(0);
    recordTimerRef.current = setInterval(() => {
      setRecordSeconds((s) => s + 1);
    }, 1000);
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    if (recordTimerRef.current) clearInterval(recordTimerRef.current);
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    analyze(f, f.name.replace(/\.[^.]+$/, ""));
  }

  function handleStartMic() {
    setSource("mic");
    startMicRecording();
  }

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <div className="mb-8">
        <Badge variant="primary" className="mb-3">
          <Sparkles className="size-3" /> {t("upload.badge")}
        </Badge>
        <h1 className="text-3xl font-semibold text-white tracking-tight mb-2">
          {t("upload.title")}
        </h1>
        <p className="text-white/60">{t("upload.subtitle")}</p>
      </div>

      <AnimatePresence mode="wait">
        {mode === "analyzing" && (
          <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Card>
              <CardContent className="py-16 text-center">
                <div className="mx-auto size-16 rounded-2xl bg-gradient-to-br from-[#7c5cff] to-[#19d3ff] grid place-items-center mb-5 animate-pulse-glow">
                  <Loader2 className="size-7 text-white animate-spin" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-1">
                  {t("upload.analyzing.title")}
                </h3>
                <p className="text-white/60 text-sm">{progress}</p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {mode === "recording" && (
          <motion.div key="recording" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Card>
              <CardContent className="py-14 text-center">
                <div className="mx-auto size-20 rounded-full bg-red-500/20 border border-red-500/40 grid place-items-center mb-5 animate-pulse">
                  {source === "meeting" ? (
                    <Monitor className="size-9 text-red-400" />
                  ) : (
                    <Mic className="size-9 text-red-400" />
                  )}
                </div>
                <h3 className="text-xl font-semibold text-white mb-1">
                  {source === "meeting"
                    ? t("upload.recording.meeting")
                    : t("upload.recording.solo")}
                </h3>
                <p className="text-3xl font-mono text-white/80 my-4">
                  {Math.floor(recordSeconds / 60)}:
                  {(recordSeconds % 60).toString().padStart(2, "0")}
                </p>
                {source === "meeting" && (
                  <p className="text-xs text-white/50 mb-4 max-w-md mx-auto">
                    {t("upload.recording.hint")}
                  </p>
                )}
                <Button onClick={stopRecording} variant="destructive">
                  <Square className="size-4" /> {t("upload.recording.stop")}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {(mode === "idle" || mode === "error") && (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid md:grid-cols-3 gap-5"
          >
            <Card
              className="hover:bg-white/[0.06] transition cursor-pointer relative overflow-hidden md:col-span-1"
              onClick={startMeetingCapture}
            >
              <div className="absolute -top-12 -right-12 size-32 bg-[#7c5cff]/20 blur-2xl rounded-full pointer-events-none" />
              <CardContent className="p-8 text-center relative">
                <Badge variant="primary" className="mb-4">
                  {t("upload.cards.meeting.badge")}
                </Badge>
                <div className="mx-auto size-16 rounded-2xl bg-gradient-to-br from-[#7c5cff]/40 to-[#19d3ff]/30 border border-white/10 grid place-items-center mb-4">
                  <Monitor className="size-7 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-1">
                  {t("upload.cards.meeting.title")}
                </h3>
                <p className="text-sm text-white/60 mb-5">
                  {t("upload.cards.meeting.desc")}
                </p>
                <Button className="w-full">
                  <Monitor className="size-4" /> {t("upload.cards.meeting.cta")}
                </Button>
              </CardContent>
            </Card>

            <Card
              className="hover:bg-white/[0.06] transition cursor-pointer"
              onClick={handleStartMic}
            >
              <CardContent className="p-8 text-center">
                <div className="mx-auto size-16 rounded-2xl bg-gradient-to-br from-[#19d3ff]/30 to-[#7c5cff]/20 border border-white/10 grid place-items-center mb-4">
                  <Mic className="size-7 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-1">
                  {t("upload.cards.solo.title")}
                </h3>
                <p className="text-sm text-white/60 mb-5">
                  {t("upload.cards.solo.desc")}
                </p>
                <Button variant="secondary" className="w-full">
                  <Mic className="size-4" /> {t("upload.cards.solo.cta")}
                </Button>
              </CardContent>
            </Card>

            <Card
              className="hover:bg-white/[0.06] transition cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <CardContent className="p-8 text-center">
                <div className="mx-auto size-16 rounded-2xl bg-gradient-to-br from-white/15 to-white/5 border border-white/10 grid place-items-center mb-4">
                  <Upload className="size-7 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-1">
                  {t("upload.cards.file.title")}
                </h3>
                <p className="text-sm text-white/60 mb-5">
                  {t("upload.cards.file.desc")}
                </p>
                <Button variant="secondary" className="w-full">
                  <FileAudio className="size-4" /> {t("upload.cards.file.cta")}
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={onFile}
                />
              </CardContent>
            </Card>

            {error && (
              <div className="md:col-span-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300 flex items-center justify-between">
                <span>{error}</span>
                <Button variant="ghost" size="sm" onClick={reset}>
                  {t("upload.errors.dismiss")}
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {(mode === "idle" || mode === "error") && (
        <div className="mt-8 glass rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <Monitor className="size-4 text-[#c4b5fd]" /> {t("upload.howto.title")}
          </h3>
          <ol className="space-y-2 text-sm text-white/70">
            {(["s1", "s2", "s3", "s4", "s5"] as const).map((s, i) => (
              <li key={s}>
                <span className="text-[#c4b5fd] font-medium">{i + 1}.</span>{" "}
                {t(`upload.howto.${s}`)}
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs text-white/40">{t("upload.howto.footer")}</p>
        </div>
      )}
    </div>
  );
}
