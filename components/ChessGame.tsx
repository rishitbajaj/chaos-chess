"use client";
import Board from "@/components/board/Board";
import LeftPanel from "@/components/panels/LeftPanel";
import RightPanel from "@/components/panels/RightPanel";
import PromotionModal from "@/components/board/PromotionModal";
import GameOverModal from "@/components/board/GameOverModal";
import { useGameStore } from "@/store/gameStore";

export default function ChessGame() {
  const { resetGame, forceChaos, isGameOver, promotionPending, turn, moveCount } = useGameStore();
  const modalOpen = isGameOver || promotionPending !== null;
  return (
    <div className="app-shell" style={{ minHeight:"100vh", background:"var(--bg)", display:"flex", flexDirection:"column" }}>

      {/* ── Navbar ── */}
      <nav className="game-nav" inert={modalOpen || undefined} style={{
        height:56, borderBottom:"1px solid var(--border)",
        background:"rgba(13,13,20,.96)", backdropFilter:"blur(16px)",
        position:"sticky", top:0, zIndex:50,
        display:"flex", alignItems:"center", justifyContent:"space-between",
        padding:"0 24px",
      }}>
        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{
            width:34, height:34, borderRadius:8,
            background:"linear-gradient(135deg,#6b5a28,#c9a84c)",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:18, boxShadow:"0 2px 8px rgba(201,168,76,.3)",
          }}>⚔</div>
          <div className="brand-copy">
            <div style={{ fontWeight:800, fontSize:16, color:"var(--text)", letterSpacing:".02em" }}>
              Chaos Chess
            </div>
            <div className="brand-subtitle" style={{ fontSize:10, color:"var(--text3)", letterSpacing:".14em", textTransform:"uppercase" }}>
              Two Players · Local Multiplayer
            </div>
          </div>
        </div>

        {/* Center — turn pill */}
        <div className="turn-pill" style={{
          padding:"5px 18px", borderRadius:999,
          background: isGameOver ? "rgba(201,168,76,.1)" : turn==="w" ? "rgba(240,217,181,.08)" : "rgba(30,20,10,.5)",
          border:`1px solid ${isGameOver ? "var(--gold-dim)" : turn==="w" ? "rgba(240,217,181,.25)" : "rgba(181,136,99,.3)"}`,
          fontSize:12, fontWeight:600, color: isGameOver ? "var(--gold)" : "var(--text2)",
          letterSpacing:".05em",
        }}>
          {isGameOver ? "Game Over" : `${turn==="w"?"⬜ White":"⬛ Black"} · Move ${Math.floor((moveCount + 1) / 2)}`}
        </div>

        {/* Right buttons */}
        <div className="nav-actions" style={{ display:"flex", gap:8 }}>
          <NavBtn onClick={forceChaos} color="#7c3aed" icon="⚡" label="Chaos" disabled={isGameOver || modalOpen} />
          <NavBtn onClick={resetGame} color="#c9a84c" icon="⚔" label="New Game" />
        </div>
      </nav>

      {/* ── Main ── */}
      <main className="game-main" inert={modalOpen || undefined} style={{
        flex:1, display:"flex", alignItems:"flex-start", justifyContent:"center",
        gap:20, padding:"24px 16px 48px", flexWrap:"wrap",
      }}>
        <LeftPanel />
        <Board />
        <RightPanel />
      </main>

      <PromotionModal />
      <GameOverModal />
    </div>
  );
}

function NavBtn({ onClick, color, icon, label, disabled=false }: { onClick:()=>void; color:string; icon:string; label:string; disabled?:boolean }) {
  return (
    <button type="button" className="nav-button" aria-label={label} onClick={onClick} disabled={disabled} style={{
      padding:"7px 16px", borderRadius:6,
      border:`1px solid ${color}44`, background:`${color}12`,
      color, fontSize:12, fontWeight:600, cursor:disabled?"not-allowed":"pointer",
      opacity:disabled ? 0.5 : 1,
      letterSpacing:".05em", fontFamily:"inherit",
      transition:"all .15s",
    }}
      onMouseEnter={e=>{ const b=e.currentTarget as HTMLElement; b.style.background=`${color}25`; b.style.borderColor=color; }}
      onMouseLeave={e=>{ const b=e.currentTarget as HTMLElement; b.style.background=`${color}12`; b.style.borderColor=`${color}44`; }}
    ><span aria-hidden="true">{icon}</span> <span className="nav-button-label">{label}</span></button>
  );
}
