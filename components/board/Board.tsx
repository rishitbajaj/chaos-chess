"use client";
import { useRef, useState, useCallback } from "react";
import { Chess } from "chess.js";
import { useGameStore } from "@/store/gameStore";
import { getPieceSvg } from "@/lib/pieces";
import { rowColToSquare } from "@/lib/utils";

const FILES = ["a","b","c","d","e","f","g","h"];
const RANKS = ["8","7","6","5","4","3","2","1"];
const SQ = "clamp(46px, 7.5vw, 68px)";

/* ─── drag state ─────────────────────────────────────────────── */
interface DragState {
  fromRow: number; fromCol: number;
  pieceKey: string;
  x: number; y: number;
  active: boolean;
}

export default function Board() {
  const {
    fen, turn, selectedSquare, validMoveSquares,
    selectSquare, makeMove, fireCells, frozenCells, fogCells,
    lastFrom, lastTo, isCheck,
  } = useGameStore();

  const chess = new Chess(fen);
  const boardRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [hoverCell, setHoverCell] = useState<{row:number;col:number}|null>(null);

  /* find king in check */
  let checkRow = -1, checkCol = -1;
  if (isCheck) {
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const p = chess.get(rowColToSquare(r,c) as any);
      if (p?.type === "k" && p.color === turn) { checkRow = r; checkCol = c; }
    }
  }

  /* ─── pointer events for drag ─── */
  const onPointerDown = useCallback((e: React.PointerEvent, row: number, col: number) => {
    const sq = rowColToSquare(row, col);
    const piece = chess.get(sq as any);
    if (!piece || piece.color !== turn) return;
    const idx = row * 8 + col;
    if (frozenCells.includes(idx)) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    e.preventDefault();

    const pieceKey = piece.color + piece.type.toUpperCase();
    // also select it so valid moves show
    selectSquare({ row, col });
    setDrag({ fromRow: row, fromCol: col, pieceKey, x: e.clientX, y: e.clientY, active: false });
  }, [fen, turn, frozenCells]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!drag) return;
    setDrag(d => d ? { ...d, x: e.clientX, y: e.clientY, active: true } : null);

    // find which cell we're over
    if (boardRef.current) {
      const rect = boardRef.current.getBoundingClientRect();
      const cellW = rect.width / 8;
      const cellH = rect.height / 8;
      const col = Math.floor((e.clientX - rect.left) / cellW);
      const row = Math.floor((e.clientY - rect.top) / cellH);
      if (row >= 0 && row < 8 && col >= 0 && col < 8) setHoverCell({ row, col });
      else setHoverCell(null);
    }
  }, [drag]);

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    if (!drag) return;
    const { fromRow, fromCol, active } = drag;
    setDrag(null);
    setHoverCell(null);

    if (!active) return; // was a click, let onClick handle

    // find drop target
    if (boardRef.current) {
      const rect = boardRef.current.getBoundingClientRect();
      const cellW = rect.width / 8;
      const cellH = rect.height / 8;
      const toCol = Math.floor((e.clientX - rect.left) / cellW);
      const toRow = Math.floor((e.clientY - rect.top) / cellH);
      if (toRow >= 0 && toRow < 8 && toCol >= 0 && toCol < 8) {
        const toSq = rowColToSquare(toRow, toCol);
        if (validMoveSquares.includes(toSq)) {
          const fromSq = rowColToSquare(fromRow, fromCol);
          const piece = chess.get(fromSq as any);
          const isPromo = piece?.type === "p" &&
            ((piece.color === "w" && toRow === 0) || (piece.color === "b" && toRow === 7));
          if (!isPromo) {
            makeMove(fromSq, toSq);
          } else {
            // select to trigger promotion modal via store
            selectSquare({ row: fromRow, col: fromCol });
            // store will see it's a promotion and show modal on next selectSquare
            selectSquare({ row: toRow, col: toCol });
          }
        } else {
          // drop on invalid — just select if it's own piece
          const p = chess.get(rowColToSquare(toRow, toCol) as any);
          if (p && p.color === turn) selectSquare({ row: toRow, col: toCol });
          else selectSquare({ row: fromRow, col: fromCol }); // deselect
        }
      }
    }
  }, [drag, validMoveSquares, fen, turn]);

  const cellSizePx = 68; // max size for ghost calculation

  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:14, userSelect:"none" }}>

      {/* ── Board shell ── */}
      <div className="board-wrap" style={{
        background:"var(--bg3)", border:"2px solid #3a2e1a",
        borderRadius:6, padding:20,
        boxShadow:"0 0 40px rgba(201,168,76,.12), 0 8px 48px rgba(0,0,0,.7)",
      }}>
        {/* file labels top */}
        <CoordRow files={FILES} sq={SQ} />

        <div style={{ display:"flex" }}>
          {/* rank labels left */}
          <CoordCol ranks={RANKS} sq={SQ} />

          {/* the grid */}
          <div
            ref={boardRef}
            style={{
              display:"grid",
              gridTemplateColumns:`repeat(8, ${SQ})`,
              gridTemplateRows:`repeat(8, ${SQ})`,
              border:"2px solid #5c3d1e",
              borderRadius:2, overflow:"hidden",
              cursor: drag?.active ? "grabbing" : "default",
            }}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
          >
            {Array.from({length:64},(_,i) => {
              const row = Math.floor(i/8), col = i%8;
              const sq = rowColToSquare(row,col);
              const piece = chess.get(sq as any);
              const light = (row+col)%2===0;
              const isSelected  = selectedSquare?.row===row && selectedSquare?.col===col;
              const isValidDest = validMoveSquares.includes(sq);
              const isLastFrom  = lastFrom?.row===row && lastFrom?.col===col;
              const isLastTo    = lastTo?.row===row   && lastTo?.col===col;
              const cellIdx     = row*8+col;
              const isFire      = fireCells.includes(cellIdx);
              const isFrozen    = frozenCells.includes(cellIdx);
              const isFog       = fogCells.includes(cellIdx);
              const isKingCheck = row===checkRow && col===checkCol;
              const isDragging  = drag?.fromRow===row && drag?.fromCol===col;
              const isHovered   = hoverCell?.row===row && hoverCell?.col===col && drag?.active;

              /* base bg */
              let bg = light ? "var(--sq-light)" : "var(--sq-dark)";
              if (isLastFrom || isLastTo) bg = light ? "var(--sq-last)" : "var(--sq-last-d)";
              if (isSelected) bg = "var(--sq-sel)";
              if (isHovered && isValidDest) bg = light ? "#96c870" : "#6aaa3c";

              const cls = [
                isFire    ? "sq-fire"   : "",
                isFrozen  ? "sq-frozen" : "",
                isFog     ? "sq-fog"    : "",
                isKingCheck ? "sq-check" : "",
              ].filter(Boolean).join(" ");

              const pieceKey = piece ? piece.color+piece.type.toUpperCase() : null;
              const svg      = pieceKey ? getPieceSvg(pieceKey) : null;

              return (
                <div
                  key={i}
                  className={cls}
                  data-sq={sq}
                  style={{
                    background: bg,
                    position:"relative",
                    display:"flex", alignItems:"center", justifyContent:"center",
                    cursor: piece && piece.color===turn && !isFrozen ? (drag?.active?"grabbing":"grab") : "default",
                    ...(isSelected ? { outline:"3px solid rgba(255,210,0,.85)", outlineOffset:"-2px" } : {}),
                  }}
                  onClick={() => selectSquare({row,col})}
                  onPointerDown={svg ? (e) => onPointerDown(e,row,col) : undefined}
                >
                  {/* last-move tint */}
                  {(isLastFrom||isLastTo)&&!isSelected&&(
                    <div style={{position:"absolute",inset:0,background:"rgba(205,210,60,.3)",pointerEvents:"none"}}/>
                  )}

                  {/* valid move dot / ring */}
                  {isValidDest && (
                    <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",zIndex:3,pointerEvents:"none"}}>
                      {piece
                        ? <div style={{position:"absolute",inset:3,border:"3px solid rgba(20,160,20,.75)",borderRadius:2,background:"rgba(20,160,20,.12)"}}/>
                        : <div style={{width:"31%",height:"31%",borderRadius:"50%",background:"rgba(0,0,0,.22)"}}/>
                      }
                    </div>
                  )}

                  {/* piece — hidden while dragging */}
                  {svg && !isFog && (
                    <div
                      data-dragging={isDragging ? "true" : "false"}
                      style={{
                        position:"absolute", inset:3, zIndex:2, pointerEvents:"none",
                        opacity: isDragging && drag?.active ? 0.25 : 1,
                        transform: isSelected && !drag?.active ? "scale(1.07)" : "scale(1)",
                        transition: "opacity .1s, transform .08s",
                        filter:"drop-shadow(0 2px 4px rgba(0,0,0,.6))",
                      }}
                      dangerouslySetInnerHTML={{__html:svg}}
                    />
                  )}

                  {/* fog overlay */}
                  {isFog && <div style={{position:"absolute",inset:0,zIndex:4,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,pointerEvents:"none",opacity:.7}}>🌫</div>}

                  {/* frozen badge */}
                  {isFrozen && <div style={{position:"absolute",bottom:1,right:2,zIndex:5,fontSize:9,pointerEvents:"none",lineHeight:1}}>❄</div>}
                </div>
              );
            })}
          </div>

          {/* rank labels right */}
          <CoordCol ranks={RANKS} sq={SQ} right />
        </div>

        {/* file labels bottom */}
        <CoordRow files={FILES} sq={SQ} />
      </div>

      {/* ── Drag ghost ── */}
      {drag?.active && (
        <div style={{
          position:"fixed",
          left: drag.x - 34, top: drag.y - 34,
          width:68, height:68,
          pointerEvents:"none", zIndex:9999,
          filter:"drop-shadow(0 6px 16px rgba(0,0,0,.8))",
          transform:"scale(1.15)",
        }}
          dangerouslySetInnerHTML={{__html: getPieceSvg(drag.pieceKey)}}
        />
      )}

      {/* ── Status bar ── */}
      <StatusBar />
    </div>
  );
}

