import { Chess } from "chess.js";
import type { ChaosEvent, ChaosEventId } from "@/types";
import { indexToSquare } from "./utils";

export const CHAOS_EVENTS: Record<ChaosEventId, ChaosEvent> = {
  explode: {
    id: "explode",
    name: "Pawn Explosion",
    icon: "💥",
    description: "Random pawns detonate, destroying adjacent pieces.",
    flavor: "The board trembles. Pawns have had enough.",
    cls: "danger",
    rarity: "common",
  },
  teleport: {
    id: "teleport",
    name: "Chaos Teleport",
    icon: "🌀",
    description: "A random piece jumps to an empty square.",
    flavor: "Physics? Never heard of her.",
    cls: "chaos",
    rarity: "common",
  },
  freeze: {
    id: "freeze",
    name: "Deep Freeze",
    icon: "❄️",
    description: "Several pieces are frozen solid for 2 turns.",
    flavor: "Winter came early this year.",
    cls: "ice",
    rarity: "common",
  },
  fire: {
    id: "fire",
    name: "Hellfire",
    icon: "🔥",
    description: "Burning squares incinerate pieces standing on them.",
    flavor: "This is fine.",
    cls: "fire",
    rarity: "common",
  },
  swap: {
    id: "swap",
    name: "Allegiance Swap",
    icon: "🔄",
    description: "Some pieces randomly switch sides.",
    flavor: "Loyalty is overrated.",
    cls: "chaos",
    rarity: "rare",
  },
  clone: {
    id: "clone",
    name: "Piece Cloned",
    icon: "✨",
    description: "A random piece duplicates itself.",
    flavor: "Two is better than one. Usually.",
    cls: "gold",
    rarity: "rare",
  },
  vanish: {
    id: "vanish",
    name: "Vanishing Act",
    icon: "👻",
    description: "A random piece ceases to exist.",
    flavor: "Here one moment, gone the next.",
    cls: "danger",
    rarity: "common",
  },
  chaos_promote: {
    id: "chaos_promote",
    name: "Chaos Promotion",
    icon: "👑",
    description: "The chaos gods promote a random pawn.",
    flavor: "Promotion by divine right.",
    cls: "gold",
    rarity: "rare",
  },
  mirror: {
    id: "mirror",
    name: "Mirror World",
    icon: "🪞",
    description: "The entire board flips horizontally.",
    flavor: "Everything you knew is backwards.",
    cls: "chaos",
    rarity: "rare",
  },
  shuffle: {
    id: "shuffle",
    name: "Back Rank Shuffle",
    icon: "🃏",
    description: "One side's back rank is randomly rearranged.",
    flavor: "Who put the rook there?",
    cls: "fire",
    rarity: "rare",
  },
  extra_queen: {
    id: "extra_queen",
    name: "Surprise Queen",
    icon: "♛",
    description: "A new queen materializes from thin air.",
    flavor: "More queens, more problems.",
    cls: "gold",
    rarity: "legendary",
  },
  pawn_army: {
    id: "pawn_army",
    name: "Pawn Army",
    icon: "♟",
    description: "A wave of new pawns floods the middle of the board.",
    flavor: "Quantity over quality.",
    cls: "chaos",
    rarity: "common",
  },
  fog_of_war: {
    id: "fog_of_war",
    name: "Fog of War",
    icon: "🌫️",
    description: "Random squares become obscured for 3 turns.",
    flavor: "You can't capture what you can't see.",
    cls: "ice",
    rarity: "rare",
  },
  time_warp: {
    id: "time_warp",
    name: "Time Warp",
    icon: "⏳",
    description: "A random piece teleports back to its starting square.",
    flavor: "The past is catching up.",
    cls: "chaos",
    rarity: "rare",
  },
};

export interface ChaosMutationResult {
  fen: string;
  detail: string;
  fireCells: number[];
  frozenCells: number[];
  fogCells: number[];
  removedPieces: string[];
  boardMutated: boolean;
}

function fenToBoard(fen: string): (string | null)[][] {
  const rows = fen.split(" ")[0].split("/");
  return rows.map((row) => {
    const cells: (string | null)[] = [];
    for (const ch of row) {
      if (/\d/.test(ch)) {
        for (let i = 0; i < parseInt(ch); i++) cells.push(null);
      } else {
        cells.push(ch);
      }
    }
    return cells;
  });
}

