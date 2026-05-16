"use client";

import type { CommunicationAnalysis } from "@/types/analysis";

// Persists past analyses to localStorage — replace with a DB later.

const KEY = "vc.analyses";

export function listAnalyses(): CommunicationAnalysis[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as CommunicationAnalysis[];
  } catch {
    return [];
  }
}

export function saveAnalysis(analysis: CommunicationAnalysis) {
  const all = listAnalyses();
  all.unshift(analysis);
  window.localStorage.setItem(KEY, JSON.stringify(all.slice(0, 50)));
}

export function getAnalysis(id: string): CommunicationAnalysis | null {
  return listAnalyses().find((a) => a.id === id) ?? null;
}

// Merge a partial patch into a stored analysis and persist back.
export function updateAnalysis(
  id: string,
  patch: Partial<CommunicationAnalysis>,
): CommunicationAnalysis | null {
  const all = listAnalyses();
  const idx = all.findIndex((a) => a.id === id);
  if (idx < 0) return null;
  const next = { ...all[idx], ...patch };
  all[idx] = next;
  window.localStorage.setItem(KEY, JSON.stringify(all));
  return next;
}
