"use client";
import { useGameStore } from "@/store/gameStore";

export default function GameOverModal() {
  const { isGameOver, winner, isCheckmate, drawReason, totalChaosEvents, moveCount, resetGame } = useGameStore();
  if (!isGameOver) return null;
  const wW = winner==="w";
  const emoji = isCheckmate ? (wW?"♔":"♚") : "🤝";
  const drawLabels = {
    "stalemate": ["Stalemate", "No legal moves — Draw"],
    "insufficient-material": ["Draw", "Insufficient material"],
    "threefold-repetition": ["Draw", "Threefold repetition"],
    "fifty-move": ["Draw", "Fifty-move rule"],
    "draw": ["Draw", "Game drawn"],
  } as const;
  const [drawTitle, drawSubtitle] = drawReason ? drawLabels[drawReason] : ["Draw", "Game drawn"];
  const title = isCheckmate ? `${wW?"White":"Black"} Wins!` : drawTitle;
  const sub   = isCheckmate ? `Checkmate after ${moveCount - 1} half-moves` : drawSubtitle;
  const rating = totalChaosEvents>8 ? "🔥 Absolute Madness" : totalChaosEvents>5 ? "⚡ Legendary Chaos" : totalChaosEvents>2 ? "💥 Moderate Mayhem" : "😐 Surprisingly Calm";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-over-title"
      className="modal-overlay"
      style={{ position:"fixed",inset:0,zIndex:200,background:"rgba(0,0,0,.9)",backdropFilter:"blur(12px)",display:"flex",alignItems:"center",justifyContent:"center" }}
    >
      <div className="modal-card" style={{ background:"var(--bg2)",border:"1px solid var(--border)",borderRadius:20,padding:"52px 44px",textAlign:"center",maxWidth:400,width:"90%",boxShadow:"0 0 100px rgba(0,0,0,.7)" }}>
        {/* Badge */}
        <div style={{ width:90,height:90,borderRadius:"50%",margin:"0 auto 20px",background:"var(--bg3)",border:"2px solid var(--gold-dim)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:46,boxShadow:"0 0 30px rgba(201,168,76,.25)" }}>
          {emoji}
        </div>
        <div id="game-over-title" style={{ fontSize:30,fontWeight:800,color:"var(--gold)",letterSpacing:"-.01em",marginBottom:8 }}>{title}</div>
        <div style={{ fontSize:14,color:"var(--text2)",marginBottom:6 }}>{sub}</div>
        <div style={{ fontSize:13,color:"var(--text3)",marginBottom:28 }}>{rating}</div>

        {/* Stats */}
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:28 }}>
          {[{l:"Moves",v:moveCount-1},{l:"Chaos",v:totalChaosEvents},{l:"Per Move",v:moveCount>1?(totalChaosEvents/(moveCount-1)).toFixed(1):0}].map(({l,v})=>(
            <div key={l} style={{ padding:"12px 8px",background:"var(--bg3)",border:"1px solid var(--border)",borderRadius:10 }}>
              <div style={{ fontSize:18,fontWeight:800,color:"var(--text)",fontFamily:"monospace",lineHeight:1.1 }}>{v}</div>
              <div style={{ fontSize:9,color:"var(--text3)",textTransform:"uppercase",letterSpacing:".1em",marginTop:3 }}>{l}</div>
            </div>
          ))}
        </div>

        <button type="button" autoFocus onClick={resetGame} style={{
          width:"100%",padding:14,borderRadius:10,
          border:"1px solid var(--gold-dim)",background:"rgba(201,168,76,.09)",
          color:"var(--gold)",cursor:"pointer",fontSize:13,fontWeight:800,
          letterSpacing:".1em",textTransform:"uppercase",fontFamily:"inherit",transition:"all .15s",
        }}
          onMouseEnter={e=>{ const b=e.currentTarget as HTMLElement; b.style.background="rgba(201,168,76,.2)"; b.style.borderColor="var(--gold)"; }}
          onMouseLeave={e=>{ const b=e.currentTarget as HTMLElement; b.style.background="rgba(201,168,76,.09)"; b.style.borderColor="var(--gold-dim)"; }}
        >⚔ Play Again</button>
      </div>
    </div>
  );
}
