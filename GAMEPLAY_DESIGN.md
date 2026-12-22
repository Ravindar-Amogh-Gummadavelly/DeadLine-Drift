# Deadline Drift — Gameplay Design

## 1. High concept

A stickman has a task to finish before a deadline. The player runs and jumps through three compact stages while managing time and overcoming obstacles inspired by common deadline problems.

**Core message:** Start early, protect your focus, and prioritise wisely.

## 2. Player objective

Complete the stage objective before the countdown reaches zero. The player must reach the task marker and press the interact key (or on-screen interact control).

## 3. Controls

| Input | Action |
|---|---|
| A / Left Arrow | Move left |
| D / Right Arrow | Move right |
| Space | Jump |
| E | Interact with a task object |
| R | Restart the current stage |

Mobile touch controls are a planned usability improvement, not a blocker for the first desktop prototype.

## 4. Core systems

### Countdown
- A visible countdown is shown during active gameplay.
- The timer begins when the player starts the stage, not while reading the title or instructions.
- When the timer reaches zero, the player fails the stage.
- The initial timer value should be tuned through playtesting. Start with **60 seconds per stage** as a prototype value, then adjust for level length and difficulty.

### Movement
- Responsive left/right movement and a predictable jump.
- Use consistent physics across all stages.
- The player must be able to understand jump distance and landing behaviour quickly.
- Avoid jumps that require pixel-perfect timing unless clearly signalled.

### Hazards and recovery
- Hazards should be visually distinct from safe surfaces.
- On hazard contact, return the player to the latest safe checkpoint if one exists; otherwise restart the stage.
- A short, clear feedback animation or sound should communicate the collision.
- Do not make a surprise hazard unavoidable on a first encounter.

### Task objective
- Each stage ends at a visible task marker.
- The player must reach and interact with the marker to complete the stage.
- Display a clear completion state before moving to the next stage.

## 5. Stage designs

### Stage 1 — The Starting Trap
**Theme:** Procrastination and delaying the start.

**Visual language:** A simple workspace-inspired environment. Use a clock or snooze motif as a visual cue.

**Mechanics:**
- Introductory gaps and platforms teach movement and jumping.
- A snooze-style trigger or tempting detour costs time or sends the player onto a slower route.
- One surprise platform teaches the player to observe before jumping.

**Learning point:** Starting promptly avoids giving away valuable time.

**Difficulty:** Easy; teach controls and establish trust in the game's rules.

### Stage 2 — Distraction Zone
**Theme:** Interruptions and loss of concentration.

**Visual language:** Notification symbols, message bubbles, and attention-grabbing objects.

**Mechanics:**
- Moving or appearing notification hazards obstruct the route.
- A tempting side path offers an apparent shortcut but takes longer or creates extra risk.
- Safe timing windows reward observing the environment.

**Learning point:** Protecting attention helps maintain progress.

**Difficulty:** Medium; combine familiar movement with one new hazard pattern.

### Stage 3 — Deadline Rush
**Theme:** Last-minute pressure and prioritisation.

**Visual language:** A more urgent clock, stronger deadline cues, and a visually busier but readable environment.

**Mechanics:**
- Combine previously introduced hazards.
- Use changing or disappearing platforms with clear visual warnings.
- Offer a safer longer route and a riskier shortcut where level layout permits.
- Place the final task marker beyond the final challenge.

**Learning point:** Under pressure, choose a workable route and focus on finishing the important task.

**Difficulty:** Challenging but fair; do not rely on random or invisible hazards.

## 6. Difficulty and fairness rules

- Teach a mechanic safely before using it in a difficult combination.
- Give visual warning before a platform changes or disappears.
- Keep restart time short.
- Checkpoint placement should reduce repetition without removing the challenge.
- The timer should create urgency, not make success depend on perfect play.
- Playtest with someone who has not seen the level. If they cannot explain why they failed, improve the visual cue or rule.

## 7. Game states

1. **Title screen:** Game name, short premise, Play button.
2. **Instructions:** Controls and objective.
3. **Playing:** Character, level, timer, task marker.
4. **Stage complete:** Brief success feedback and Continue.
5. **Stage failed:** Clear reason (time expired or hazard) and Retry.
6. **Game complete:** Final message connecting the gameplay to the real-life problem and a Restart option.

## 8. Minimum viable level content

Each stage needs:
- A start point.
- A readable route.
- At least one theme-specific hazard.
- A safe landing area or checkpoint where appropriate.
- A task marker at the end.
- A clear completion/failure path.

## 9. Playtest checklist

- Can the player move and jump immediately?
- Is the objective obvious?
- Is the countdown readable?
- Are hazards distinguishable from decoration?
- Does each stage express its intended real-life theme?
- Can the player recover quickly after failure?
- Is the timer achievable without flawless execution?
- Does the final screen communicate the game's message?
