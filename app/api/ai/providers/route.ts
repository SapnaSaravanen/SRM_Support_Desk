import { NextResponse } from "next/server";
import {
  getAiProviders,
  saveAiProvider,
} from "@/app/api/ai/service";
import { encryptSecret } from "@/lib/ai-crypto";
import { isAiProviderName, normalizeAiAddress } from "@/lib/ai";

export async function GET() {
  try {
    const providers = await getAiProviders();
    return NextResponse.json({ providers });
  } catch (error) {
    console.error("GET /api/ai/providers failed:", error);
    return NextResponse.json(
      { error: "Could not load AI settings. Please try again." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const payload =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : {};

  const name = payload.name;
  if (!isAiProviderName(name)) {
    return NextResponse.json(
      { error: "Please choose a valid provider." },
      { status: 400 }
    );
  }

  const address = normalizeAiAddress(payload.address);
  if (!address) {
    return NextResponse.json(
      { error: "Address must start with https://." },
      { status: 400 }
    );
  }

  const model = typeof payload.model === "string" ? payload.model.trim() : "";
  if (model === "") {
    return NextResponse.json(
      { error: "Please check the key and choose a model." },
      { status: 400 }
    );
  }

  const apiKey =
    typeof payload.apiKey === "string" ? payload.apiKey.trim() : "";
  if (apiKey === "") {
    return NextResponse.json(
      { error: "Please paste an API key." },
      { status: 400 }
    );
  }

  let encryptedKey: string;
  try {
    encryptedKey = encryptSecret(apiKey);
  } catch (error) {
    console.error(
      "AI key encryption failed:",
      error instanceof Error ? error.message : "unknown error"
    );
    return NextResponse.json(
      {
        error:
          "Could not save API key. AI settings are not configured correctly on the server.",
      },
      { status: 500 }
    );
  }

  try {
    const provider = await saveAiProvider({
      name,
      address,
      model,
      secret: encryptedKey,
      hint: apiKey.slice(-4),
    });
    return NextResponse.json({ provider });
  } catch (error) {
    console.error("POST /api/ai/providers failed:", error);
    return NextResponse.json(
      { error: "Could not save AI settings. Please try again." },
      { status: 500 }
    );
  }
}
