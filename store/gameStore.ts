"use client";
import { create } from "zustand";
import { Chess, type Square as ChessSquare } from "chess.js";
import type { GameState, Square, ChaosEventResult, DrawReason } from "@/types";
import { applyChaosEvent, applyFireDamage, CHAOS_EVENTS, getChaosChance, shouldTriggerChaos, pickRandomEvent } from "@/lib/chaos";
import { rowColToSquare } from "@/lib/utils";

const INIT_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

function initState(): GameState {
  return {
    fen: INIT_FEN, turn:"w", moveCount:1,
    capturedW:[], capturedB:[],
    isCheck:false, isCheckmate:false, isStalemate:false, drawReason:null, isGameOver:false,
    lastEvent:null, chaosChance:0.22, chaosStreak:0, totalChaosEvents:0,
    fireCells:[], frozenCells:[], fogCells:[],
    lastFrom:null, lastTo:null, moveHistory:[], winner:null,
    gameId: typeof crypto!=="undefined" ? crypto.randomUUID() : Math.random().toString(36),
  };
}

function evaluatePosition(chess: Chess) {
  const isCheck = chess.inCheck();
  const isCheckmate = chess.isCheckmate();
  const isStalemate = chess.isStalemate();
  let drawReason: DrawReason | null = null;
  if (isStalemate) drawReason = "stalemate";
  else if (chess.isInsufficientMaterial()) drawReason = "insufficient-material";
  else if (chess.isThreefoldRepetition()) drawReason = "threefold-repetition";
  else if (chess.isDrawByFiftyMoves()) drawReason = "fifty-move";
  else if (chess.isDraw()) drawReason = "draw";
  return {
    isCheck,
    isCheckmate,
    isStalemate,
    drawReason,
    isGameOver: isCheckmate || drawReason !== null,
    winner: isCheckmate ? (chess.turn() === "w" ? "b" : "w") : drawReason ? "draw" : null,
  } satisfies Pick<GameState, "isCheck" | "isCheckmate" | "isStalemate" | "drawReason" | "isGameOver" | "winner">;
}

function addRemovedPieces(capturedW: string[], capturedB: string[], pieces: string[]) {
  for (const piece of pieces) {
    if (piece === piece.toUpperCase()) capturedB.push(piece.toLowerCase());
    else capturedW.push(piece.toLowerCase());
  }
}

interface Store extends GameState {
  selectedSquare: Square|null;
  validMoveSquares: string[];
  promotionPending: { square:string; color:"w"|"b" }|null;
  frozenTurnsLeft: number;
  fogTurnsLeft: number;
  fireTurnsLeft: number;
  statusHint: string|null;
  selectSquare: (sq:Square) => void;
  makeMove: (from:string, to:string, promotion?:string) => void;
  resetGame: () => void;
  forceChaos: () => void;
  dismissPromotion: () => void;
}

