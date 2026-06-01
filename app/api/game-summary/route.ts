import { NextRequest, NextResponse } from "next/server";

export const runtime = "edge";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { moves, chaosEvents, winner } = body;

  return NextResponse.json({
    summary: {
      totalMoves: moves?.length ?? 0,
      chaosEvents: chaosEvents ?? 0,
      winner: winner ?? "unknown",
      rating: chaosEvents > 5 ? "Legendary Chaos" : chaosEvents > 2 ? "Moderate Mayhem" : "Mostly Sane",
    }
  });
}
