# Deadline Drift — Project Overview

**Project:** Deadline Drift  
**Event:** LARPATHON  
**Genre:** 2D stickman platformer  
**Core inspiration:** Surprise-driven platforming in the spirit of *Level Devil*; all level layouts, art, characters, and mechanics must be original.  
**Primary goal:** Deliver a polished, browser-playable game that communicates a relatable real-life problem through gameplay.

## 1. Problem statement

People often underestimate how long tasks take, delay starting important work, become distracted, and struggle when unexpected interruptions appear close to a deadline.

Deadline Drift turns that experience into a short platform game. The player must complete a task before time runs out while navigating hazards that represent procrastination, distractions, and last-minute complications.

## 2. Game promise

**Beat the clock. Outsmart the chaos.**

The player should understand the central challenge within the first 30 seconds: time is limited, careless choices cost progress, and good decisions matter as much as quick movement.

## 3. Intended player experience

- Easy to understand and start playing.
- Challenging but fair platforming.
- Surprising obstacles that connect to the real-life problem.
- Fast recovery after failure.
- A clear sense of progress and a satisfying ending.

## 4. Core gameplay loop

1. Enter a short level with a visible countdown.
2. Move and jump through a platforming environment.
3. Avoid or respond to deadline-related hazards.
4. Reach the task objective and interact with it.
5. Complete the level before the timer expires.
6. Continue to the next stage or see the final result.

## 5. Three-stage structure

| Stage | Name | Real-life theme | Main gameplay idea |
|---|---|---|---|
| 1 | The Starting Trap | Procrastination | Snooze-style traps and misleading platforms |
| 2 | Distraction Zone | Loss of focus | Notification hazards and interrupted routes |
| 3 | Deadline Rush | Last-minute pressure | More demanding platforming and changing obstacles |

Each stage should introduce one main idea and build on skills already taught. Avoid adding mechanics that do not communicate the problem.

## 6. Visual and audio direction

- Original 2D stickman character; clean, readable silhouette.
- Not pixel art.
- Simple environments with strong contrast between safe platforms and hazards.
- Use a limited, consistent palette. Reserve the strongest warning colour for hazards and deadline cues.
- Short sound effects for jumping, collecting/activating objectives, hazards, success, and failure.
- Visual feedback must remain clear even with sound muted.

## 7. Success criteria

The MVP is successful when:
- A new player can understand the controls and objective without lengthy instructions.
- All three stages can be completed from beginning to end.
- The timer, hazards, task objectives, win state, lose state, and restart work reliably.
- The game runs in a desktop browser and is usable on a phone if responsive controls are completed.
- The game communicates procrastination, distraction, and deadline pressure through mechanics—not only through text.

## 8. Scope boundaries

### In scope
- One playable stickman character.
- 2D movement, jumping, collision, and platforms.
- Countdown timer.
- Three compact stages.
- Theme-specific hazards and surprises.
- Task completion interaction.
- Win/lose screens and restart.
- Basic sound and visual feedback.
- Browser deployment.

### Out of scope for the MVP
- Accounts or login.
- Online leaderboard or cloud save.
- Database or backend.
- AI integration.
- Multiplayer.
- Complex inventory, upgrade, or progression systems.
- Local storage, session storage, or IndexedDB.

## 9. Design principle

Every feature must do at least one of these things:
1. Represent a real deadline-management challenge.
2. Create a meaningful player decision.
3. Make the game clearer, fairer, or more enjoyable.

If it does none of these, leave it out of the MVP.
