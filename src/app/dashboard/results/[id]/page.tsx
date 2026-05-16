import { ResultsView } from "@/components/dashboard/results-view";
import { AuthGate } from "@/components/dashboard/auth-gate";

export const metadata = { title: "Analysis — VoiceCoach" };

// Next.js 16: params is a Promise.
export default async function ResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <AuthGate>
      <ResultsView id={id} />
    </AuthGate>
  );
}
