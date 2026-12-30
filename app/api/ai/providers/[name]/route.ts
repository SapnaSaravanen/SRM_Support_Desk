import { NextResponse } from "next/server";
import { removeAiProvider } from "@/app/api/ai/service";
import { isAiProviderName } from "@/lib/ai";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;

  if (!isAiProviderName(name)) {
    return NextResponse.json(
      { error: "Please choose a valid provider." },
      { status: 400 }
    );
  }

  try {
    const removed = await removeAiProvider(name);
    if (!removed) {
      return NextResponse.json(
        { error: "Provider not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(`DELETE /api/ai/providers/${name} failed:`, error);
    return NextResponse.json(
      { error: "Could not remove provider. Please try again." },
      { status: 500 }
    );
  }
}
