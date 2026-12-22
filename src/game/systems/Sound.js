// Original 8-bit/16-bit arcade Web Audio synthesizer with jingles, cooldowns & session controls
let ctx = null;
let enabled = true;
let masterVolume = 1.0;
const lastPlayed = new Map();
const activeNodes = new Set();
let bgmTimer = null;
let bgmStep = 0;
let bgmDuckUntil = 0;

// Original upbeat 8-bit arcade platformer groove (C major / A minor)
const BGM_NOTES = [
  523, 0, 659, 587, 523, 0, 392, 0,
  440, 0, 523, 494, 440, 0, 392, 0,
  349, 440, 523, 0, 494, 392, 440, 0,
  587, 0, 659, 587, 523, 0, 392, 0,
];

function getCtx() {
  if (!enabled) return null;
  if (!ctx && typeof window !== "undefined") {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (ctx && ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", () => getCtx(), { passive: true });
  window.addEventListener("keydown", () => getCtx(), { passive: true });
}

function canPlay(key, cooldownMs = 60) {
  const now = performance.now();
  const prev = lastPlayed.get(key) || 0;
  if (now - prev < cooldownMs) return false;
  lastPlayed.set(key, now);
  return true;
}

function playTone(freq, duration, type = "square", gainVal = 0.06, slideTo = null, delay = 0, isBgm = false) {
  const c = getCtx();
  if (!c) return;
  const start = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + duration);
  }
  const vol = Math.min(0.95, Math.max(0.05, gainVal * 9.0 * masterVolume));
  gain.gain.setValueAtTime(vol, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain);
  gain.connect(c.destination);

  if (!isBgm) bgmDuckUntil = performance.now() + (duration + delay) * 1000 + 80;

  activeNodes.add(osc);
  osc.onended = () => activeNodes.delete(osc);

  osc.start(start);
  osc.stop(start + duration + 0.015);
}

function playSequence(notes, type = "square", gainVal = 0.065) {
  let offset = 0;
  for (const [freq, dur, slide] of notes) {
    if (freq > 0) playTone(freq, dur, type, gainVal, slide || null, offset);
    offset += dur * 0.92;
  }
}

export const Sound = {
  unlock: () => getCtx(),
  stopAll: () => {
    activeNodes.forEach((osc) => {
      try {
        osc.stop();
      } catch {
        // already stopped
      }
    });
    activeNodes.clear();
  },
  startBgm: () => {
    if (bgmTimer || !enabled) return;
    bgmTimer = setInterval(() => {
      if (!enabled || performance.now() < bgmDuckUntil || activeNodes.size > 0) return;
      const note = BGM_NOTES[bgmStep % BGM_NOTES.length];
      bgmStep++;
      if (note > 0) {
        playTone(note, 0.11, "triangle", 0.025, null, 0, true);
      }
    }, 150);
  },
  stopBgm: () => {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  },
  setEnabled: (val) => {
    enabled = Boolean(val);
    if (!enabled) {
      Sound.stopBgm();
      Sound.stopAll();
    } else {
      Sound.startBgm();
    }
  },
  isEnabled: () => enabled,
  setVolume: (val) => {
    masterVolume = Math.min(1, Math.max(0, Number(val) || 0));
  },
  getVolume: () => masterVolume,

  // Player
  step: () => {
    if (!enabled || !canPlay("step", 420) || typeof Audio === "undefined") return;
    try {
      const a = new Audio("/assets/audio/huss.mp3");
      a.volume = Math.min(1, Math.max(0, masterVolume));
      a.play().catch(() => {});
    } catch {
      // ignore audio errors
    }
  },
  jump: () => {
    if (!canPlay("jump", 80)) return;
    playTone(300, 0.14, "square", 0.07, 780);
    playTone(150, 0.08, "triangle", 0.06, 260);
  },
  land: () => canPlay("land", 120) && playTone(160, 0.06, "triangle", 0.07, 70),
  death: () => {
    if (!canPlay("death", 250)) return;
    Sound.stopAll();
    playSequence(
      [
        [440, 0.09, 392],
        [370, 0.09, 311],
        [294, 0.11, 220],
        [196, 0.22, 110],
      ],
      "sawtooth",
      0.06
    );
  },
  respawn: () =>
    canPlay("respawn", 150) &&
    playSequence(
      [
        [330, 0.06],
        [494, 0.08],
      ],
      "triangle",
      0.06
    ),

  // Gameplay
  checkpoint: () => {
    if (!canPlay("checkpoint", 200)) return;
    playSequence(
      [
        [523, 0.07],
        [659, 0.07],
        [784, 0.07],
        [1046, 0.14],
      ],
      "triangle",
      0.075
    );
  },
  trap: () => canPlay("trap", 150) && playTone(260, 0.16, "sawtooth", 0.06, 120),
  penalty: () => {
    if (!canPlay("penalty", 150)) return;
    playSequence(
      [
        [370, 0.07, 260],
        [247, 0.11, 140],
      ],
      "square",
      0.05
    );
  },
  crumble: () => canPlay("crumble", 180) && playTone(145, 0.13, "triangle", 0.06, 75),

  // Timer
  countdownStart: () => {
    if (!canPlay("cdStart", 200)) return;
    playSequence(
      [
        [330, 0.06],
        [440, 0.06],
        [554, 0.06],
        [659, 0.08],
        [880, 0.12],
      ],
      "square",
      0.07
    );
  },
  warn10: () => canPlay("warn10", 500) && playTone(740, 0.09, "square", 0.05, 880),
  warn5: () => {
    if (!canPlay("warn5", 500)) return;
    playSequence(
      [
        [880, 0.07],
        [988, 0.09],
      ],
      "square",
      0.055
    );
  },
  expired: () => {
    if (!canPlay("expired", 300)) return;
    Sound.stopAll();
    playSequence(
      [
        [392, 0.1],
        [349, 0.1],
        [311, 0.12],
        [220, 0.26, 110],
      ],
      "sawtooth",
      0.06
    );
  },

  // Progression
  complete: () => {
    if (!canPlay("complete", 300)) return;
    playSequence(
      [
        [523, 0.07],
        [659, 0.07],
        [784, 0.07],
        [659, 0.06],
        [1046, 0.2],
      ],
      "square",
      0.075
    );
  },
  victory: () => {
    if (!canPlay("victory", 500)) return;
    playSequence(
      [
        [523, 0.08],
        [659, 0.08],
        [784, 0.08],
        [1046, 0.08],
        [880, 0.07],
        [1046, 0.09],
        [1318, 0.3],
      ],
      "square",
      0.085
    );
  },

  // Interface
  click: () => canPlay("click", 50) && playTone(520, 0.05, "triangle", 0.045),
  selectLevel: () => canPlay("select", 80) && playTone(587, 0.07, "triangle", 0.05, 740),
  startRun: () => {
    if (!canPlay("startRun", 150)) return;
    playSequence(
      [
        [440, 0.07],
        [587, 0.07],
        [880, 0.12],
      ],
      "triangle",
      0.07
    );
  },
  retry: () => canPlay("retry", 120) && playTone(392, 0.09, "triangle", 0.06, 523),
  playAgain: () => canPlay("playAgain", 150) && playTone(523, 0.12, "triangle", 0.07, 784),
};