function boardToFen(board: (string | null)[][], rest: string): string {
  const rows = board.map((row) => {
    let s = "";
    let empty = 0;
    for (const cell of row) {
      if (cell === null) {
        empty++;
      } else {
        if (empty > 0) { s += empty; empty = 0; }
        s += cell;
      }
    }
    if (empty > 0) s += empty;
    return s;
  });
  return rows.join("/") + " " + rest;
}

function getFenRest(fen: string): string {
  return fen.split(" ").slice(1).join(" ");
}

function normalizedFen(
  board: (string | null)[][],
  rest: string,
  boardMutated: boolean
): string {
  if (!boardMutated) return boardToFen(board, rest);

  const [turn = "w", priorCastling = "-", , , fullmove = "1"] = rest.split(" ");
  let castling = "";
  if (board[7][4] === "K") {
    if (priorCastling.includes("K") && board[7][7] === "R") castling += "K";
    if (priorCastling.includes("Q") && board[7][0] === "R") castling += "Q";
  }
  if (board[0][4] === "k") {
    if (priorCastling.includes("k") && board[0][7] === "r") castling += "k";
    if (priorCastling.includes("q") && board[0][0] === "r") castling += "q";
  }

  // A board mutation invalidates any en-passant opportunity from the prior move.
  return boardToFen(board, `${turn} ${castling || "-"} - 0 ${fullmove}`);
}

function rand(n: number): number {
  return Math.floor(Math.random() * n);
}

