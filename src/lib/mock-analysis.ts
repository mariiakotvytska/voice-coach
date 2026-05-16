import type { CommunicationAnalysis } from "@/types/analysis";

// Used as fallback when Gemini fails or when running without an audio file.
export function buildMockAnalysis(title = "Untitled meeting"): CommunicationAnalysis {
  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    title,
    durationSeconds: 642,
    overallScore: 78,
    sentiment: "positive",
    summary:
      "A focused product sync covering the Q3 roadmap. You led most of the discussion with clear framing, though the closing was rushed and a few decisions were left open.",
    transcript:
      "Mariia: So today I wanted to walk through the roadmap... um... and make sure we are aligned on priorities. Let's start with onboarding.\nAlex: Sounds good. I have one concern about the timeline though.",
    transcriptLines: [
      { speakerId: "speaker-1", timestamp: "00:02", text: "So today I wanted to walk through the roadmap." },
      { speakerId: "speaker-1", timestamp: "00:08", text: "Um, and make sure we are aligned on priorities." },
      { speakerId: "speaker-1", timestamp: "00:14", text: "Let's start with onboarding." },
      { speakerId: "speaker-2", timestamp: "00:22", text: "Sounds good. I have one concern about the timeline though." },
      { speakerId: "speaker-1", timestamp: "00:30", text: "Sure, what's on your mind?" },
      { speakerId: "speaker-2", timestamp: "00:34", text: "We committed to ship by end of quarter, but design is still in flux." },
    ],
    speakers: [
      {
        id: "speaker-1",
        label: "Mariia",
        isHost: true,
        speakingTimePercent: 62,
        wordsPerMinute: 138,
        fillerWordsCount: 10,
        longPausesCount: 3,
        interruptionsCount: 1,
        averageConfidence: 81,
        sentiment: "positive",
        summary:
          "Drove the agenda confidently and steered the conversation back to priorities, but closed in a rush.",
        strengths: [
          { title: "Clear framing", detail: "Opened with a tight agenda and revisited it at transitions." },
          { title: "Active listening", detail: "Paraphrased Alex's concerns before responding." },
        ],
        weaknesses: [
          { title: "Filler clusters", detail: "10 fillers, two clusters in minutes 2 and 8." },
          { title: "Rushed closing", detail: "Final 90s ran 22% faster than baseline." },
        ],
        recommendations: [
          {
            title: "Pause instead of filling",
            action: "Practice 30s drills: speak, pause, continue. Target <5 fillers per 10 min.",
            priority: "high",
          },
          {
            title: "Reserve wrap-up time",
            action: "Block the last 2 minutes for action items and explicit owners.",
            priority: "medium",
          },
        ],
      },
      {
        id: "speaker-2",
        label: "Alex",
        isHost: false,
        speakingTimePercent: 38,
        wordsPerMinute: 122,
        fillerWordsCount: 4,
        longPausesCount: 1,
        interruptionsCount: 1,
        averageConfidence: 74,
        sentiment: "neutral",
        summary:
          "Raised a substantive concern about the timeline and design dependency, but tone was hesitant.",
        strengths: [
          { title: "Specific concerns", detail: "Tied risk to a concrete dependency (design)." },
        ],
        weaknesses: [
          { title: "Hedging language", detail: "Used 'maybe', 'I think' 6 times in 3 minutes." },
          { title: "Low pitch variation", detail: "Monotone delivery in the second half." },
        ],
        recommendations: [
          {
            title: "State positions directly",
            action: "Replace 'I think maybe we should' with 'We should — because…'.",
            priority: "high",
          },
        ],
      },
    ],
    stats: {
      wordsPerMinute: 138,
      speakingTimePercent: 62,
      fillerWordsCount: 14,
      longPausesCount: 4,
      interruptionsCount: 2,
      averageConfidence: 81,
    },
    strengths: [
      {
        title: "Clear framing of objectives",
        detail: "You opened with a crisp agenda and revisited it at key transitions.",
      },
      {
        title: "Active listening",
        detail: "You paraphrased teammates' points before responding in 4 of 5 cases.",
      },
    ],
    weaknesses: [
      {
        title: "Filler words",
        detail: "14 fillers detected ('um', 'like'). Spikes in minutes 2 and 8.",
      },
      {
        title: "Rushed closing",
        detail: "Final 90 seconds were 22% faster than your baseline pace.",
      },
    ],
    recommendations: [
      {
        title: "Replace fillers with pauses",
        action: "Practice 30s drills: speak, pause, continue. Target <5 fillers per 10 min.",
        priority: "high",
      },
      {
        title: "Reserve 2 minutes for wrap-up",
        action: "Block the last 2 minutes for action items and explicit owners.",
        priority: "medium",
      },
      {
        title: "Vary pitch on key points",
        action: "Mark 3 must-land sentences and rehearse with intentional emphasis.",
        priority: "low",
      },
    ],
    timeline: [
      { timestamp: "00:42", label: "Filler cluster", type: "filler", detail: "3 fillers in 12s", speakerId: "speaker-1" },
      { timestamp: "02:15", label: "Strong opening", type: "highlight", detail: "Clear agenda set", speakerId: "speaker-1" },
      { timestamp: "05:30", label: "Long pause", type: "pause", detail: "6.4s silence", speakerId: "speaker-2" },
      { timestamp: "07:12", label: "Interruption", type: "interruption", detail: "Talked over teammate", speakerId: "speaker-1" },
      { timestamp: "09:48", label: "Rushed wrap-up", type: "highlight", detail: "Pace spike", speakerId: "speaker-1" },
    ],
  };
}
