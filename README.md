# Chaos Chess ♟️⚡

<div align="center">

```text
 ██████╗██╗  ██╗ █████╗  ██████╗ ███████╗
██╔════╝██║  ██║██╔══██╗██╔═══██╗██╔════╝
██║     ███████║███████║██║   ██║███████╗
██║     ██╔══██║██╔══██║██║   ██║╚════██║
╚██████╗██║  ██║██║  ██║╚██████╔╝███████║
 ╚═════╝╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝ ╚══════╝
                                          
 ██████╗██╗  ██╗███████╗███████╗███████╗
██╔════╝██║  ██║██╔════╝██╔════╝██╔════╝
██║     ███████║█████╗  ███████╗███████╗
██║     ██╔══██║██╔══╝  ╚════██║╚════██║
╚██████╗██║  ██║███████╗███████║███████║
 ╚═════╝╚═╝  ╚═╝╚══════╝╚══════╝╚══════╝
```

**Chess. But the universe is actively trying to ruin your game.**

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge\&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge\&logo=typescript\&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38BDF8?style=for-the-badge\&logo=tailwindcss\&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-state-FF6B35?style=for-the-badge)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-black?style=for-the-badge\&logo=vercel)

### 🚀 Live Demo

🎮 **Play Now:**
https://chaos-chess-tau.vercel.app/

[**Play Live →**](https://chaos-chess-tau.vercel.app/) • [Report Bug](https://github.com/rishitbajaj/chaos-chess/issues) • [Request Feature](https://github.com/rishitbajaj/chaos-chess/issues)

</div>

---

## 📖 What is Chaos Chess?

Chaos Chess is a fully playable two-player chess game where every move has a chance of triggering a wild board-altering event.

Pawns explode. Pieces teleport. The board mirrors itself. Queens appear out of nowhere.

The longer the game stays stable, the more likely chaos becomes. No match stays normal for long.

Built with a modern full-stack architecture using:

* Next.js App Router
* TypeScript
* Zustand
* chess.js
* Tailwind CSS
* Vercel Edge Runtime

---

## ⚡ Chaos Events

| Event                | Rarity    | Effect                                            |
| -------------------- | --------- | ------------------------------------------------- |
| 💥 Pawn Explosion    | Common    | Adjacent pawns detonate and destroy nearby pieces |
| 🌀 Chaos Teleport    | Common    | Random piece teleports to an empty square         |
| ❄️ Deep Freeze       | Common    | Pieces become frozen for multiple turns           |
| 🔥 Hellfire          | Common    | Burning squares destroy pieces standing on them   |
| ♟ Pawn Army          | Common    | Extra pawns appear in the center                  |
| 👻 Vanishing Act     | Common    | A random piece disappears                         |
| 🔄 Allegiance Swap   | Rare      | Pieces randomly switch sides                      |
| ✨ Piece Cloned       | Rare      | A random piece duplicates itself                  |
| 👑 Chaos Promotion   | Rare      | Random pawn gets promoted                         |
| 🪞 Mirror World      | Rare      | Board flips horizontally                          |
| 🃏 Back Rank Shuffle | Rare      | Back rank pieces are rearranged                   |
| 🌫️ Fog of War       | Rare      | Squares become hidden temporarily                 |
| ⏳ Time Warp          | Rare      | Piece moves toward its original side              |
| ♛ Surprise Queen     | Legendary | A brand-new queen appears                         |

> Chaos starts at **22% probability** and increases by **6%** whenever no event occurs, up to a maximum of **90%**.

---

## 🎮 Features

### Chess Engine

* Complete legal chess implementation
* Castling
* En Passant
* Pawn Promotion
* Check Detection
* Checkmate Detection
* Stalemate Detection

### Gameplay

* Drag-and-drop movement
* Click-to-move support
* Move highlighting
* Animated effects
* Live chaos meter
* Move history log
* Game statistics
* Event tracking

### Visual Effects

* Fire effects
* Frozen pieces
* Fog overlays
* Check indicators
* Last move highlights
* Selected piece glow

---

## 🛠️ Tech Stack

```bash
Next.js 16
TypeScript 5
Tailwind CSS v4
Zustand
chess.js
Vercel Edge Runtime
```

---

## 📂 Project Structure

```bash
chaos-chess/
│
├── app/
│   ├── api/
│   │   ├── chaos-event/
│   │   └── game-summary/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── ChessGame.tsx
│   ├── board/
│   │   ├── Board.tsx
│   │   ├── PromotionModal.tsx
│   │   └── GameOverModal.tsx
│   │
│   └── panels/
│       ├── LeftPanel.tsx
│       └── RightPanel.tsx
│
├── lib/
│   ├── chaos.ts
│   ├── pieces.ts
│   └── utils.ts
│
├── store/
│   └── gameStore.ts
│
└── types/
    └── index.ts
```

---

## 🚀 Getting Started

### Clone Repository

```bash
git clone https://github.com/rishitbajaj/chaos-chess.git
cd chaos-chess
```

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Visit:

```text
http://localhost:3000
```

---

## 🏗️ Production Build

```bash
npm run build
npm run start
```

---

## ☁️ Deploy on Vercel

```bash
npm install -g vercel
vercel
```

Or connect your GitHub repository directly to Vercel for automatic deployments.

---

## 🎨 Design System

```css
--bg: #0d0d14;
--bg2: #12121c;
--gold: #c9a84c;
--sq-light: #f0d9b5;
--sq-dark: #b58863;
--sq-sel: #f6f669;
--sq-last: #cdd16a;
```

---

## 🧠 Chaos Engine Logic

```text
Move Made
    │
    ▼
Should Trigger Chaos?
    │
 ┌──┴──┐
 │     │
No    Yes
 │     │
 ▼     ▼
Increase  Pick Random Event
Streak        │
              ▼
       Apply Event
              │
              ▼
        Validate Board
              │
              ▼
        Update Store
              │
              ▼
         Re-render UI
```

Events are selected using weighted rarity probabilities:

* Common → 3x weight
* Rare → 2x weight
* Legendary → 1x weight

---

## 📜 License

MIT License

Feel free to use, modify, and distribute this project.

---

<div align="center">

### ♟️⚡ Ready for some chaos?

**Play Here:**
https://chaos-chess-tau.vercel.app/

Built with ☕, TypeScript, and an unhealthy obsession with breaking chess.

</div>