export function applyChaosEvent(
  eventId: ChaosEventId,
  fen: string,
  existingFireCells: number[],
  existingFrozenCells: number[],
  existingFogCells: number[]
): ChaosMutationResult {
  const board = fenToBoard(fen);
  const rest = getFenRest(fen);
  const originalPlacement = fen.split(" ")[0];
  const originalFireCells = [...existingFireCells];
  const originalFrozenCells = [...existingFrozenCells];
  const originalFogCells = [...existingFogCells];
  let detail = "";
  let fireCells = [...existingFireCells];
  let frozenCells = [...existingFrozenCells];
  let fogCells = [...existingFogCells];
  const removedPieces: string[] = [];

  const isKing = (p: string | null) => p === "k" || p === "K";
  const removeAt = (r: number, c: number): boolean => {
    const piece = board[r][c];
    if (!piece || isKing(piece)) return false;
    removedPieces.push(piece);
    board[r][c] = null;
    frozenCells = frozenCells.filter((idx) => idx !== r * 8 + c);
    return true;
  };
  const nonKingPieces: [number, number][] = [];
  const emptySquares: [number, number][] = [];

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] && !isKing(board[r][c])) nonKingPieces.push([r, c]);
      if (!board[r][c]) emptySquares.push([r, c]);
    }
  }

  switch (eventId) {
    case "explode": {
      let destroyed = 0;
      const toExplode: [number, number][] = [];
      for (const [r, c] of nonKingPieces) {
        if (board[r][c]?.toLowerCase() === "p" && Math.random() < 0.35)
          toExplode.push([r, c]);
      }
      for (const [r, c] of toExplode) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && !isKing(board[nr][nc])) {
              if (removeAt(nr, nc)) destroyed++;
            }
          }
        }
      }
      detail = toExplode.length > 0 ? `${destroyed} pieces destroyed in ${toExplode.length} explosion(s)!` : "Fuses fizzled — no explosions.";
      break;
    }
    case "teleport": {
      if (nonKingPieces.length && emptySquares.length) {
        const [r, c] = nonKingPieces[rand(nonKingPieces.length)];
        const piece = board[r][c];
        const eligibleTargets = emptySquares.filter(
          ([er]) => piece?.toLowerCase() !== "p" || (er !== 0 && er !== 7)
        );
        if (!eligibleTargets.length) {
          detail = "No legal room to teleport.";
          break;
        }
        const [nr, nc] = eligibleTargets[rand(eligibleTargets.length)];
        const files = "abcdefgh";
        const from = `${files[c]}${8 - r}`;
        const to = `${files[nc]}${8 - nr}`;
        board[nr][nc] = piece;
        board[r][c] = null;
        const frozenIndex = frozenCells.indexOf(r * 8 + c);
        if (frozenIndex >= 0) frozenCells[frozenIndex] = nr * 8 + nc;
        detail = `${board[nr][nc]?.toUpperCase()} teleported ${from} → ${to}`;
      } else detail = "No room to teleport.";
      break;
    }
    case "freeze": {
      frozenCells = [];
      let n = 0;
      for (const [r, c] of nonKingPieces) {
        if (Math.random() < 0.25) { frozenCells.push(r * 8 + c); n++; }
      }
      detail = `${n} pieces frozen for 2 turns!`;
      break;
    }
    case "fire": {
      fireCells = [];
      let burned = 0;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (Math.random() < 0.13) {
            fireCells.push(r * 8 + c);
            if (board[r][c] && !isKing(board[r][c]) && Math.random() < 0.5) {
              if (removeAt(r, c)) burned++;
            }
          }
        }
      }
      detail = `${burned} pieces incinerated! Fire clears next turn.`;
      break;
    }
    case "swap": {
      let n = 0;
      for (const [r, c] of nonKingPieces) {
        if (Math.random() < 0.12) {
          const p = board[r][c]!;
          board[r][c] = p === p.toUpperCase() ? p.toLowerCase() : p.toUpperCase();
          n++;
        }
      }
      detail = `${n} pieces switched allegiance!`;
      break;
    }
    case "clone": {
      const eligible = nonKingPieces.filter(([r, c]) => board[r][c]?.toLowerCase() !== "p");
      if (eligible.length && emptySquares.length) {
        const [r, c] = eligible[rand(eligible.length)];
        const midEmpty = emptySquares.filter(([er]) => er >= 2 && er <= 5);
        const target = midEmpty.length ? midEmpty[rand(midEmpty.length)] : emptySquares[rand(emptySquares.length)];
        board[target[0]][target[1]] = board[r][c];
        detail = `${board[r][c]?.toUpperCase()} cloned to ${indexToSquare(target[0] * 8 + target[1])}!`;
      } else detail = "Nothing to clone.";
      break;
    }
    case "vanish": {
      if (nonKingPieces.length) {
        const [r, c] = nonKingPieces[rand(nonKingPieces.length)];
        const files = "abcdefgh";
        detail = `${board[r][c]?.toUpperCase()} on ${files[c]}${8 - r} vanished!`;
        removeAt(r, c);
      } else detail = "Nothing to vanish.";
      break;
    }
    case "chaos_promote": {
      const pawns: [number, number][] = [];
      for (let r = 1; r < 7; r++) for (let c = 0; c < 8; c++)
        if (board[r][c]?.toLowerCase() === "p") pawns.push([r, c]);
      if (pawns.length) {
        const [r, c] = pawns[rand(pawns.length)];
        const isWhite = board[r][c] === "P";
        const pieces = isWhite ? ["Q", "R", "B", "N"] : ["q", "r", "b", "n"];
        board[r][c] = pieces[rand(4)];
        const files = "abcdefgh";
        detail = `Pawn on ${files[c]}${8 - r} → ${board[r][c]?.toUpperCase()}!`;
      } else detail = "No pawns eligible.";
      break;
    }
    case "mirror": {
      for (let r = 0; r < 8; r++) board[r].reverse();
      detail = "The board was horizontally mirrored!";
      fireCells = fireCells.map(k => Math.floor(k / 8) * 8 + (7 - k % 8));
      frozenCells = frozenCells.map(k => Math.floor(k / 8) * 8 + (7 - k % 8));
      fogCells = fogCells.map(k => Math.floor(k / 8) * 8 + (7 - k % 8));
      break;
    }
    case "shuffle": {
      const row = Math.random() < 0.5 ? 0 : 7;
      const back = board[row].map((piece, oldCol) => ({ piece, oldCol }));
      for (let i = back.length - 1; i > 0; i--) {
        const j = rand(i + 1);
        [back[i], back[j]] = [back[j], back[i]];
      }
      board[row] = back.map(({ piece }) => piece);
      frozenCells = frozenCells.map((idx) => {
        if (Math.floor(idx / 8) !== row) return idx;
        const newCol = back.findIndex(({ oldCol }) => oldCol === idx % 8);
        return row * 8 + newCol;
      });
      detail = `${row === 0 ? "Black" : "White"} back rank shuffled!`;
      break;
    }
    case "extra_queen": {
      const midEmpty = emptySquares.filter(([r]) => r >= 2 && r <= 5);
      const target = midEmpty.length ? midEmpty[rand(midEmpty.length)] : emptySquares[rand(emptySquares.length)];
      if (target) {
        const q = Math.random() < 0.5 ? "Q" : "q";
        board[target[0]][target[1]] = q;
        detail = `A ${q === "Q" ? "White" : "Black"} queen appeared on ${indexToSquare(target[0] * 8 + target[1])}!`;
      } else detail = "No room for extra queens.";
      break;
    }
    case "pawn_army": {
      let n = 0;
      for (let c = 0; c < 8; c++) {
        if (!board[3][c] && Math.random() < 0.35) {
          board[3][c] = Math.random() < 0.5 ? "P" : "p"; n++;
        }
      }
      detail = `${n} pawns invaded the 5th rank!`;
      break;
    }
    case "fog_of_war": {
      fogCells = [];
      let n = 0;
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        if (Math.random() < 0.15) { fogCells.push(r * 8 + c); n++; }
      }
      detail = `${n} squares shrouded in fog for 3 turns!`;
      break;
    }
    case "time_warp": {
      if (nonKingPieces.length) {
        const [r, c] = nonKingPieces[rand(nonKingPieces.length)];
        const files = "abcdefgh";
        const sq = `${files[c]}${8 - r}`;
        const piece = board[r][c];
        // put piece on random empty square in their half
        const half = piece === piece?.toUpperCase() ? [4, 5, 6, 7] : [0, 1, 2, 3];
        const opts = emptySquares.filter(
          ([er]) => half.includes(er) && (piece?.toLowerCase() !== "p" || (er !== 0 && er !== 7))
        );
        if (opts.length) {
          const [nr, nc] = opts[rand(opts.length)];
          board[r][c] = null;
          board[nr][nc] = piece;
          const frozenIndex = frozenCells.indexOf(r * 8 + c);
          if (frozenIndex >= 0) frozenCells[frozenIndex] = nr * 8 + nc;
          detail = `${piece?.toUpperCase()} warped from ${sq} back to ${files[nc]}${8 - nr}!`;
        } else detail = "Time warp found no destination.";
      } else detail = "Nothing to warp.";
      break;
    }
  }

  const boardMutated = boardToFen(board, rest).split(" ")[0] !== originalPlacement;
  const newFen = normalizedFen(board, rest, boardMutated);
  const flat = board.flat();
  if (!flat.includes("K") || !flat.includes("k")) {
    return {
      fen,
      detail: "Chaos contained itself — kings protected.",
      fireCells: originalFireCells,
      frozenCells: originalFrozenCells,
      fogCells: originalFogCells,
      removedPieces: [],
      boardMutated: false,
    };
  }

  try {
    new Chess(newFen);
  } catch {
    return {
      fen,
      detail: "Chaos contained itself — the resulting position was invalid.",
      fireCells: originalFireCells,
      frozenCells: originalFrozenCells,
      fogCells: originalFogCells,
      removedPieces: [],
      boardMutated: false,
    };
  }

  return { fen: newFen, detail, fireCells, frozenCells, fogCells, removedPieces, boardMutated };
}

