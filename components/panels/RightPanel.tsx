"use client";
import { useGameStore } from "@/store/gameStore";
import { CHAOS_EVENTS } from "@/lib/chaos";

const CC: Record<string,string> = { fire:"#f97316",ice:"#60a5fa",chaos:"#a78bfa",danger:"#f87171",gold:"#c9a84c" };

function Card({ children, style }: { children:React.ReactNode; style?:React.CSSProperties }) {
  return <div style={{ background:"var(--bg2)", border:"1px solid var(--border)", borderRadius:8, padding:"14px 16px", ...style }}>{children}</div>;
}
function Label({ t }: { t:string }) {
  return <div style={{ fontSize:10, fontWeight:700, letterSpacing:".18em", textTransform:"uppercase", color:"var(--text3)", marginBottom:10 }}>{t}</div>;
}

export default function RightPanel() {
  const { resetGame, forceChaos, lastEvent, moveHistory, isGameOver } = useGameStore();

  return (
    <div className="right-panel" style={{ width:224, display:"flex", flexDirection:"column", gap:10, paddingTop:4 }}>

      {/* Actions */}
      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
        <ActionBtn onClick={resetGame}                    c="#c9a84c" label="⚔  New Game" />
        <ActionBtn onClick={forceChaos} c="#a78bfa" label="⚡  Force Chaos" disabled={isGameOver} />
      </div>

      {/* Last event */}
      <Card style={{ flex:1 }}>
        <Label t="Last Chaos Event" />
        {lastEvent ? (
          <div className="ev-enter" style={{
            border:`1px solid ${CC[lastEvent.event.cls]}44`,
            borderRadius:8, padding:12,
            background:`${CC[lastEvent.event.cls]}0d`,
          }}>
            <div style={{ display:"flex", alignItems:"flex-start", gap:10, marginBottom:8 }}>
              <span style={{ fontSize:26, lineHeight:1 }}>{lastEvent.event.icon}</span>
              <div>
                <div style={{ fontSize:13, fontWeight:700, color:CC[lastEvent.event.cls], lineHeight:1.2 }}>{lastEvent.event.name}</div>
                <RarityPill r={lastEvent.event.rarity} c={CC[lastEvent.event.cls]} />
              </div>
            </div>
            <div style={{ fontSize:11, color:"var(--text2)", lineHeight:1.55, marginBottom:8 }}>{lastEvent.detail}</div>
            <div style={{ fontSize:10, color:"var(--text3)", fontStyle:"italic", borderTop:`1px solid ${CC[lastEvent.event.cls]}22`, paddingTop:7 }}>
              &ldquo;{lastEvent.event.flavor}&rdquo;
            </div>
          </div>
        ) : (
          <div style={{ padding:"18px 12px", textAlign:"center", border:"1px dashed var(--border)", borderRadius:8, color:"var(--text3)", fontSize:12, lineHeight:1.6 }}>
            No events yet<br/><span style={{fontSize:10}}>Make a move to trigger chaos</span>
          </div>
        )}
      </Card>

      {/* Move log */}
      <Card>
        <Label t={`Move Log · ${moveHistory.length} half-moves`} />
        {moveHistory.length===0
          ? <div style={{fontSize:12,color:"var(--text3)",fontStyle:"italic"}}>No moves yet</div>
          : (
            <div style={{ maxHeight:130, overflowY:"auto", display:"grid", gridTemplateColumns:"22px 1fr 1fr", gap:"0 6px" }}>
              {Array.from({length:Math.ceil(moveHistory.length/2)},(_,i)=>(
                [
                  <span key={`n${i}`} style={{fontSize:10,color:"var(--text3)",fontFamily:"monospace",lineHeight:"20px"}}>{i+1}.</span>,
                  <span key={`w${i}`} style={{fontSize:12,fontFamily:"monospace",color:"var(--text)",lineHeight:"20px"}}>{moveHistory[i*2]}</span>,
                  <span key={`b${i}`} style={{fontSize:12,fontFamily:"monospace",color:"var(--text2)",lineHeight:"20px"}}>{moveHistory[i*2+1]??""}</span>,
                ]
              ))}
            </div>
          )
        }
      </Card>

      {/* Event legend */}
      <Card>
        <Label t="All Chaos Events" />
        <div style={{ display:"flex", flexDirection:"column" }}>
          {Object.values(CHAOS_EVENTS).map((ev,i,arr)=>(
            <div key={ev.id} style={{
              display:"flex", alignItems:"center", gap:8, padding:"5px 0",
              borderBottom: i<arr.length-1 ? "1px solid var(--bg4)" : "none",
            }}>
              <span style={{ fontSize:14, width:20, textAlign:"center", flexShrink:0 }}>{ev.icon}</span>
              <span style={{ flex:1, fontSize:11, color:"var(--text2)" }}>{ev.name}</span>
              <RarityPill r={ev.rarity} c={CC[ev.cls]} />
            </div>
          ))}
        </div>
      </Card>

    </div>
  );
}

function ActionBtn({ onClick, c, label, disabled=false }: { onClick:()=>void; c:string; label:string; disabled?:boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} style={{
      display:"flex", alignItems:"center", justifyContent:"center", gap:6,
      width:"100%", padding:"11px 14px", borderRadius:8,
      border:`1px solid ${c}33`, background:`${c}0f`,
      color:c, cursor:disabled?"not-allowed":"pointer", opacity:disabled ? .5 : 1, fontSize:12, fontWeight:700,
      letterSpacing:".06em", textTransform:"uppercase", fontFamily:"inherit",
      transition:"all .15s",
    }}
      onMouseEnter={e=>{ const b=e.currentTarget as HTMLElement; b.style.background=`${c}22`; b.style.borderColor=`${c}88`; }}
      onMouseLeave={e=>{ const b=e.currentTarget as HTMLElement; b.style.background=`${c}0f`; b.style.borderColor=`${c}33`; }}
    >{label}</button>
  );
}

function RarityPill({ r, c }: { r:string; c:string }) {
  return (
    <span style={{
      fontSize:9, padding:"2px 6px", borderRadius:999,
      border:`1px solid ${c}44`, color:c, background:`${c}10`,
      textTransform:"uppercase", letterSpacing:".08em", fontWeight:700, flexShrink:0,
    }}>{r}</span>
  );
}
