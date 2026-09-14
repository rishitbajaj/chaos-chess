export type PieceColor = "w" | "b";
export type PieceType = "p" | "n" | "b" | "r" | "q" | "k";
export type DrawReason = "stalemate" | "insufficient-material" | "threefold-repetition" | "fifty-move" | "draw";

export interface Square {
  row: number;
  col: number;
}

export type ChaosEventId =
  | "explode"
  | "teleport"
  | "freeze"
  | "fire"
  | "swap"
  | "clone"
  | "vanish"
  | "chaos_promote"
  | "mirror"
  | "shuffle"
  | "extra_queen"
  | "pawn_army"
  | "fog_of_war"
  | "time_warp";

export interface ChaosEvent {
  id: ChaosEventId;
  name: string;
  icon: string;
  description: string;
  flavor: string;
  cls: "fire" | "ice" | "chaos" | "danger" | "gold";
  rarity: "common" | "rare" | "legendary";
}

export interface ChaosEventResult {
  event: ChaosEvent;
  detail: string;
  boardMutated: boolean;
}

export interface GameState {
  fen: string;
  turn: PieceColor;
  moveCount: number;
  capturedW: string[];
  capturedB: string[];
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  drawReason: DrawReason | null;
  isGameOver: boolean;
  lastEvent: ChaosEventResult | null;
  chaosChance: number;
  chaosStreak: number;
  totalChaosEvents: number;
  fireCells: number[];
  frozenCells: number[];
  fogCells: number[];
  lastFrom: Square | null;
  lastTo: Square | null;
  moveHistory: string[];
  winner: PieceColor | "draw" | null;
  gameId: string;
}

export interface MovePayload {
  from: string;
  to: string;
  promotion?: string;
}

export interface AIEventResponse {
  commentary: string;
  intensity: "mild" | "moderate" | "devastating";
}