export function applyFireDamage(fen: string, fireCells: number[]): { fen: string; removedPieces: string[] } {
  const board = fenToBoard(fen);
  const rest = getFenRest(fen);
  const removedPieces: string[] = [];

  for (const idx of fireCells) {
    const row = Math.floor(idx / 8);
    const col = idx % 8;
    const piece = board[row]?.[col];
    if (piece && piece !== "K" && piece !== "k") {
      removedPieces.push(piece);
      board[row][col] = null;
    }
  }

  if (!removedPieces.length) return { fen, removedPieces };
  return { fen: normalizedFen(board, rest, true), removedPieces };
}

export function getChaosChance(streak: number): number {
  return Math.min(0.9, 0.22 + streak * 0.06);
}

export function shouldTriggerChaos(streak: number): boolean {
  return Math.random() < getChaosChance(streak);
}

export function pickRandomEvent(): ChaosEventId {
  const weights: Record<string, number> = {
    common: 3, rare: 2, legendary: 1,
  };
  const pool: ChaosEventId[] = [];
  for (const [id, ev] of Object.entries(CHAOS_EVENTS)) {
    const w = weights[ev.rarity];
    for (let i = 0; i < w; i++) pool.push(id as ChaosEventId);
  }
  return pool[Math.floor(Math.random() * pool.length)];
}
