<div align="center">

<br/>

<img src="https://raw.githubusercontent.com/rishitbajaj/chaos-chess/main/public/favicon.ico" width="64" height="64" alt="logo" />

# ⚔ Chaos Chess

### Chess. But the universe is actively trying to ruin your game.

<br/>

[![Live Demo](https://img.shields.io/badge/▶%20PLAY%20LIVE-chaos--chess--tau.vercel.app-c9a84c?style=for-the-badge&logoColor=white)](https://chaos-chess-tau.vercel.app/)
[![GitHub](https://img.shields.io/badge/GitHub-rishitbajaj%2Fchaos--chess-181717?style=for-the-badge&logo=github)](https://github.com/rishitbajaj/chaos-chess)
[![Deploy with Vercel](https://img.shields.io/badge/Deploy-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/new/clone?repository-url=https://github.com/rishitbajaj/chaos-chess)

<br/>

[![Next.js](https://img.shields.io/badge/Next.js_16-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Zustand](https://img.shields.io/badge/Zustand-FF6B35?style=flat-square)](https://zustand-demo.pmnd.rs)
[![chess.js](https://img.shields.io/badge/chess.js-16a34a?style=flat-square)](https://github.com/jhlywa/chess.js)
[![Edge Runtime](https://img.shields.io/badge/Edge_Runtime-7c3aed?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com/docs/functions/edge-functions)

<br/>

> Two players. One board. Fourteen ways the universe can break everything.  
> Every move risks triggering a chaos event — explosions, teleports, fire, frozen pieces,  
> allegiance swaps, surprise queens, and more. The longer nothing happens, the worse it gets.

<br/>

---

</div>

<br/>

## 🎮 Play Now

**[→ chaos-chess-tau.vercel.app](https://chaos-chess-tau.vercel.app/)**

No account. No install. Open the link, sit across from a friend, and watch a perfectly normal chess game slowly descend into beautiful madness.

<br/>

---

## ⚡ The 14 Chaos Events

Events are weighted by rarity. The chaos chance starts at **22%** per move and climbs **+6% every quiet turn**, capping at 90%. The board *will* break eventually.

<br/>

<table>
<thead>
<tr>
<th>Event</th>
<th>Rarity</th>
<th>What it does</th>
</tr>
</thead>
<tbody>
<tr><td>💥 Pawn Explosion</td><td><code>common</code></td><td>Adjacent pawns detonate, destroying all nearby pieces</td></tr>
<tr><td>🌀 Chaos Teleport</td><td><code>common</code></td><td>A random piece jumps to a random empty square</td></tr>
<tr><td>❄️ Deep Freeze</td><td><code>common</code></td><td>Several pieces are frozen solid — can't move for 2 turns</td></tr>
<tr><td>🔥 Hellfire</td><td><code>common</code></td><td>Burning squares incinerate pieces standing on them</td></tr>
<tr><td>♟ Pawn Army</td><td><code>common</code></td><td>A wave of new pawns floods the 5th rank</td></tr>
<tr><td>👻 Vanishing Act</td><td><code>common</code></td><td>A random non-king piece ceases to exist</td></tr>
<tr><td>🔄 Allegiance Swap</td><td><code>rare</code></td><td>Some pieces randomly switch sides</td></tr>
<tr><td>✨ Piece Cloned</td><td><code>rare</code></td><td>A random piece duplicates itself onto the board</td></tr>
<tr><td>👑 Chaos Promotion</td><td><code>rare</code></td><td>The chaos gods promote a random pawn mid-game</td></tr>
<tr><td>🪞 Mirror World</td><td><code>rare</code></td><td>The entire board flips horizontally</td></tr>
<tr><td>🃏 Back Rank Shuffle</td><td><code>rare</code></td><td>One side's back rank is randomly rearranged</td></tr>
<tr><td>🌫️ Fog of War</td><td><code>rare</code></td><td>Random squares are obscured — hidden for 3 turns</td></tr>
<tr><td>⏳ Time Warp</td><td><code>rare</code></td><td>A piece teleports back toward its starting half</td></tr>
<tr><td>♛ Surprise Queen</td><td>✨ <strong>legendary</strong></td><td>A brand-new queen materializes from thin air</td></tr>
</tbody>
</table>

<br/>

---

## ✨ Features

```
♟  Full legal chess        Castling, en passant, promotion, check, checkmate, stalemate
🖱  Drag and drop           Grab pieces with pointer events — custom ghost follows cursor  
👆  Click to move           Tap piece → valid moves highlight → tap destination
👑  Promotion modal         Choose Queen / Rook / Bishop / Knight inline
⚠  Check detection         King square pulses red when under attack
🔥  Board effects           Fire flicker, ice shimmer, fog overlay, last-move highlights
📈  Live chaos meter        Animated gradient bar showing current event probability
📋  Move log                Full two-column PGN-style history
🏆  Game stats              Moves, events, events-per-move, chaos rating
☁  Edge API routes          /api/chaos-event + /api/game-summary on Vercel's edge network
```

<br/>

---

## 🛠 Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Framework | **Next.js 16** (App Router) | Server components, edge runtime, file-based routing |
| Language | **TypeScript 5** | Fully typed — zero `any` |
| Styling | **Tailwind CSS v4** | Utility classes + custom CSS variable design tokens |
| State | **Zustand** | Lightweight, zero boilerplate, no context hell |
| Chess engine | **chess.js** | Battle-tested FEN parsing and legal move generation |
| Deployment | **Vercel** | Edge functions, instant preview deploys on every push |

<br/>

---

## 📁 Project Structure

```
chaos-chess/
│
├── app/
│   ├── api/
│   │   ├── chaos-event/route.ts      ← Edge API: trigger & apply a chaos event
│   │   └── game-summary/route.ts     ← Edge API: post-game stats endpoint
│   ├── globals.css                   ← Design tokens + animation keyframes
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── ChessGame.tsx                 ← Root layout + sticky navbar
│   ├── board/
│   │   ├── Board.tsx                 ← Grid, SVG pieces, drag-and-drop, all effects
│   │   ├── PromotionModal.tsx        ← Pawn promotion picker overlay
│   │   └── GameOverModal.tsx         ← End-game stats overlay
│   └── panels/
│       ├── LeftPanel.tsx             ← Player cards, captured pieces, chaos meter
│       └── RightPanel.tsx            ← Actions, last event card, move log, legend
│
├── lib/
│   ├── chaos.ts                      ← 14 chaos events + mutation engine
│   ├── pieces.ts                     ← Lichess cburnett SVG piece definitions
│   └── utils.ts                      ← Square ↔ row/col helpers
│
├── store/
│   └── gameStore.ts                  ← Zustand store — full game lifecycle
│
└── types/
    └── index.ts                      ← Shared TypeScript interfaces
```

<br/>

---

## 🧠 How the Chaos Engine Works

Every move rolls against the current probability. If it fires, an event is picked by rarity weight, mutates the FEN string directly, validates that both kings still exist, and returns the new board state.

```
move made
    │
    ▼
shouldTriggerChaos(streak)
    │
    ├── no  →  streak++, nothing happens
    │
    └── yes →  pickRandomEvent()  ←── weighted: common ×3 · rare ×2 · legendary ×1
                    │
                    ▼
               applyChaosEvent(eventId, fen, fireCells, frozenCells, fogCells)
                    │
                    ├── parse FEN → mutate board array → re-serialize FEN
                    ├── safety check: both kings still present?
                    └── return { fen, fireCells, frozenCells, fogCells, detail }
                    │
                    ▼
               new Chess(fen)  ←── re-validate with chess.js
                    │
                    ▼
               Zustand store updated  →  React re-renders board
```

<br/>

---

## 🚀 Run Locally

```bash
# Clone the repo
git clone https://github.com/rishitbajaj/chaos-chess.git
cd chaos-chess

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No environment variables. No database. No accounts needed.

```bash
# Build for production
npm run build && npm run start
```

<br/>

---

## ☁️ Deploy Your Own

**One-click:**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/rishitbajaj/chaos-chess)

**Or via CLI:**

```bash
npm i -g vercel
vercel
```

Vercel auto-detects Next.js. Edge runtime on the API routes works out of the box. Every push to `main` triggers a new deployment.

<br/>

---

## 🎨 Design Tokens

All colors are CSS custom properties — swap the whole theme by editing six lines in `globals.css`:

```css
--bg:       #0d0d14;   /* page background       */
--bg2:      #12121c;   /* card background        */
--gold:     #c9a84c;   /* primary accent         */
--sq-light: #f0d9b5;   /* light board squares    */
--sq-dark:  #b58863;   /* dark board squares     */
--sq-sel:   #f6f669;   /* selected piece         */
--sq-last:  #cdd16a;   /* last move highlight    */
```

<br/>

---

## 📜 License

MIT — fork it, break it, make it yours.

<br/>

---

<div align="center">

Made with ☕ and an unhealthy obsession with breaking chess rules.

**[⚔ Play at chaos-chess-tau.vercel.app](https://chaos-chess-tau.vercel.app/)**

<br/>

If this made you laugh, lose, or rage-quit — give it a ⭐

</div>