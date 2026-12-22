# Deadline Drift — Technical Plan

## 1. Technical objective

Build a small, reliable browser game that can be developed and tested quickly by one developer. Keep the architecture simple and avoid backend work that does not improve the core game.

## 2. Technology stack

| Area | Technology | Purpose |
|---|---|---|
| App shell | React + Vite | Title screen, instructions, menus, and game page |
| Game engine | Phaser 3 | 2D rendering, physics, input, collisions, scenes |
| Language | JavaScript | Game and interface logic |
| Source control | Git + GitHub | Version history and public repository |
| Hosting | Vercel | Browser-playable deployment |

No backend is required for the MVP.

## 3. Architecture

- React owns the surrounding application interface.
- Phaser owns the active game canvas and gameplay systems.
- React and Phaser communicate only where necessary (for example, starting a game or returning to the menu).
- Keep level data and reusable game objects separate from scene logic where practical.
- Avoid introducing state-management libraries unless a real need appears.

## 4. Suggested project structure

```text
deadline-drift/
├── public/
│   └── assets/
│       ├── images/
│       └── audio/
├── src/
│   ├── components/
│   │   ├── MainMenu.jsx
│   │   ├── Instructions.jsx
│   │   └── GameView.jsx
│   ├── game/
│   │   ├── config.js
│   │   ├── scenes/
│   │   │   ├── BootScene.js
│   │   │   ├── MenuScene.js
│   │   │   ├── LevelOneScene.js
│   │   │   ├── LevelTwoScene.js
│   │   │   └── LevelThreeScene.js
│   │   ├── objects/
│   │   │   ├── Player.js
│   │   │   └── Hazards.js
│   │   └── systems/
│   │       ├── Timer.js
│   │       └── LevelManager.js
│   ├── App.jsx
│   ├── main.jsx
│   └── style.css
├── index.html
├── package.json
└── README.md
```

This is a suggested structure. Start smaller if needed; do not create empty files just to match the diagram.

## 5. Data and persistence policy

- The MVP does not need accounts, a database, or saved player progress.
- Do not use `localStorage`, `sessionStorage`, or IndexedDB.
- Keep current run state in memory while the game is open.
- A page refresh may restart the game; this is acceptable for the MVP.
- Hosting the game online does not require storing player data online.

## 6. Development sequence

### Phase 1 — Project setup
- Create the Vite React project.
- Install Phaser 3.
- Confirm the app runs locally.
- Add a basic Phaser canvas inside the React app.

### Phase 2 — Core movement
- Create the stickman placeholder.
- Implement left/right movement and jumping.
- Add platforms, gravity, and collision.
- Test keyboard controls.

### Phase 3 — Game loop
- Add countdown and timeout.
- Add task marker and interaction.
- Add win, fail, and restart states.

### Phase 4 — Three stages
- Build Stage 1 and playtest it.
- Reuse reliable systems for Stages 2 and 3.
- Add theme-specific hazards and clear warnings.

### Phase 5 — Polish
- Replace placeholders with original stickman art and readable environment assets.
- Add sound effects and feedback.
- Improve title, instructions, transitions, and mobile layout if time allows.

### Phase 6 — Release
- Test a production build.
- Deploy to Vercel.
- Test the public link in a fresh browser session and on a phone.
- Confirm the GitHub repository is public and contains the final source.

## 7. Quality checks

- No uncaught errors during normal play.
- Character cannot pass through solid platforms.
- Timer starts and stops at the correct times.
- Timeout reliably triggers failure.
- Task interaction reliably triggers completion.
- Retry resets the stage state.
- Stage transitions load the correct level.
- Game remains playable after deployment.
- Controls and instructions are visible and accurate.

## 8. Scope protection

Do not add a database, authentication, leaderboard, AI feature, multiplayer, or complex settings menu unless the official rules or judging criteria explicitly require it. Finish and test the complete core game first.
