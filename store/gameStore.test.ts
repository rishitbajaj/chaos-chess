import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Chess } from "chess.js";
import { CHAOS_EVENTS } from "@/lib/chaos";
import { useGameStore } from "./gameStore";

beforeEach(() => {
  useGameStore.getState().resetGame();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("forced chaos state transitions", () => {
  it("recomputes terminal game state", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    useGameStore.setState({
      fen: "7k/6Q1/5K2/8/8/8/8/8 b - - 0 1",
      turn: "b",
      isCheck: false,
      isCheckmate: false,
      isGameOver: false,
      winner: null,
    });

    useGameStore.getState().forceChaos();

    const state = useGameStore.getState();
    expect(state.isCheckmate).toBe(true);
    expect(state.isGameOver).toBe(true);
    expect(state.winner).toBe("w");
  });

  it("does not refresh an unrelated active effect", () => {
    vi.spyOn(Math, "random").mockReturnValue(0); // Pawn Explosion
    useGameStore.setState({
      fireCells: [20],
      fireTurnsLeft: 1,
      chaosStreak: 4,
      chaosChance: 0.46,
    });

    useGameStore.getState().forceChaos();

    expect(useGameStore.getState().fireTurnsLeft).toBe(1);
    expect(useGameStore.getState().chaosStreak).toBe(0);
    expect(useGameStore.getState().chaosChance).toBe(0.22);
  });

  it("does not mutate the board while promotion is pending", () => {
    useGameStore.setState({
      promotionPending: { square: "a8", color: "w" },
      selectedSquare: { row: 1, col: 0 },
    });
    const before = useGameStore.getState();

    useGameStore.getState().forceChaos();

    const after = useGameStore.getState();
    expect(after.fen).toBe(before.fen);
    expect(after.totalChaosEvents).toBe(before.totalChaosEvents);
  });
});

describe("normal move state transitions", () => {
  it("does not fire a new chaos event after a game-ending move", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    useGameStore.setState({
      fen: "7k/5K2/6Q1/8/8/8/8/8 w - - 0 1",
      turn: "w",
      isCheck: false,
      isCheckmate: false,
      isGameOver: false,
      winner: null,
      totalChaosEvents: 0,
    });

    useGameStore.getState().makeMove("g6", "g7");

    const state = useGameStore.getState();
    expect(state.isCheckmate).toBe(true);
    expect(state.winner).toBe("w");
    expect(state.totalChaosEvents).toBe(0);
  });

  it("applies fire damage on the effect's final active turn", () => {
    vi.spyOn(Math, "random").mockReturnValue(1);
    useGameStore.setState({
      fireCells: [52], // e2
      fireTurnsLeft: 1,
    });

    useGameStore.getState().makeMove("a2", "a3");

    const state = useGameStore.getState();
    expect(new Chess(state.fen).get("e2")).toBeUndefined();
    expect(state.fireCells).toEqual([]);
    expect(state.fireTurnsLeft).toBe(0);
  });

  it("keeps the latest chaos event visible across quiet moves", () => {
    vi.spyOn(Math, "random").mockReturnValue(1);
    const lastEvent = {
      event: CHAOS_EVENTS.teleport,
      detail: "A knight moved.",
      boardMutated: true,
    };
    useGameStore.setState({ lastEvent });

    useGameStore.getState().makeMove("e2", "e4");

    expect(useGameStore.getState().lastEvent).toBe(lastEvent);
  });
});

describe("selection", () => {
  it("deselects a piece when it is clicked twice", () => {
    useGameStore.getState().selectSquare({ row: 6, col: 4 });
    expect(useGameStore.getState().selectedSquare).toEqual({ row: 6, col: 4 });

    useGameStore.getState().selectSquare({ row: 6, col: 4 });
    expect(useGameStore.getState().selectedSquare).toBeNull();
    expect(useGameStore.getState().validMoveSquares).toEqual([]);
  });
});
