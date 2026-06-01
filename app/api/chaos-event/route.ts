import { NextRequest, NextResponse } from "next/server";
import { CHAOS_EVENTS, pickRandomEvent, applyChaosEvent } from "@/lib/chaos";

export const runtime = "edge";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { fen, fireCells = [], frozenCells = [], fogCells = [] } = body;

  if (!fen) return NextResponse.json({ error: "FEN required" }, { status: 400 });

  const eventId = pickRandomEvent();
  const result = applyChaosEvent(eventId, fen, fireCells, frozenCells, fogCells);
  const event = CHAOS_EVENTS[eventId];

  return NextResponse.json({
    event,
    result,
    timestamp: Date.now(),
  });
}
