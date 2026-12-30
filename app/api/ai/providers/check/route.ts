import { NextResponse } from "next/server";
import { normalizeAiAddress } from "@/lib/ai";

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

  const address = normalizeAiAddress(payload.address);
  if (!address) {
    return NextResponse.json(
      { error: "Address must start with https://." },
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

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(`${address}/models`, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
      },
      signal: controller.signal,
      cache: "no-store",
    });

    if (response.status === 401 || response.status === 403) {
      return NextResponse.json(
        {
          error:
            "The API key was refused. Please check the key and try again.",
        },
        { status: 400 }
      );
    }

    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            "The AI provider could not list models. Please check the key and address.",
        },
        { status: 502 }
      );
    }

    const data = (await response.json().catch(() => null)) as {
      data?: unknown;
      models?: unknown;
    } | null;

    const rawList = Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data?.models)
        ? data.models
        : [];

    const modelNames = new Set<string>();
    for (const item of rawList) {
      if (typeof item === "string" && item.trim() !== "") {
        modelNames.add(item.trim());
      } else if (typeof item === "object" && item !== null) {
        const itemRecord = item as Record<string, unknown>;
        if (typeof itemRecord.id === "string" && itemRecord.id.trim() !== "") {
          modelNames.add(itemRecord.id.trim());
        } else if (
          typeof itemRecord.name === "string" &&
          itemRecord.name.trim() !== ""
        ) {
          modelNames.add(itemRecord.name.trim().replace(/^models\//, ""));
        }
      }
    }

    const models = Array.from(modelNames);
    if (models.length === 0) {
      return NextResponse.json(
        { error: "No models were returned for this key." },
        { status: 400 }
      );
    }

    return NextResponse.json({ models });
  } catch (error) {
    if (controller.signal.aborted) {
      return NextResponse.json(
        { error: "The AI provider took too long to answer. Please try again." },
        { status: 504 }
      );
    }
    console.error(
      "POST /api/ai/providers/check failed:",
      error instanceof Error ? error.message : "unknown error"
    );
    return NextResponse.json(
      {
        error:
          "Could not reach the AI provider. Check the address and try again.",
      },
      { status: 502 }
    );
  } finally {
    clearTimeout(timeout);
  }
}
