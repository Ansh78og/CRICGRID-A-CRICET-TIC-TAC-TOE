# 🏏 CRICGRID 2.0 — Cricket Tic-Tac-Toe

**Test your knowledge. Challenge your friends. Conquer the grid.**

CRICGRID is a cricket-based strategic tic-tac-toe game that combines cricket knowledge, tactical decision-making and intelligent AI opponents.

🌐 **Play Now:** https://www.cricgrid.online

---

## 🎮 Game Modes

### 🤖 Endless Campaign — Player vs AI
- Procedurally generated endless levels.
- Randomized cricket grids.
- Progressive AI difficulty.
- 30-second player turn timer.
- 2-second AI thinking animation.
- Automatic campaign recovery.
- Personal best and performance tracking.
- Global competitive leaderboard.
- No registration required.

### 👥 Local Multiplayer
- Two players on the same device.
- Custom player names.
- Configurable turn timers.
- Head-to-head cricket battles.

### 🌍 Online Multiplayer
- Real-time multiplayer gameplay.
- Private rooms with unique room codes.
- Synchronized game state.
- Play with friends from anywhere.

---

## 🏆 Global Leaderboard

The Campaign leaderboard ranks players based on:

1. Highest level reached.
2. Total score.
3. Answer accuracy.

Rankings update automatically after every successful
level completion.

Players can compete without creating an account through
anonymous browser-based authentication.

---

## 🧠 Artificial Intelligence

CRICGRID implements classical AI algorithms without
requiring external paid AI services.

### AI Algorithms

- Random Move Selection
- Tactical Decision Making
- Winning Move Detection
- Opponent Move Blocking
- Fork Detection
- Minimax Algorithm
- Alpha-Beta Pruning
- Game Tree Evaluation
- Dynamic Difficulty Scaling
- Move Ordering

### AI Performance Benchmark

| Algorithm | Nodes Evaluated |
|------------|----------------:|
| Minimax | 549,945 |
| Alpha-Beta Pruning | 1,951 |

**99.65% reduction in evaluated search nodes**
in the tested full-board search benchmark.

---

## 🏏 Supported Cricket Modes

- Indian Premier League (IPL)
- Big Bash League (BBL)
- International All Time
- International Mixed

---

## ✨ Key Features

- Endless procedural level generation
- Intelligent AI opponent
- Real-time multiplayer
- Server-side answer validation
- Cricket player search
- Player photographs
- Correct and incorrect answer animations
- Dynamic difficulty progression
- Campaign persistence
- Global leaderboard
- Responsive mobile interface
- Anonymous authentication
- Concurrent request protection

---

## 🛠️ Technology Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- JavaScript
- Framer Motion
- Lucide React
- React Router

### Backend
- Node.js
- Express.js (Local Development)
- Vercel Serverless Functions
- Supabase
- PostgreSQL
- SQL RPC Functions

### Security
- Row Level Security (RLS)
- Server-side score calculation
- Anonymous authentication
- Atomic database updates
- Campaign version validation
- Protected administrative credentials

### Deployment
- Vercel
- GitHub
- GoDaddy Custom Domain

---

## 📂 Project Structure

```text
CRICGRID/
├── api/
│   └── ai/
│       ├── campaign.js
│       └── leaderboard.js
├── server/
│   ├── ai/
│   │   ├── algorithms/
│   │   ├── difficulty/
│   │   ├── engine/
│   │   ├── levels/
│   │   └── strategy/
│   ├── config/
│   ├── services/
│   └── utils/
├── src/
│   ├── components/
│   ├── config/
│   ├── data/
│   ├── hooks/
│   ├── pages/
│   ├── services/
│   └── utils/
├── local-server.js
├── package.json
├── vite.config.js
└── vercel.json
```

---

## ⚙️ Local Installation

Clone the repository:

```bash
git clone https://github.com/Ansh78og/CRICGRID-A-CRICET-TIC-TAC-TOE.git
```

Install dependencies:

```bash
npm install
```

Configure the required environment variables in `.env`:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=

SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
```

Never expose or commit the Supabase secret key.

A configured Supabase cricket database and the required
database functions and migrations are necessary.

Start the frontend and local backend:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

---

## 👨‍💻 Developers

### Divyansh Gala — Backend Developer

- Database Architecture
- Artificial Intelligence
- Minimax and Alpha-Beta Pruning
- Campaign Engine
- API Development
- Leaderboard System
- Backend Integration and Deployment

[GitHub](https://github.com/Ansh78og/)
|
[LinkedIn](https://www.linkedin.com/in/ansh78/)

### Utkarsh Thakur — Frontend Developer

- User Interface Development
- React Components
- Gameplay Interface
- Responsive Design
- Frontend Integration
- User Experience

[GitHub](https://github.com/codexUtkarsh2006)

---

## 📊 Project Highlights

| Feature | Status |
|---------|--------|
| Local Multiplayer | Completed |
| Online Multiplayer | Completed |
| Endless AI Campaign | Completed |
| Minimax | Implemented |
| Alpha-Beta Pruning | Implemented |
| Global Leaderboard | Implemented |
| Backend Regression Suites | 7/7 Passed |
| Custom Domain | Configured |

---

## 🌐 Live Website

### https://www.cricgrid.online

---

**CRICGRID 2.0**

*Three ways to play. Endless levels. One global leaderboard.*

Made with ❤️ for cricket fans.