export const useGameStore = create<Store>((set, get) => ({
  ...initState(),
  selectedSquare:null, validMoveSquares:[], promotionPending:null,
  frozenTurnsLeft:0, fogTurnsLeft:0, fireTurnsLeft:0, statusHint:null,

  selectSquare(sq) {
    const s = get();
    if (s.isGameOver || s.promotionPending) return;
    const chess = new Chess(s.fen);
    const sqName = rowColToSquare(sq.row, sq.col) as ChessSquare;
    const piece = chess.get(sqName);

    if (s.selectedSquare) {
      if (s.selectedSquare.row === sq.row && s.selectedSquare.col === sq.col) {
        set({ selectedSquare:null, validMoveSquares:[], statusHint:null });
        return;
      }
      const fromSq = rowColToSquare(s.selectedSquare.row, s.selectedSquare.col);
      const toSq   = rowColToSquare(sq.row, sq.col);
      if (s.validMoveSquares.includes(toSq)) {
        const fp = chess.get(fromSq as ChessSquare);
        const isPromo = fp?.type==="p" && ((fp.color==="w"&&sq.row===0)||(fp.color==="b"&&sq.row===7));
        if (isPromo) { set({ promotionPending:{ square:toSq, color:fp.color }, selectedSquare:s.selectedSquare }); return; }
        get().makeMove(fromSq, toSq);
        return;
      }
    }
    if (piece && piece.color===s.turn) {
      const idx = sq.row*8+sq.col;
      if (s.frozenCells.includes(idx)) {
        set({
          selectedSquare:null,
          validMoveSquares:[],
          statusHint:"❄ That piece is frozen — wait for the ice to thaw.",
        });
        return;
      }
      const moves = chess.moves({ square:sqName, verbose:true });
      set({
        selectedSquare:sq,
        validMoveSquares:moves.map((move) => move.to),
        statusHint:null,
      });
    } else {
      set({ selectedSquare:null, validMoveSquares:[], statusHint:null });
    }
  },

  makeMove(from, to, promotion) {
    const s = get();
    const chess = new Chess(s.fen);
    let result;
    try { result = chess.move({ from, to, promotion:promotion??"q" }); }
    catch { set({ selectedSquare:null, validMoveSquares:[], promotionPending:null, statusHint:null }); return; }
    if (!result) { set({ selectedSquare:null, validMoveSquares:[], promotionPending:null, statusHint:null }); return; }

    const capW = [...s.capturedW], capB = [...s.capturedB];
    if (result.captured) { if (s.turn==="w") capW.push(result.captured); else capB.push(result.captured); }

    let fire    = s.fireTurnsLeft   > 0 ? s.fireCells : [];
    let frozen  = s.frozenTurnsLeft > 0 ? s.frozenCells : [];
    let fog     = s.fogTurnsLeft    > 0 ? s.fogCells : [];
    let fireT   = Math.max(0, s.fireTurnsLeft-1);
    let frozenT = Math.max(0, s.frozenTurnsLeft-1);
    let fogT    = Math.max(0, s.fogTurnsLeft-1);

    let fen = chess.fen();
    const fireDamage = applyFireDamage(fen, fire);
    fen = fireDamage.fen;
    addRemovedPieces(capW, capB, fireDamage.removedPieces);
    const toIndex = (8 - Number(to[1])) * 8 + to.charCodeAt(0) - 97;
    frozen = frozen.filter((idx) => idx !== toIndex);
    if (fireT === 0) fire = [];
    if (frozenT === 0) frozen = [];
    if (fogT === 0) fog = [];
    let lastEvent: ChaosEventResult|null = s.lastEvent;
    let streak = s.chaosStreak, events = s.totalChaosEvents;

    const gameEndedBeforeChaos = evaluatePosition(new Chess(fen)).isGameOver;
    if (!gameEndedBeforeChaos && shouldTriggerChaos(streak)) {
      const evId = pickRandomEvent();
      const r    = applyChaosEvent(evId, fen, fire, frozen, fog);
      fen=r.fen; fire=r.fireCells; frozen=r.frozenCells; fog=r.fogCells;
      if (evId === "fire") fireT = 2;
      if (evId === "freeze") frozenT = 2;
      if (evId === "fog_of_war") fogT = 3;
      addRemovedPieces(capW, capB, r.removedPieces);
      lastEvent={ event:CHAOS_EVENTS[evId], detail:r.detail, boardMutated:r.boardMutated };
      streak=0; events++;
    } else if (!gameEndedBeforeChaos) {
      streak++;
    }

    const fc = new Chess(fen);
    const newTurn = fc.turn();
    const evaluation = evaluatePosition(fc);

    const fArr = from.split(""), tArr = to.split("");
    set({
      fen, turn:newTurn, moveCount:s.moveCount+1,
      capturedW:capW, capturedB:capB,
      ...evaluation,
      lastEvent, chaosChance:getChaosChance(streak),
      chaosStreak:streak, totalChaosEvents:events,
      fireCells:fire, frozenCells:frozen, fogCells:fog,
      fireTurnsLeft:fireT, frozenTurnsLeft:frozenT, fogTurnsLeft:fogT,
      lastFrom:{ row:8-parseInt(fArr[1]), col:fArr[0].charCodeAt(0)-97 },
      lastTo:  { row:8-parseInt(tArr[1]), col:tArr[0].charCodeAt(0)-97 },
      moveHistory:[...s.moveHistory, result.san],
      selectedSquare:null, validMoveSquares:[], promotionPending:null, statusHint:null,
    });
  },

  resetGame() {
    set({ ...initState(), selectedSquare:null, validMoveSquares:[], promotionPending:null, frozenTurnsLeft:0, fogTurnsLeft:0, fireTurnsLeft:0, statusHint:null });
  },

  forceChaos() {
    const s = get();
    if (s.isGameOver || s.promotionPending) return;
    const evId = pickRandomEvent();
    const r    = applyChaosEvent(evId, s.fen, s.fireCells, s.frozenCells, s.fogCells);
    const fc   = new Chess(r.fen);
    const capW = [...s.capturedW], capB = [...s.capturedB];
    addRemovedPieces(capW, capB, r.removedPieces);
    set({
      fen:r.fen, turn:fc.turn(), ...evaluatePosition(fc),
      capturedW:capW, capturedB:capB,
      fireCells:r.fireCells, frozenCells:r.frozenCells, fogCells:r.fogCells,
      fireTurnsLeft:  evId === "fire"       ? 2 : s.fireTurnsLeft,
      frozenTurnsLeft:evId === "freeze"     ? 2 : s.frozenTurnsLeft,
      fogTurnsLeft:   evId === "fog_of_war" ? 3 : s.fogTurnsLeft,
      totalChaosEvents:s.totalChaosEvents+1,
      chaosStreak:0, chaosChance:getChaosChance(0),
      lastEvent:{ event:CHAOS_EVENTS[evId], detail:r.detail, boardMutated:r.boardMutated },
      selectedSquare:null, validMoveSquares:[], statusHint:null,
    });
  },

  dismissPromotion() { set({ promotionPending:null, selectedSquare:null, validMoveSquares:[], statusHint:null }); },
}));
