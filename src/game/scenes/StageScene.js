import Phaser from "phaser";
import Player from "../objects/Player.js";
import Timer from "../systems/Timer.js";
import { Sound } from "../systems/Sound.js";
import { LEVELS } from "../levels.js";
import {
  createHazardZone,
  createSnoozeTrap,
  createCrumblePlatform,
  createMovingPlatform,
  createTimedHazard,
} from "../objects/Hazards.js";
import {
  drawSciFiBackground,
  drawHazardGround,
  isTouchingGround,
  addStyledPlatform,
  drawLantern,
} from "../objects/Visuals.js";

export default class StageScene extends Phaser.Scene {
  constructor() {
    super("StageScene");
    this.levelIndex = 1;
  }

  init(data) {
    this.levelIndex = data?.level || 1;
    this.viaKey = Boolean(data?.viaKey);
  }

  create() {
    Sound.stopAll();
    const cfg = LEVELS[this.levelIndex - 1] || LEVELS[0];
    const speedScale = 1 + (this.levelIndex - 1) * 0.08;
    this.levelWidth = cfg.width;

    this.physics.world.setBounds(0, 0, this.levelWidth, 540);
    this.physics.world.gravity.y = cfg.gravityY || 1100;
    this.cameras.main.setBounds(0, 0, this.levelWidth, 540);

    drawSciFiBackground(this, this.levelWidth);
    drawHazardGround(this, this.levelWidth);
    this.platforms = this.physics.add.staticGroup();

    cfg.platforms.forEach(([x, y, w, h]) => {
      addStyledPlatform(this, this.platforms, x, y, w, h);
    });
    drawLantern(this, 150, 460);
    drawLantern(this, cfg.goal[0] - 80, 460);

    const [sx, sy] = cfg.start || [80, 390];
    this.player = new Player(this, sx, sy);
    if (cfg.moveSpeed) this.player.moveSpeed = cfg.moveSpeed;
    this.physics.add.collider(this.player.sprite, this.platforms);

    cfg.crumbles.forEach(([x, y, w, h]) => {
      createCrumblePlatform(this, x, y, w, h, this.player.sprite);
    });

    cfg.moving.forEach(([x, y, w, h, dx, dy, dur]) => {
      createMovingPlatform(
        this,
        x,
        y,
        w,
        h,
        dx,
        dy,
        Math.round(dur / speedScale),
        this.player.sprite
      );
    });

    cfg.hazards.forEach(([x, y, w, h]) => {
      const hz = createHazardZone(this, x, y, w, h);
      this.physics.add.overlap(this.player.sprite, hz.zone, () => {
        this.handleHazardHit();
      });
    });

    cfg.timedHazards.forEach(([x, y, w, h, activeMs, idleMs]) => {
      createTimedHazard(
        this,
        x,
        y,
        w,
        h,
        Math.round(activeMs / speedScale),
        Math.round(idleMs / speedScale),
        () => {
          this.handleHazardHit();
        }
      );
    });

    cfg.traps.forEach(([x, y, penalty, msg]) => {
      const scaledPenalty = penalty + Math.floor((this.levelIndex - 1) / 3) * 2;
      const trap = createSnoozeTrap(this, x, y, scaledPenalty, (p) => {
        this.timer.deduct(p);
        Sound.trap();
        Sound.penalty();
        this.game.events.emit("trap-triggered");
        this.showToast(`${msg} -${p}s`, "#e05252");
      });
      this.physics.add.overlap(this.player.sprite, trap.box, trap.trigger);
    });

    // Checkpoint
    const [cx, cy] = cfg.checkpoint;
    this.checkpointReached = false;
    this.checkpoint = this.add.rectangle(cx, cy, 14, 56, 0x54d6a0).setDepth(3);
    this.physics.add.existing(this.checkpoint, true);
    this.physics.add.overlap(this.player.sprite, this.checkpoint, () => {
      if (this.checkpointReached) return;
      this.checkpointReached = true;
      this.checkpoint.setFillStyle(0xf6b84a);
      this.player.setCheckpoint(cx, cy - 30);
      Sound.checkpoint();
      this.showToast("Checkpoint reached!", "#54d6a0");
    });

    // Task Marker (Flag)
    const [gx, gy] = cfg.goal;
    this.taskMarker = this.add.rectangle(gx, gy, 36, 55, 0x4a4a4a, 0).setDepth(3);
    this.physics.add.existing(this.taskMarker, true);
    const flagG = this.add.graphics().setDepth(3);
    flagG.lineStyle(4, 0x333333, 1);
    flagG.lineBetween(gx - 10, gy + 26, gx - 10, gy - 26);
    flagG.fillStyle(0x4a4a4a, 1);
    flagG.fillRect(gx - 8, gy - 26, 26, 16);
    this.taskPrompt = this.add
      .text(gx, gy - 50, "[E] Submit Task", {
        fontFamily: "DM Mono, monospace",
        fontSize: "12px",
        color: "#f6b84a",
        backgroundColor: "#0b1220",
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(10)
      .setVisible(false);

    this.keys = this.input.keyboard.addKeys({
      interact: Phaser.Input.Keyboard.KeyCodes.E,
      restart: Phaser.Input.Keyboard.KeyCodes.R,
    });

    this.cameras.main.startFollow(this.player.sprite, true, 0.08, 0.08);
    this.cameras.main.setDeadzone(260, 150);

    this.toastText = this.add
      .text(480, 80, "", {
        fontFamily: "DM Mono, monospace",
        fontSize: "14px",
        color: "#f6b84a",
        backgroundColor: "#0b1220cc",
        padding: { x: 10, y: 6 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(20)
      .setVisible(false);

    this.ended = false;
    this.warned10 = false;
    this.warned5 = false;
    this.timer = new Timer(this, cfg.time);
    this.timer.start();
    Sound.countdownStart();
    Sound.startBgm();

    this.game.events.off("timer-expired", this.onTimerExpired, this);
    this.game.events.on("timer-expired", this.onTimerExpired, this);

    const onBlur = () => this.input?.keyboard?.resetKeys();
    window.addEventListener("blur", onBlur);
    this.events.once("shutdown", () => window.removeEventListener("blur", onBlur));
    this.game.events.emit("level-start", {
      stage: cfg.id,
      name: cfg.name,
      time: cfg.time,
      viaKey: this.viaKey,
    });
  }

  drawBackground() {
    const bg = this.add.graphics();
    bg.fillStyle(0x141d2b, 1).fillRect(0, 0, this.levelWidth, 540);
    bg.lineStyle(1, 0x1a8cff, 0.12);
    for (let x = 0; x < this.levelWidth; x += 120) {
      bg.lineBetween(x, 0, x, 540);
    }
    bg.fillStyle(0x38e8ff, 0.18);
    for (let x = 60; x < this.levelWidth; x += 180) {
      bg.fillCircle(x, 95 + (x % 3) * 22, 2.5);
    }
  }

  showToast(msg, color = "#f6b84a") {
    this.toastText.setText(msg).setColor(color).setVisible(true);
    this.time.delayedCall(1600, () => {
      if (this.toastText) this.toastText.setVisible(false);
    });
  }

  handleHazardHit() {
    if (this.ended) return;
    Sound.trap();
    Sound.respawn();
    this.cameras.main.shake(150, 0.008);
    this.player.respawn();
    this.showToast("Watch your step!", "#ff9f43");
  }

  onGroundOut() {
    if (this.ended) return;
    this.ended = true;
    this.timer.pause();
    this.player.freeze();
    Sound.stopBgm();
    Sound.death();
    this.cameras.main.shake(180, 0.01);
    this.game.events.emit("level-failed", {
      reason: "Out! You touched the hazard ground.",
    });
  }

  onTimerExpired() {
    if (this.ended) return;
    this.ended = true;
    Sound.stopBgm();
    Sound.expired();
    this.player.freeze();
    this.game.events.emit("level-failed", {
      reason: "Time's up! You missed the deadline.",
    });
  }

  completeLevel() {
    if (this.ended) return;
    this.ended = true;
    this.timer.pause();
    this.player.freeze();
    Sound.stopBgm();
    if (this.levelIndex === LEVELS.length) {
      Sound.victory();
    } else {
      Sound.complete();
    }
    this.cameras.main.flash(260, 246, 184, 74);
    this.tweens.add({
      targets: this.taskMarker,
      scaleX: 1.35,
      scaleY: 1.35,
      duration: 260,
      yoyo: true,
      onComplete: () => {
        this.game.events.emit("level-complete", {
          stage: this.levelIndex,
          remaining: this.timer.remaining,
        });
      },
    });
  }

  update(_time, delta) {
    if (Phaser.Input.Keyboard.JustDown(this.keys.restart)) {
      this.scene.restart({ level: this.levelIndex, viaKey: true });
      return;
    }
    if (this.ended) return;

    const dt = Math.min(delta, 50);
    this.timer.update(dt);
    if (!this.warned10 && this.timer.remaining <= 10 && this.timer.remaining > 5) {
      this.warned10 = true;
      Sound.warn10();
    }
    if (!this.warned5 && this.timer.remaining <= 5 && this.timer.remaining > 0) {
      this.warned5 = true;
      Sound.warn5();
    }
    this.player.update();

    if (this.physics.overlap(this.player.sprite, this.taskMarker)) {
      this.completeLevel();
      return;
    }

    if (isTouchingGround(this.player.sprite)) {
      this.onGroundOut();
    }
  }
}

