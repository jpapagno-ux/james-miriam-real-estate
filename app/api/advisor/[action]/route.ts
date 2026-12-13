import { NextResponse } from "next/server";

// A thin pass-through to the J&M Property Advisor on Base44, so the browser only ever
// talks to this site. It holds no property data and imports no listing source.
// ADVISOR_URL is the published address of the Base44 app. Without it the advisor is off.

const actions = new Set(["ask", "lead"]);

export async function POST(request: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  if (!actions.has(action)) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const base = process.env.ADVISOR_URL;
  if (!base) return NextResponse.json({ error: "not-connected" }, { status: 503 });

  const body = await request.text();
  if (body.length > 8000) return NextResponse.json({ error: "Request too large" }, { status: 413 });

  try {
    const upstream = await fetch(`${base.replace(/\/$/, "")}/api/public-routes/${action}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      signal: AbortSignal.timeout(45000),
      cache: "no-store",
    });
    const data = (await upstream.json().catch(() => ({ error: "Unreadable reply" }))) as Record<string, unknown>;
    // Internal error detail stays on the server.
    delete data.detail;
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ error: "The advisor is unavailable right now." }, { status: 502 });
  }
}
