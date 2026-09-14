"use client";
import { useEffect } from "react";
import { useGameStore } from "@/store/gameStore";
import { getPieceSvg } from "@/lib/pieces";

const OPTIONS = [
  { type:"Q", label:"Queen"  },
  { type:"R", label:"Rook"   },
  { type:"B", label:"Bishop" },
  { type:"N", label:"Knight" },
];

export default function PromotionModal() {
  const { promotionPending, makeMove, selectedSquare, dismissPromotion } = useGameStore();
  useEffect(() => {
    if (!promotionPending) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dismissPromotion();
        return;
      }
      const piece = event.key.toLowerCase();
      if (!selectedSquare || !["q", "r", "b", "n"].includes(piece)) return;
      event.preventDefault();
      const from = `${String.fromCharCode(97+selectedSquare.col)}${8-selectedSquare.row}`;
      makeMove(from, promotionPending.square, piece);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [dismissPromotion, makeMove, promotionPending, selectedSquare]);

  if (!promotionPending) return null;
  const { color, square } = promotionPending;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="promotion-title"
      className="modal-overlay"
      style={{ position:"fixed", inset:0, zIndex:100, background:"rgba(0,0,0,.85)", backdropFilter:"blur(8px)", display:"flex", alignItems:"center", justifyContent:"center" }}
    >
      <div className="modal-card promotion-card" style={{ background:"var(--bg2)", border:"1px solid var(--border)", borderRadius:16, padding:"28px 32px", textAlign:"center", boxShadow:"0 0 60px rgba(0,0,0,.6)" }}>
        <div style={{ fontSize:10, fontWeight:700, letterSpacing:".2em", textTransform:"uppercase", color:"var(--text3)", marginBottom:6 }}>Pawn Promotion</div>
        <div id="promotion-title" style={{ fontSize:20, fontWeight:800, color:"var(--gold)", marginBottom:20 }}>Choose a piece</div>
        <div className="promotion-options" style={{ display:"flex", gap:12 }}>
          {OPTIONS.map(({type,label})=>{
            const key = color+type;
            return (
              <button key={type}
                autoFocus={type === "Q"}
                type="button"
                onClick={()=>{
                  if (!selectedSquare) return;
                  const from = `${String.fromCharCode(97+selectedSquare.col)}${8-selectedSquare.row}`;
                  makeMove(from, square, type.toLowerCase());
                }}
                style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:6,width:76,padding:"10px 6px 8px",background:"var(--bg3)",border:"1px solid var(--border)",borderRadius:10,cursor:"pointer",color:"var(--text2)",fontSize:10,fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",fontFamily:"inherit",transition:"all .15s" }}
                onMouseEnter={e=>{ const b=e.currentTarget as HTMLElement; b.style.borderColor="var(--gold)"; b.style.background="rgba(201,168,76,.1)"; b.style.transform="translateY(-3px)"; }}
                onMouseLeave={e=>{ const b=e.currentTarget as HTMLElement; b.style.borderColor="var(--border)"; b.style.background="var(--bg3)"; b.style.transform="none"; }}
              >
                <div style={{ width:52, height:52 }} dangerouslySetInnerHTML={{__html:getPieceSvg(key)}} />
                {label}
              </button>
            );
          })}
        </div>
        <button type="button" onClick={dismissPromotion} style={{ marginTop:14, background:"none", border:"none", color:"var(--text3)", cursor:"pointer", fontSize:11 }}>Cancel</button>
      </div>
    </div>
  );
}
