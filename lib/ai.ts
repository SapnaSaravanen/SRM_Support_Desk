export const AI_PROVIDERS = [
  {
    name: "Victopia",
    address: "https://llm.victopialabs.com/v1",
  },
  {
    name: "Gemini",
    address: "https://generativelanguage.googleapis.com/v1beta/openai",
  },
  {
    name: "Other",
    address: "",
  },
] as const;

export type AiProviderName = (typeof AI_PROVIDERS)[number]["name"];

export function isAiProviderName(value: unknown): value is AiProviderName {
  return (
    value === "Victopia" || value === "Gemini" || value === "Other"
  );
}

export function normalizeAiAddress(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const address = value.trim().replace(/\/+$/, "");
  if (!address.startsWith("https://")) return null;

  try {
    const url = new URL(address);
    if (url.protocol !== "https:" || !url.hostname) return null;
    return address;
  } catch {
    return null;
  }
}
