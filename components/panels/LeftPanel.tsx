"use client";
import { useGameStore } from "@/store/gameStore";
import { getPieceSvg } from "@/lib/pieces";

const SYMBOLS: Record<string,string> = { p:"♟",n:"♞",b:"♝",r:"♜",q:"♛",k:"♚" };

function Card({ children, style }: { children:React.ReactNode; style?:React.CSSProperties }) {
  return <div style={{ background:"var(--bg2)", border:"1px solid var(--border)", borderRadius:8, padding:"14px 16px", ...style }}>{children}</div>;
}
function Label({ t }: { t:string }) {
  return <div style={{ fontSize:10, fontWeight:700, letterSpacing:".18em", textTransform:"uppercase", color:"var(--text3)", marginBottom:10 }}>{t}</div>;
}

function PlayerCard({ col, active, check }: { col:"w"|"b"; active:boolean; check:boolean }) {
  const svg = getPieceSvg(col+"K");
  const name = col==="w" ? "White" : "Black";
  const sub  = check ? "⚠ IN CHECK!" : active ? "Your turn" : "Waiting…";
  const subC = check ? "#f87171" : active ? "var(--gold)" : "var(--text3)";
  const bdr  = check ? "#7f1d1d" : active ? "var(--gold-dim)" : "var(--border)";
  const bg   = check ? "rgba(239,68,68,.07)" : active ? "rgba(201,168,76,.06)" : "var(--bg3)";
  return (
    <div style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 14px", borderRadius:8, border:`1px solid ${bdr}`, background:bg, transition:"all .2s" }}>
      <div style={{ width:40, height:40, flexShrink:0, padding:3, background:col==="w"?"rgba(240,230,200,.07)":"rgba(0,0,10,.3)", borderRadius:6, border:`1px solid ${col==="w"?"rgba(240,220,160,.15)":"rgba(255,255,255,.07)"}` }}
        dangerouslySetInnerHTML={{__html:svg}} />
      <div style={{flex:1}}>
        <div style={{ fontWeight:700, fontSize:14, color:"var(--text)" }}>{name}</div>
        <div style={{ fontSize:11, color:subC, marginTop:1, fontWeight:check?700:400 }}>{sub}</div>
      </div>
      {active && <div style={{ width:8, height:8, borderRadius:"50%", background:check?"#ef4444":"var(--gold)", boxShadow:`0 0 8px ${check?"#ef4444":"var(--gold)"}` }}/>}
    </div>
  );
}

function CapturedRow({ pieces }: { pieces:string[] }) {
  if (!pieces.length) return <div style={{fontSize:12,color:"var(--text3)",fontStyle:"italic"}}>Nothing yet</div>;
  const counts: Record<string,number> = {};
  pieces.forEach(p=>{ counts[p]=(counts[p]||0)+1; });
  return (
    <div style={{ display:"flex", flexWrap:"wrap", gap:3, alignItems:"center" }}>
      {["q","r","b","n","p"].filter(p=>counts[p]).map(p=>(
        <span key={p} style={{ fontSize:16 }}>
          {SYMBOLS[p]}{counts[p]>1&&<sup style={{fontSize:9,color:"var(--text3)"}}>×{counts[p]}</sup>}
        </span>
      ))}
    </div>
  );
}

export default function LeftPanel() {
  const {
    turn, isCheck, capturedW, capturedB, isGameOver, chaosChance,
    totalChaosEvents, moveCount, fireTurnsLeft, frozenTurnsLeft, fogTurnsLeft,
  } = useGameStore();
  const wA = turn==="w" && !isGameOver, bA = turn==="b" && !isGameOver;
  const wC = isCheck && turn==="w",    bC = isCheck && turn==="b";

  return (
    <div className="left-panel" style={{ width:224, display:"flex", flexDirection:"column", gap:10, paddingTop:4 }}>
      <PlayerCard col="b" active={bA} check={bC} />

      <Card>
        <Label t="Black Captured" />
        <CapturedRow pieces={capturedB} />
      </Card>

      {/* Chaos meter */}
      <Card>
        <Label t="⚡ Chaos Meter" />
        <div style={{ height:10, borderRadius:5, overflow:"hidden", background:"var(--bg4)", marginBottom:8, position:"relative" }}>
          <div style={{
            position:"absolute", left:0, top:0, bottom:0, borderRadius:5,
            width:`${Math.round(chaosChance*100)}%`,
            background:"linear-gradient(90deg,#7c3aed,#a855f7,#ef4444)",
            backgroundSize:"200% 100%",
            animation:"chaos-bar 2s linear infinite",
            boxShadow:"0 0 10px rgba(139,92,246,.5)",
            transition:"width .5s cubic-bezier(.16,1,.3,1)",
          }}/>
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:"var(--text3)" }}>
          <span>{Math.round(chaosChance*100)}% chance</span>
          <span>{totalChaosEvents} events fired</span>
        </div>
        {(fireTurnsLeft > 0 || frozenTurnsLeft > 0 || fogTurnsLeft > 0) && (
          <div style={{display:"flex",flexWrap:"wrap",gap:5,marginTop:10,paddingTop:9,borderTop:"1px solid var(--border)"}}>
            {fireTurnsLeft > 0 && <EffectChip icon="🔥" label="Fire" turns={fireTurnsLeft} color="#fb923c" />}
            {frozenTurnsLeft > 0 && <EffectChip icon="❄" label="Freeze" turns={frozenTurnsLeft} color="#93c5fd" />}
            {fogTurnsLeft > 0 && <EffectChip icon="🌫" label="Fog" turns={fogTurnsLeft} color="#c4b5fd" />}
          </div>
        )}
      </Card>

      <Card>
        <Label t="White Captured" />
        <CapturedRow pieces={capturedW} />
      </Card>

      <PlayerCard col="w" active={wA} check={wC} />

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
        {[
          { v: moveCount-1, l:"Half-moves" },
          { v: totalChaosEvents, l:"Events" },
          { v: totalChaosEvents>6?"🔥":"⚡", l:"Rating" },
        ].map(({v,l})=>(
          <div key={l} style={{ textAlign:"center", padding:"10px 6px", background:"var(--bg2)", border:"1px solid var(--border)", borderRadius:8 }}>
            <div style={{ fontSize:16, fontWeight:800, color:"var(--text)", fontFamily:"monospace", lineHeight:1.1 }}>{v}</div>
            <div style={{ fontSize:9, color:"var(--text3)", textTransform:"uppercase", letterSpacing:".1em", marginTop:3 }}>{l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EffectChip({ icon, label, turns, color }: { icon:string; label:string; turns:number; color:string }) {
  return (
    <span
      title={`${label}: ${turns} turn${turns === 1 ? "" : "s"} left`}
      style={{fontSize:10,color,padding:"3px 6px",border:`1px solid ${color}44`,background:`${color}10`,borderRadius:999,whiteSpace:"nowrap"}}
    >
      {icon} {label} · {turns}
    </span>
  );
}
