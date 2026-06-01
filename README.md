# ⚔ Chaos Chess

A full-stack two-player chess game built with a modern edge-first stack. Every move risks triggering a wild chaos event.

## Tech Stack

- **Next.js 16** (App Router) — server components + edge API routes
- **TypeScript** — fully typed throughout
- **Zustand** — lightweight client state management
- **chess.js** — battle-tested chess move validation engine
- **Tailwind CSS v4** — utility styling
- **Framer Motion** — animations (ready to use)
- **Edge Runtime** — API routes run at the edge via `export const runtime = "edge"`

## Features

- ✅ Full legal chess (castling, en passant, promotion, check/checkmate/stalemate)
- ⚡ 14 chaos events (explosions, teleports, freeze, fire, allegiance swaps, fog of war, time warp…)
- 📈 Dynamic chaos meter — chance increases the longer no event fires
- 🎭 Event rarity system (common / rare / legendary)
- 🎨 SVG chess pieces with clear white/black differentiation
- 🔥 Visual board effects — fire flicker, ice freeze, fog obscuration, check pulse
- 📋 Move log, captured pieces, player turn indicators
- ♟ Pawn promotion modal
- 🏆 Game over modal with stats

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
chaos-chess/
├── app/
│   ├── api/
│   │   ├── chaos-event/route.ts   # Edge API: trigger chaos event
│   │   └── game-summary/route.ts  # Edge API: game summary
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ChessGame.tsx              # Root client layout
│   ├── board/
│   │   ├── Board.tsx              # Chess board grid + piece rendering
│   │   ├── PromotionModal.tsx     # Pawn promotion picker
│   │   └── GameOverModal.tsx      # End-game overlay
│   └── panels/
│       ├── LeftPanel.tsx          # Players, captured pieces, chaos meter
│       └── RightPanel.tsx         # Buttons, last event, move log, legend
├── lib/
│   ├── chaos.ts                   # All 14 chaos events engine
│   ├── pieces.ts                  # SVG piece definitions
│   └── utils.ts                   # Square conversion helpers
├── store/
│   └── gameStore.ts               # Zustand game state
└── types/
    └── index.ts                   # TypeScript types
```

## Deploy

```bash
npm run build
# Deploy to Vercel, Cloudflare Pages, or any Node host
```
