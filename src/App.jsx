import { useEffect, useRef, useState } from "react";
import Phaser from "phaser";
import { createGameConfig } from "./game/config.js";
import { LEVELS } from "./game/levels.js";
import { Sound } from "./game/systems/Sound.js";

export default function App() {
  const host = useRef(null);
  const gameRef = useRef(null);
  const [stage, setStage] = useState(1);
  const [status, setStatus] = useState("title"); // "title" | "playing" | "complete" | "failed"
  const [timeLeft, setTimeLeft] = useState(LEVELS[0].time);
  const [failReason, setFailReason] = useState("");
  const [stats, setStats] = useState({ totalTime: 0, attempts: 0, traps: 0 });
  const [soundOn, setSoundOn] = useState(true);
  const [volume, setVolume] = useState(1.0);
  const [coachText, setCoachText] = useState("");
  const [coachLoading, setCoachLoading] = useState(false);
  const statusRef = useRef("title");
  statusRef.current = status;

  useEffect(() => {
    if (!host.current || gameRef.current) return;
    const game = new Phaser.Game(createGameConfig(host.current));
    gameRef.current = game;

    game.events.on("level-start", (data) => {
      if (data?.stage) setStage(data.stage);
      setTimeLeft(data?.time || 60);
      setFailReason("");
      if (statusRef.current === "title") {
        game.scene.pause("StageScene");
      } else {
        setStatus("playing");
        if (data?.viaKey) {
          setStats((s) => ({ ...s, attempts: s.attempts + 1 }));
        }
      }
    });
    game.events.on("timer-update", (remaining) => setTimeLeft(remaining));
    game.events.on("level-complete", ({ stage: completedStage, remaining }) => {
      setTimeLeft(remaining);
      const lvlCfg = LEVELS[(completedStage || 1) - 1] || LEVELS[0];
      const used = Math.max(0, lvlCfg.time - remaining);
      setStats((s) => ({ ...s, totalTime: s.totalTime + used }));
      setStatus("complete");
    });
    game.events.on("trap-triggered", () => {
      setStats((s) => ({ ...s, traps: s.traps + 1 }));
    });
    game.events.on("level-failed", ({ reason }) => {
      setFailReason(reason || "Deadline missed.");
      setStatus("failed");
    });

    const preventScroll = (e) => {
      if (
        statusRef.current === "playing" &&
        ["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)
      ) {
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", preventScroll, { passive: false });

    return () => {
      window.removeEventListener("keydown", preventScroll);
      game.destroy(true);
      gameRef.current = null;
    };
  }, []);

  const startStage = (targetStage, resetStats = false, soundType = "select") => {
    Sound.unlock();
    if (soundType === "startRun") Sound.startRun();
    else if (soundType === "retry") Sound.retry();
    else if (soundType === "playAgain") Sound.playAgain();
    else Sound.selectLevel();

    const cfg = LEVELS[targetStage - 1] || LEVELS[0];
    setStage(targetStage);
    setStatus("playing");
    setTimeLeft(cfg.time);
    setFailReason("");
    if (resetStats) {
      setStats({ totalTime: 0, attempts: 1, traps: 0 });
    } else {
      setStats((s) => ({ ...s, attempts: s.attempts + 1 }));
    }
    const scene = gameRef.current?.scene.getScene("StageScene");
    if (scene) {
      scene.scene.resume();
      scene.scene.restart({ level: targetStage });
    }
  };

  const triggerKey = (code, down) => {
    window.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { code, key: code }));
  };

  const askCoach = async (mode) => {
    Sound.click();
    setCoachLoading(true);
    setCoachText("");
    const lvl = LEVELS[stage - 1] || LEVELS[0];
    const mechanics = [
      lvl.crumbles?.length ? `${lvl.crumbles.length} crumbling platform(s)` : "",
      lvl.moving?.length ? `${lvl.moving.length} moving platform(s)` : "",
      lvl.timedHazards?.length ? `${lvl.timedHazards.length} timed hazard(s)` : "",
      lvl.traps?.length ? `${lvl.traps.length} time-penalty trap(s)` : "",
      lvl.gravityY ? `low gravity (${lvl.gravityY})` : "",
      lvl.moveSpeed ? `high speed (${lvl.moveSpeed})` : "",
    ]
      .filter(Boolean)
      .join(", ");

    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          stage: lvl.id,
          levelName: lvl.name,
          subtitle: lvl.subtitle,
          mechanics,
          timeLeft,
          stats,
        }),
      });
      const data = await res.json();
      setCoachText(data.reply || data.error || "Coach unavailable.");
    } catch {
      setCoachText("AI Coach requires the Vercel/local API server (/api/coach).");
    } finally {
      setCoachLoading(false);
    }
  };

  const currentLevel = LEVELS[stage - 1] || LEVELS[0];
  const timerClass =
    timeLeft <= 5 ? "timer danger" : timeLeft <= 15 ? "timer warn" : "timer";

  return (
    <main className="shell">
      <header className="topbar">
        <div className="logo">DD</div>
        <div>
          <p className="eyebrow">A REAL-LIFE PROBLEM, TURNED INTO A GAME</p>
          <h1>
            Deadline <span>Drift</span>
          </h1>
        </div>
        <div className="milestone">10-LEVEL EDITION</div>
      </header>

      <section className="intro">
        <div>
          <p className="kicker">
            LEVEL {currentLevel.id} OF {LEVELS.length} · {currentLevel.name.toUpperCase()}
          </p>
          <h2>{currentLevel.subtitle}</h2>
          <p className="copy">
            Stay on the platforms, avoid traps and timed hazards, and press E at
            the gold marker before the clock hits zero. Touching the ground is
            instant out.
          </p>
        </div>
        <div className="status">
          <i />
          {status === "complete"
            ? "Task submitted"
            : status === "failed"
              ? "Out / Missed"
              : `Level ${stage} active`}
        </div>
      </section>

      <section className="game-panel">
        <div className="toolbar">
          <span>
            LEVEL {String(currentLevel.id).padStart(2, "0")} · {currentLevel.name.toUpperCase()}
          </span>
          <span className={timerClass}>TIME: {timeLeft.toFixed(1)}s</span>
          <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              onClick={() => {
                const next = !soundOn;
                setSoundOn(next);
                Sound.setEnabled(next);
                if (next) Sound.click();
              }}
              style={{
                background: "#142238",
                color: soundOn ? "#54d6a0" : "#8997ad",
                border: "1px solid #2a3850",
                borderRadius: "6px",
                padding: "3px 8px",
                fontSize: "10px",
                cursor: "pointer",
              }}
            >
              {soundOn ? "SFX: ON" : "SFX: OFF"}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              aria-label="Sound volume"
              onChange={(e) => {
                const v = Number(e.target.value);
                setVolume(v);
                Sound.setVolume(v);
              }}
              style={{ width: "64px", accentColor: "#f6b84a", cursor: "pointer" }}
            />
          </span>
          <span className="live">● LIVE BUILD</span>
        </div>
        <div className="game-frame">
          <div ref={host} className="game-host" />
          {/* Level Devil-inspired in-frame HUD */}
          {status === "playing" && (
            <>
              <div
                style={{
                  position: "absolute",
                  top: 10,
                  left: 12,
                  right: 12,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  pointerEvents: "none",
                  zIndex: 5,
                }}
              >
                <div style={{ display: "flex", gap: "6px", pointerEvents: "auto" }}>
                  <button
                    title="Title Screen"
                    onClick={() => {
                      Sound.click();
                      setStatus("title");
                      gameRef.current?.scene.pause("StageScene");
                    }}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 6,
                      border: "2px solid #f6b84a",
                      background: "#142238e6",
                      color: "#f6b84a",
                      fontWeight: 900,
                      cursor: "pointer",
                    }}
                  >
                    ◀
                  </button>
                  <button
                    title="Restart Level (R)"
                    onClick={() => startStage(stage, false, "retry")}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 6,
                      border: "2px solid #f6b84a",
                      background: "#142238e6",
                      color: "#f6b84a",
                      fontWeight: 900,
                      cursor: "pointer",
                    }}
                  >
                    ↻
                  </button>
                </div>

                <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                  {LEVELS.map((lvl) => {
                    const isDone = lvl.id < stage;
                    const isCurr = lvl.id === stage;
                    return (
                      <span
                        key={lvl.id}
                        style={{
                          width: isCurr ? 13 : 10,
                          height: isCurr ? 13 : 10,
                          borderRadius: 3,
                          border: `1.5px solid ${isDone ? "#F5A623" : isCurr ? "#38E8FF" : "rgba(255,255,255,0.22)"}`,
                          background: isDone ? "#F5A623" : isCurr ? "#38E8FF" : "rgba(15,25,42,0.5)",
                          boxShadow: isDone
                            ? "0 0 8px #F5A623"
                            : isCurr
                              ? "0 0 10px #38E8FF"
                              : "none",
                        }}
                      />
                    );
                  })}
                </div>

                <div style={{ pointerEvents: "auto" }}>
                  {stage < LEVELS.length && (
                    <button
                      onClick={() => startStage(stage + 1, false, "select")}
                      style={{
                        height: 32,
                        padding: "0 10px",
                        borderRadius: 6,
                        border: "2px solid #f6b84a",
                        background: "#142238e6",
                        color: "#f6b84a",
                        fontFamily: "DM Mono, monospace",
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Skip &gt;&gt;
                    </button>
                  )}
                </div>
              </div>

              <div
                style={{
                  position: "absolute",
                  bottom: 38,
                  left: 16,
                  right: 16,
                  display: "flex",
                  justifyContent: "space-between",
                  pointerEvents: "none",
                  zIndex: 5,
                }}
              >
                <div style={{ display: "flex", gap: "12px", pointerEvents: "auto" }}>
                  <button
                    onPointerDown={() => triggerKey("ArrowLeft", true)}
                    onPointerUp={() => triggerKey("ArrowLeft", false)}
                    onPointerLeave={() => triggerKey("ArrowLeft", false)}
                    onPointerCancel={() => triggerKey("ArrowLeft", false)}
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: "50%",
                      border: "1.5px solid rgba(56,232,255,0.65)",
                      background: "rgba(15,25,42,0.65)",
                      backdropFilter: "blur(8px)",
                      color: "#38E8FF",
                      fontWeight: 800,
                      boxShadow: "0 0 12px rgba(56,232,255,0.25)",
                      cursor: "pointer",
                    }}
                  >
                    ◀
                  </button>
                  <button
                    onPointerDown={() => triggerKey("ArrowRight", true)}
                    onPointerUp={() => triggerKey("ArrowRight", false)}
                    onPointerLeave={() => triggerKey("ArrowRight", false)}
                    onPointerCancel={() => triggerKey("ArrowRight", false)}
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: "50%",
                      border: "1.5px solid rgba(56,232,255,0.65)",
                      background: "rgba(15,25,42,0.65)",
                      backdropFilter: "blur(8px)",
                      color: "#38E8FF",
                      fontWeight: 800,
                      boxShadow: "0 0 12px rgba(56,232,255,0.25)",
                      cursor: "pointer",
                    }}
                  >
                    ▶
                  </button>
                </div>
                <button
                  onPointerDown={() => triggerKey("Space", true)}
                  onPointerUp={() => triggerKey("Space", false)}
                  onPointerLeave={() => triggerKey("Space", false)}
                  onPointerCancel={() => triggerKey("Space", false)}
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: "50%",
                    border: "1.5px solid rgba(245,166,35,0.75)",
                    background: "rgba(15,25,42,0.65)",
                    backdropFilter: "blur(8px)",
                    color: "#F5A623",
                    fontWeight: 800,
                    boxShadow: "0 0 14px rgba(245,166,35,0.3)",
                    pointerEvents: "auto",
                    cursor: "pointer",
                  }}
                >
                  ▲
                </button>
              </div>
            </>
          )}
          {status === "title" && (
            <div className="overlay">
              <div className="complete-card">
                <p className="kicker">10-LEVEL PLATFORMER</p>
                <h2>Deadline Drift</h2>
                <p>
                  Beat the clock across 10 unique stages. Stay off the hazard
                  ground and press E at the gold marker.
                </p>
                <button onClick={() => startStage(1, true, "startRun")}>Start Run</button>
              </div>
            </div>
          )}
          {status === "complete" && (
            <div className="overlay">
              <div className="complete-card">
                <p className="kicker">
                  {stage < LEVELS.length ? "TASK SUBMITTED" : "ALL 10 LEVELS COMPLETE"}
                </p>
                <h2>
                  {stage < LEVELS.length ? "You beat the deadline." : "Victory!"}
                </h2>
                <p>
                  Finished Level {stage} with {timeLeft.toFixed(1)}s remaining.
                </p>
                <div
                  style={{
                    margin: "12px 0",
                    padding: "10px",
                    borderRadius: "8px",
                    background: "#0b1220",
                    fontSize: "12px",
                    color: "#dce6f5",
                    textAlign: "left",
                  }}
                >
                  <div>Total Time Used: {stats.totalTime.toFixed(1)}s</div>
                  <div>Total Attempts: {stats.attempts}</div>
                  <div>Traps Triggered: {stats.traps}</div>
                </div>
                {stage < LEVELS.length ? (
                  <button onClick={() => startStage(stage + 1, false, "select")}>
                    Next: Level {stage + 1} →
                  </button>
                ) : (
                  <button onClick={() => startStage(1, true, "playAgain")}>
                    Play Again (Reset Stats)
                  </button>
                )}
              </div>
            </div>
          )}
          {status === "failed" && (
            <div className="overlay">
              <div className="complete-card">
                <p className="kicker danger-text">
                  {failReason.includes("ground") ? "YOU ARE OUT" : "DEADLINE MISSED"}
                </p>
                <h2>{failReason.includes("ground") ? "Touched the ground." : "Time's up."}</h2>
                <p>{failReason}</p>
                <button onClick={() => startStage(stage, false, "retry")}>
                  Retry Level {stage}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="details">
        <article className="info-card">
          <p className="card-title">CONTROLS</p>
          <div className="control">
            <span>
              <kbd>A</kbd> / <kbd>←</kbd>
            </span>
            <span>Move left</span>
          </div>
          <div className="control">
            <span>
              <kbd>D</kbd> / <kbd>→</kbd>
            </span>
            <span>Move right</span>
          </div>
          <div className="control">
            <span>
              <kbd>W</kbd> / <kbd>↑</kbd> / <kbd>SPACE</kbd>
            </span>
            <span>Jump</span>
          </div>
          <div className="control">
            <span>
              <kbd>S</kbd> / <kbd>↓</kbd>
            </span>
            <span>Fast fall</span>
          </div>
          <div className="control">
            <span>
              <kbd>E</kbd>
            </span>
            <span>Submit task at marker</span>
          </div>
          <div className="control">
            <span>
              <kbd>R</kbd>
            </span>
            <span>Restart level</span>
          </div>
        </article>

        <article className="info-card">
          <p className="card-title">LEVEL SELECT (1–10)</p>
          <h3>Choose any level or play through.</h3>
          <p className="copy">
            Each level introduces tighter timers, moving bridges, crumbling
            ledges, and timed hazards.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "12px" }}>
            {LEVELS.map((lvl) => (
              <button
                key={lvl.id}
                onClick={() => startStage(lvl.id)}
                style={{
                  minWidth: "38px",
                  padding: "7px 10px",
                  borderRadius: "7px",
                  border: "1px solid #394c67",
                  background: stage === lvl.id ? "#f6b84a" : "#142238",
                  color: stage === lvl.id ? "#172033" : "#dce6f5",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {lvl.id}
              </button>
            ))}
          </div>
        </article>
      </section>

      <section className="info-card" style={{ marginTop: "14px" }}>
        <p className="card-title">AI DEADLINE &amp; PERFORMANCE COACH</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
          <button
            onClick={() => askCoach("hint")}
            disabled={coachLoading}
            style={{
              padding: "8px 14px",
              borderRadius: "8px",
              border: "1px solid #38E8FF",
              background: "rgba(26,140,255,0.2)",
              color: "#38E8FF",
              fontWeight: 700,
              cursor: coachLoading ? "wait" : "pointer",
            }}
          >
            {coachLoading ? "Thinking..." : "Ask for a Hint"}
          </button>
          <button
            onClick={() => askCoach("analyze")}
            disabled={coachLoading}
            style={{
              padding: "8px 14px",
              borderRadius: "8px",
              border: "1px solid #F5A623",
              background: "rgba(245,166,35,0.18)",
              color: "#F5A623",
              fontWeight: 700,
              cursor: coachLoading ? "wait" : "pointer",
            }}
          >
            Analyze My Run
          </button>
        </div>
        {coachText && (
          <p className="copy" style={{ marginTop: "10px", color: "#dce6f5" }}>
            {coachText}
          </p>
        )}
      </section>

      <footer>
        DEADLINE DRIFT <span>·</span> BEAT THE CLOCK. OUTSMART THE CHAOS.
      </footer>
    </main>
  );
}
