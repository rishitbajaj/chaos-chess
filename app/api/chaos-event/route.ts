import { NextRequest, NextResponse } from "next/server";
import { Chess } from "chess.js";
import { CHAOS_EVENTS, pickRandomEvent, applyChaosEvent } from "@/lib/chaos";

export async function POST(req: NextRequest) {
  try {
    const body: unknown = await req.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "JSON object required" }, { status: 400 });
    }

    const {
      fen,
      fireCells = [],
      frozenCells = [],
      fogCells = [],
    } = body as Record<string, unknown>;
    if (typeof fen !== "string") {
      return NextResponse.json({ error: "Valid FEN required" }, { status: 400 });
    }

    try {
      new Chess(fen);
    } catch {
      return NextResponse.json({ error: "Valid FEN required" }, { status: 400 });
    }

    const isCellList = (value: unknown): value is number[] =>
      Array.isArray(value) &&
      value.length <= 64 &&
      value.every((cell) => Number.isInteger(cell) && cell >= 0 && cell < 64);
    if (!isCellList(fireCells) || !isCellList(frozenCells) || !isCellList(fogCells)) {
      return NextResponse.json({ error: "Effect cells must be board indexes from 0 to 63" }, { status: 400 });
    }

    const eventId = pickRandomEvent();
    const result = applyChaosEvent(eventId, fen, fireCells, frozenCells, fogCells);
    return NextResponse.json({
      event: CHAOS_EVENTS[eventId],
      result,
      timestamp: Date.now(),
    });
  } catch {
    return NextResponse.json({ error: "Malformed JSON body" }, { status: 400 });
  }
}
