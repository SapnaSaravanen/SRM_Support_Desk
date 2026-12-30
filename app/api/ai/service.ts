import { getSupabase } from "@/app/api/tickets/supabase";
import type { AiProviderPublic, AiProviderRow } from "@/lib/types";

const publicColumns = "name, model, hint, active";
const fullColumns = "name, address, model, secret, hint, active";

export async function getAiProviders(): Promise<AiProviderPublic[]> {
  const { data, error } = await getSupabase()
    .from("ai_providers")
    .select(publicColumns)
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Failed to load AI providers: ${error.message}`);
  }

  return (data ?? []) as AiProviderPublic[];
}

export async function getAiProviderRow(
  name: string
): Promise<AiProviderRow | null> {
  const { data, error } = await getSupabase()
    .from("ai_providers")
    .select(fullColumns)
    .eq("name", name)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load AI provider ${name}: ${error.message}`);
  }

  return (data as AiProviderRow | null) ?? null;
}

export async function getActiveAiProvider(): Promise<AiProviderRow | null> {
  const { data, error } = await getSupabase()
    .from("ai_providers")
    .select(fullColumns)
    .eq("active", true)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load active AI provider: ${error.message}`);
  }

  return (data as AiProviderRow | null) ?? null;
}

export async function saveAiProvider(input: {
  name: string;
  address: string;
  model: string;
  secret: string;
  hint: string;
}): Promise<AiProviderPublic> {
  const existing = await getAiProviderRow(input.name);

  const { data, error } = await getSupabase()
    .from("ai_providers")
    .upsert(
      {
        name: input.name,
        address: input.address,
        model: input.model,
        secret: input.secret,
        hint: input.hint,
        active: existing?.active ?? false,
      },
      { onConflict: "name" }
    )
    .select(publicColumns)
    .single();

  if (error) {
    throw new Error(`Failed to save AI provider ${input.name}: ${error.message}`);
  }

  return data as AiProviderPublic;
}

export async function setActiveAiProvider(name: string): Promise<boolean> {
  const provider = await getAiProviderRow(name);
  if (!provider) return false;

  const clearResult = await getSupabase()
    .from("ai_providers")
    .update({ active: false })
    .eq("active", true);

  if (clearResult.error) {
    throw new Error(`Failed to update AI providers: ${clearResult.error.message}`);
  }

  const activeResult = await getSupabase()
    .from("ai_providers")
    .update({ active: true })
    .eq("name", name);

  if (activeResult.error) {
    throw new Error(`Failed to activate AI provider: ${activeResult.error.message}`);
  }

  return true;
}

export async function turnOffAi(): Promise<void> {
  const { error } = await getSupabase()
    .from("ai_providers")
    .update({ active: false })
    .eq("active", true);

  if (error) {
    throw new Error(`Failed to turn off AI: ${error.message}`);
  }
}

export async function removeAiProvider(name: string): Promise<boolean> {
  const { data, error } = await getSupabase()
    .from("ai_providers")
    .delete()
    .eq("name", name)
    .select("name");

  if (error) {
    throw new Error(`Failed to remove AI provider ${name}: ${error.message}`);
  }

  return (data ?? []).length > 0;
}
