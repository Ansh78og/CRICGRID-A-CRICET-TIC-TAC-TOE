# CRICGRID frontend

Responsive React + Vite interface for the supplied Supabase backend. The page layout and dark red/black visual design are preserved; mode selection, generated grids, player search, answer validation, rooms, turn state, timers, and rematches now use the backend service contracts.

[![Play CRICGRID](https://img.shields.io/badge/PLAY_NOW-CRICGRID.ONLINE-FF0033?style=for-the-badge&logo=googlechrome&logoColor=white)](https://www.cricgrid.online)

## 👨‍💻 Meet the Developers

### Divyansh Gala — Backend Developer

Responsible for backend architecture, database design,
game logic, Supabase integration, real-time multiplayer,
API development, testing and deployment.

[![GitHub](https://img.shields.io/badge/GitHub-Ansh78og-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Ansh78og/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Divyansh_Gala-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/ansh78/)

---

### Utkarsh Thakur — Frontend Developer

Responsible for frontend architecture, UI/UX design,
responsive layouts, interactive gameplay and
frontend-backend integration.

[![GitHub](https://img.shields.io/badge/GitHub-codexUtkarsh2006-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/codexUtkarsh2006)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Utkarsh_Thakur-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/utkarsh-dev04/)

---

<div align="center">

**Built collaboratively by Divyansh Gala & Utkarsh Thakur**

🏏 **Know your cricket. Name the legends. Own the grid.**

[Play CRICGRID](https://www.cricgrid.online)

</div>
## 🌐 Live Website

**[Play CRICGRID Now](https://www.cricgrid.online)**

Challenge your friends. Test your cricket knowledge. Own the grid.

## Configure and run

Use Node.js 22 or newer. Copy `.env.example` to `.env.local`, then fill in the Supabase project URL and **publishable** key supplied by the backend owner. Never put a service-role/secret key in a `VITE_` variable or browser code. Anonymous sign-in must be enabled in Supabase.

```powershell
npm install
npm run dev
```de

Create a production build with `npm run build`.

## Screens and backend behavior

- `/` — home, game modes, how to play, and rules
- `/online` — create or join a room, copy an invitation, host start after the second player joins, resume recent rooms
- `/local` — local player names, backend mode selection, and client-side timer choice
- `/game` — generated grid, backend player search, local engine moves, server-authoritative online moves, live updates with polling recovery, and timer display
- `/results` — winner/draw, final board, winning cricketers, and consent-based online rematch

Local timers are client-side because the supplied local engine has no timer method. Online timers use server time and `expire_turn`.

## Integration files

- `src/config/supabase.js` reads only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` and persists anonymous sessions.
- `src/services/` contains the browser-side service contracts copied from the backend package; `gameApi.js` is a convenience export file.
- `src/hooks/useOnlineRoom.js` subscribes to room events and polls every four seconds as a recovery fallback.
- `src/data/gameModes.js` only supplies display labels. The available mode options are loaded from the backend `game_modes` table.
- `public/assets/default-player.svg` is used when a player image is missing or fails to load.

## Backend notes

The frontend ZIP excludes backend `.env` files, admin configuration, SQL migrations, raw cricket datasets, and `node_modules`. Use only the publishable key in this browser app. The supplied docs mention rotating a previously exposed secret key; the backend owner should rotate it before release.

The documentation and included SQL source disagree about international modes: the docs and JavaScript service list five modes, while the supplied `generate_grid` migration only lists IPL and BBL. The selector follows the live database mode catalog, so confirm that the deployed RPC supports every mode enabled there. The backend handover also reports an intermittent Realtime test failure; the UI refetches the authoritative room and polls while connected to reduce missed updates.
