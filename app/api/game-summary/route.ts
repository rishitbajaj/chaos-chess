import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body: unknown = await req.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "JSON object required" }, { status: 400 });
    }

    const { moves = [], chaosEvents = 0, winner = "unknown" } = body as Record<string, unknown>;
    if (
      !Array.isArray(moves) ||
      !moves.every((move) => typeof move === "string") ||
      typeof chaosEvents !== "number" ||
      !Number.isInteger(chaosEvents) ||
      chaosEvents < 0 ||
      typeof winner !== "string"
    ) {
      return NextResponse.json({ error: "Invalid game summary" }, { status: 400 });
    }

    return NextResponse.json({
      summary: {
        totalMoves: moves.length,
        chaosEvents,
        winner,
        rating: chaosEvents > 5 ? "Legendary Chaos" : chaosEvents > 2 ? "Moderate Mayhem" : "Mostly Sane",
      }
    });
  } catch {
    return NextResponse.json({ error: "Malformed JSON body" }, { status: 400 });
  }
}