function CoordRow({ files, sq }: { files:string[]; sq:string; right?:boolean }) {
  return (
    <div style={{display:"flex", marginLeft:20, marginRight:4}}>
      {files.map(f=>(
        <div key={f} style={{width:sq,textAlign:"center",fontSize:11,color:"var(--text3)",fontFamily:"monospace",fontWeight:600,lineHeight:"16px"}}>
          {f}
        </div>
      ))}
    </div>
  );
}

function CoordCol({ ranks, sq, right }: { ranks:string[]; sq:string; right?:boolean }) {
  return (
    <div style={{display:"flex",flexDirection:"column",width:20,marginLeft:right?4:0,marginRight:right?0:0}}>
      {ranks.map(r=>(
        <div key={r} style={{height:sq,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:"var(--text3)",fontFamily:"monospace",fontWeight:600}}>
          {r}
        </div>
      ))}
    </div>
  );
}

function StatusBar() {
  const { turn, isCheck, isGameOver, selectedSquare, isCheckmate, isStalemate } = useGameStore();
  let text="", bg="var(--bg3)", border="var(--border)", color="var(--text2)";
  if (isGameOver) {
    if (isCheckmate) { text=`♛ ${turn==="w"?"Black":"White"} wins by Checkmate!`; bg="rgba(201,168,76,.1)"; border="var(--gold-dim)"; color="var(--gold)"; }
    else             { text="🤝 Stalemate — Draw"; bg="var(--bg3)"; }
  } else if (isCheck) {
    text=`⚠ ${turn==="w"?"White":"Black"} is in CHECK — move your king!`;
    bg="rgba(220,38,38,.1)"; border="#7f1d1d"; color="#fca5a5";
  } else if (selectedSquare) {
    text="Click or drag to a highlighted square"; bg="rgba(20,160,20,.07)"; border="#14532d"; color="#86efac";
  } else {
    text=`${turn==="w"?"⬜ White":"⬛ Black"} to move`;
  }
  return (
    <div style={{padding:"7px 20px",borderRadius:999,border:`1px solid ${border}`,background:bg,color,fontSize:12,fontWeight:500,letterSpacing:".03em",transition:"all .25s"}}>
      {text}
    </div>
  );
}
