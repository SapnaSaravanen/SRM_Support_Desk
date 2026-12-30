import Link from "next/link";
import { Suspense } from "react";
import AiSettings from "@/components/ai-settings";
import { getAiProviders } from "@/app/api/ai/service";
import type { AiProviderPublic } from "@/lib/types";

export const dynamic = "force-dynamic";

export default function SettingsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-12">
      <Link href="/" className="text-sm text-blue-700 hover:underline">
        Back to list
      </Link>

      <h1 className="mt-4 text-3xl font-semibold text-blue-700">
        AI Settings
      </h1>
      <p className="mt-2 text-gray-600">
        Choose an AI provider for ticket priority suggestions.
      </p>

      <Suspense
        fallback={
          <p className="mt-8 text-sm text-gray-600">Loading AI settings...</p>
        }
      >
        <SettingsContent />
      </Suspense>
    </main>
  );
}

async function SettingsContent() {
  let providers: AiProviderPublic[] = [];
  let loadError = "";

  try {
    providers = await getAiProviders();
  } catch (error) {
    console.error("Failed to load AI settings:", error);
    loadError = "Could not load saved AI settings. Please try again.";
  }

  return (
    <AiSettings initialProviders={providers} initialLoadError={loadError} />
  );
}
