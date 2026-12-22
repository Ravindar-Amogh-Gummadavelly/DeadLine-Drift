# Deadline Drift — Milestone 1

A browser-playable foundation for the Deadline Drift stickman platformer.

## Requirements
Install Node.js 20.19+ or 22.12+ (npm is included).

## Run locally
Open a terminal in this folder and run:
```bash
npm install
npm run dev
```
Open the local URL printed by Vite, normally http://localhost:5173.

## Controls
- A / Left Arrow: move left
- D / Right Arrow: move right
- Space: jump
- R: restart

## Production build
```bash
npm run build
```

## Included
React/Vite shell, Phaser 3, vector-drawn stickman, platform movement, jumping, gravity, collisions, finish marker, and restart. Three stages, countdown, traps, distraction hazards, task interactions, and sound are reserved for later milestones. No browser storage, backend, database, or player account is used.
