"use client";
import { create } from "zustand";
import { Chess } from "chess.js";
import type { GameState, Square, ChaosEventResult } from "@/types";
import { applyChaosEvent, CHAOS_EVENTS, getChaosChance, shouldTriggerChaos, pickRandomEvent } from "@/lib/chaos";
import { rowColToSquare } from "@/lib/utils";

const INIT_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

function initState(): GameState {
  return {
    fen: INIT_FEN, turn:"w", moveCount:1,
    capturedW:[], capturedB:[],
    isCheck:false, isCheckmate:false, isStalemate:false, isGameOver:false,
    lastEvent:null, chaosChance:0.22, chaosStreak:0, totalChaosEvents:0,
    fireCells:[], frozenCells:[], fogCells:[],
    lastFrom:null, lastTo:null, moveHistory:[], winner:null,
    gameId: typeof crypto!=="undefined" ? crypto.randomUUID() : Math.random().toString(36),
  };
}

interface Store extends GameState {
  selectedSquare: Square|null;
  validMoveSquares: string[];
  promotionPending: { square:string; color:"w"|"b" }|null;
  frozenTurnsLeft: number;
  fogTurnsLeft: number;
  fireTurnsLeft: number;
  selectSquare: (sq:Square) => void;
  makeMove: (from:string, to:string, promotion?:string) => void;
  resetGame: () => void;
  forceChaos: () => void;
  dismissPromotion: () => void;
}

export const useGameStore = create<Store>((set, get) => ({
  ...initState(),
  selectedSquare:null, validMoveSquares:[], promotionPending:null,
  frozenTurnsLeft:0, fogTurnsLeft:0, fireTurnsLeft:0,

  selectSquare(sq) {
    const s = get();
    if (s.isGameOver || s.promotionPending) return;
    const chess = new Chess(s.fen);
    const sqName = rowColToSquare(sq.row, sq.col) as any;
    const piece = chess.get(sqName);

    if (s.selectedSquare) {
      const fromSq = rowColToSquare(s.selectedSquare.row, s.selectedSquare.col);
      const toSq   = rowColToSquare(sq.row, sq.col);
      if (s.validMoveSquares.includes(toSq)) {
        const fp = chess.get(fromSq as any);
        const isPromo = fp?.type==="p" && ((fp.color==="w"&&sq.row===0)||(fp.color==="b"&&sq.row===7));
        if (isPromo) { set({ promotionPending:{ square:toSq, color:fp.color }, selectedSquare:s.selectedSquare }); return; }
        get().makeMove(fromSq, toSq);
        return;
      }
    }
    if (piece && piece.color===s.turn) {
      const idx = sq.row*8+sq.col;
      if (s.frozenCells.includes(idx)) { set({ selectedSquare:null, validMoveSquares:[] }); return; }
      const moves = chess.moves({ square:sqName, verbose:true });
      set({ selectedSquare:sq, validMoveSquares:moves.map(m=>m.to) });
    } else {
      set({ selectedSquare:null, validMoveSquares:[] });
    }
  },

  makeMove(from, to, promotion) {
    const s = get();
    const chess = new Chess(s.fen);
    let result: any;
    try { result = chess.move({ from:from as any, to:to as any, promotion:(promotion??"q") as any }); }
    catch { set({ selectedSquare:null, validMoveSquares:[], promotionPending:null }); return; }
    if (!result) { set({ selectedSquare:null, validMoveSquares:[], promotionPending:null }); return; }

    const capW = [...s.capturedW], capB = [...s.capturedB];
    if (result.captured) { if (s.turn==="w") capW.push(result.captured); else capB.push(result.captured); }

    let fire    = s.fireTurnsLeft   <=1 ? [] : s.fireCells;
    let frozen  = s.frozenTurnsLeft <=1 ? [] : s.frozenCells;
    let fog     = s.fogTurnsLeft    <=1 ? [] : s.fogCells;
    let fireT   = Math.max(0, s.fireTurnsLeft-1);
    let frozenT = Math.max(0, s.frozenTurnsLeft-1);
    let fogT    = Math.max(0, s.fogTurnsLeft-1);

    let fen = chess.fen();
    let lastEvent: ChaosEventResult|null = null;
    let streak = s.chaosStreak, events = s.totalChaosEvents;

    if (shouldTriggerChaos(streak)) {
      const evId = pickRandomEvent();
      const r    = applyChaosEvent(evId, fen, fire, frozen, fog);
      fen=r.fen; fire=r.fireCells; frozen=r.frozenCells; fog=r.fogCells;
      if (r.fireCells.length)   fireT   = 2;
      if (r.frozenCells.length) frozenT = 2;
      if (r.fogCells.length)    fogT    = 3;
      lastEvent={ event:CHAOS_EVENTS[evId], detail:r.detail, boardMutated:true };
      streak=0; events++;
    } else { streak++; lastEvent=null; }

    const fc = new Chess(fen);
    const newTurn = fc.turn();
    const isCheck    = fc.inCheck();
    const isCheckmate= fc.isCheckmate();
    const isStalemate= fc.isStalemate();
    const isDraw     = fc.isDraw();
    const isGameOver = isCheckmate||isStalemate||isDraw;

    const fArr = from.split(""), tArr = to.split("");
    set({
      fen, turn:newTurn, moveCount:s.moveCount+1,
      capturedW:capW, capturedB:capB,
      isCheck, isCheckmate, isStalemate, isGameOver,
      lastEvent, chaosChance:getChaosChance(streak),
      chaosStreak:streak, totalChaosEvents:events,
      fireCells:fire, frozenCells:frozen, fogCells:fog,
      fireTurnsLeft:fireT, frozenTurnsLeft:frozenT, fogTurnsLeft:fogT,
      lastFrom:{ row:8-parseInt(fArr[1]), col:fArr[0].charCodeAt(0)-97 },
      lastTo:  { row:8-parseInt(tArr[1]), col:tArr[0].charCodeAt(0)-97 },
      moveHistory:[...s.moveHistory, result.san],
      winner: isCheckmate?(newTurn==="w"?"b":"w"):isDraw?"draw":null,
      selectedSquare:null, validMoveSquares:[], promotionPending:null,
    });
  },

  resetGame() {
    set({ ...initState(), selectedSquare:null, validMoveSquares:[], promotionPending:null, frozenTurnsLeft:0, fogTurnsLeft:0, fireTurnsLeft:0 });
  },

  forceChaos() {
    const s = get();
    if (s.isGameOver) return;
    const evId = pickRandomEvent();
    const r    = applyChaosEvent(evId, s.fen, s.fireCells, s.frozenCells, s.fogCells);
    const fc   = new Chess(r.fen);
    set({
      fen:r.fen, turn:fc.turn(), isCheck:fc.inCheck(),
      fireCells:r.fireCells, frozenCells:r.frozenCells, fogCells:r.fogCells,
      fireTurnsLeft:  r.fireCells.length   ? 2 : s.fireTurnsLeft,
      frozenTurnsLeft:r.frozenCells.length ? 2 : s.frozenTurnsLeft,
      fogTurnsLeft:   r.fogCells.length    ? 3 : s.fogTurnsLeft,
      totalChaosEvents:s.totalChaosEvents+1,
      lastEvent:{ event:CHAOS_EVENTS[evId], detail:r.detail, boardMutated:true },
    });
  },

  dismissPromotion() { set({ promotionPending:null, selectedSquare:null, validMoveSquares:[] }); },
}));
