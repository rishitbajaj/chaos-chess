import { afterEach, describe, expect, it, vi } from "vitest";
import { Chess } from "chess.js";
import { applyChaosEvent, applyFireDamage } from "./chaos";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("chaos mutation safety", () => {
  it("never teleports a pawn onto an edge rank", () => {
    const fen = "4k3/8/8/8/4P3/8/8/4K3 w - - 0 1";

    for (let i = 0; i < 100; i++) {
      const result = applyChaosEvent("teleport", fen, [], [], []);
      expect(() => new Chess(result.fen)).not.toThrow();
      expect(result.fen.split(" ")[0].split("/")[0]).not.toContain("P");
      expect(result.fen.split(" ")[0].split("/")[7]).not.toContain("P");
    }
  });

  it("normalizes castling and en-passant metadata after moving the board", () => {
    const fen = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1";
    const result = applyChaosEvent("mirror", fen, [], [], []);

    expect(result.fen.split(" ").slice(1)).toEqual(["b", "-", "-", "0", "1"]);
    expect(() => new Chess(result.fen)).not.toThrow();
  });

  it("moves a frozen marker with a teleported piece", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const sourceIndex = 41; // b3
    const fen = "4k3/8/8/8/8/1N6/8/4K3 w - - 0 1";
    const result = applyChaosEvent("teleport", fen, [], [sourceIndex], []);

    expect(result.frozenCells).not.toContain(sourceIndex);
    expect(result.frozenCells).toHaveLength(1);
    expect(new Chess(result.fen).get("a8")?.type).toBe("n");
  });
});

describe("persistent fire", () => {
  it("removes non-king pieces standing on active fire cells", () => {
    const fen = "4k3/8/8/8/4P3/8/8/4K3 w - - 0 1";
    const result = applyFireDamage(fen, [36, 60]);

    expect(result.removedPieces).toEqual(["P"]);
    expect(new Chess(result.fen).get("e4")).toBeUndefined();
    expect(new Chess(result.fen).get("e1")?.type).toBe("k");
  });
});
