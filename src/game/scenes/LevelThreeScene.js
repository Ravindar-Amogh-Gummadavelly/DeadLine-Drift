import Phaser from "phaser";
import Player from "../objects/Player.js";
import Timer from "../systems/Timer.js";
import { Sound } from "../systems/Sound.js";
import {
  drawHazardGround,
  isTouchingGround,
  addStyledPlatform,
  drawLantern,
} from "../objects/Visuals.js";
import {
  createHazardZone,
  createSnoozeTrap,
  createCrumblePlatform,
  createMovingPlatform,
  createTimedHazard,
} from "../objects/Hazards.js";

export default class LevelThreeScene extends Phaser.Scene {
  constructor() {
    super("LevelThreeScene");
    this.levelWidth = 2800;
  }

  create() {
    this.physics.world.setBounds(0, 0, this.levelWidth, 540);
    this.cameras.main.setBounds(0, 0, this.levelWidth, 540);

    this.drawBackground();
    drawHazardGround(this, this.levelWidth);
    this.platforms = this.physics.add.staticGroup();

    // Start platform
    this.addPlatform(0, 460, 320, 36);
    drawLantern(this, 150, 460);
    this.addPlatform(390, 430, 160, 26);

    // Route split: Risky upper shortcut vs Safer lower route
    this.add
      .text(720, 215, "RISKY SHORTCUT", {
        fontFamily: "DM Mono, monospace",
        fontSize: "10px",
        color: "#ff9f43",
      })
      .setOrigin(0.5);
    this.add
      .text(760, 470, "SAFER ROUTE", {
        fontFamily: "DM Mono, monospace",
        fontSize: "10px",
        color: "#54d6a0",
      })
      .setOrigin(0.5);

    // Safer lower route
    this.addPlatform(630, 440, 180, 26);
    this.addPlatform(880, 440, 180, 26);

    // Midpoint checkpoint platform
    this.addPlatform(1280, 390, 210, 26);

    // Final challenge platforms
    this.addPlatform(1860, 400, 180, 26);
    this.addPlatform(2460, 460, 340, 36);
    drawLantern(this, 2540, 460);

    this.player = new Player(this, 80, 390);
    this.physics.add.collider(this.player.sprite, this.platforms);

    // Risky upper shortcut: crumbling platforms + moving bridge
    createCrumblePlatform(this, 600, 270, 130, 22, this.player.sprite);
    createCrumblePlatform(this, 810, 250, 130, 22, this.player.sprite);
    createMovingPlatform(this, 1020, 280, 120, 22, 140, 40, 1300, this.player.sprite);

    // Safer lower route timed hazard
    createTimedHazard(this, 700, 428, 70, 12, 1200, 1300, () => {
      this.handleHazardHit();
    });
    createMovingPlatform(this, 1090, 420, 130, 22, 120, -20, 1500, this.player.sprite);

    // Final stretch: crumbling + moving + timed hazard
    createCrumblePlatform(this, 1580, 390, 160, 24, this.player.sprite);
    createTimedHazard(this, 1910, 388, 75, 12, 1100, 1100, () => {
      this.handleHazardHit();
    });
    createMovingPlatform(this, 2120, 410, 130, 22, 200, -30, 1400, this.player.sprite);

    // Last-minute distraction trap (-8s)
    const trap = createSnoozeTrap(this, 1950, 360, 8, (penalty) => {
      this.timer.deduct(penalty);
      Sound.trap();
      this.showToast(`Panic! -${penalty}s`, "#e05252");
    });
    this.physics.add.overlap(this.player.sprite, trap.box, trap.trigger);

    // Checkpoint
    this.checkpointReached = false;
    this.checkpoint = this.add.rectangle(1360, 360, 14, 56, 0x54d6a0).setDepth(3);
    this.physics.add.existing(this.checkpoint, true);
    this.physics.add.overlap(this.player.sprite, this.checkpoint, () => {
      if (this.checkpointReached) return;
      this.checkpointReached = true;
      this.checkpoint.setFillStyle(0xf6b84a);
      this.player.setCheckpoint(1360, 330);
      Sound.checkpoint();
      this.showToast("Checkpoint reached!", "#54d6a0");
    });

    // Final Task Marker
    this.taskMarker = this.add.rectangle(2640, 405, 36, 55, 0xf6b84a).setDepth(3);
    this.physics.add.existing(this.taskMarker, true);
    this.taskPrompt = this.add
      .text(2640, 355, "[E] Submit Final Task", {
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

    this.add
      .text(22, 18, "STAGE 3 · DEADLINE RUSH", {
        fontFamily: "Arial",
        fontSize: "15px",
        color: "#dce6f5",
        fontStyle: "bold",
      })
      .setScrollFactor(0)
      .setDepth(10);
    this.add
      .text(22, 42, "Choose your route · Finish before the clock hits zero", {
        fontFamily: "Arial",
        fontSize: "12px",
        color: "#9eafc7",
      })
      .setScrollFactor(0)
      .setDepth(10);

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
    this.timer = new Timer(this, 60);
    this.timer.start();

    this.game.events.off("timer-expired", this.onTimerExpired, this);
    this.game.events.on("timer-expired", this.onTimerExpired, this);
    this.game.events.emit("level-start", { stage: 3, name: "Deadline Rush" });
  }

  drawBackground() {
    const bg = this.add.graphics();
    bg.fillStyle(0x231b2e, 1).fillRect(0, 0, this.levelWidth, 540);
    bg.fillStyle(0x3a2846, 0.6);
    for (let x = 50; x < this.levelWidth; x += 190) {
      bg.fillCircle(x, 100 + (x % 3) * 18, 3);
    }
    bg.fillStyle(0x2b2038, 1).fillRect(0, 480, this.levelWidth, 60);
  }

  addPlatform(x, y, w, h) {
    addStyledPlatform(this, this.platforms, x, y, w, h);
  }

  onGroundOut() {
    if (this.ended) return;
    this.ended = true;
    this.timer.pause();
    this.player.freeze();
    Sound.trap();
    this.cameras.main.shake(180, 0.01);
    this.game.events.emit("level-failed", {
      reason: "Out! You touched the hazard ground.",
    });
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
    this.cameras.main.shake(150, 0.008);
    this.player.respawn();
    this.showToast("Watch the timing!", "#ff9f43");
  }

  onTimerExpired() {
    if (this.ended) return;
    this.ended = true;
    Sound.trap();
    this.player.freeze();
    this.game.events.emit("level-failed", { reason: "Time's up! The final deadline passed." });
  }

  completeLevel() {
    if (this.ended) return;
    this.ended = true;
    this.timer.pause();
    this.player.freeze();
    Sound.complete();
    this.cameras.main.flash(300, 246, 184, 74);
    this.tweens.add({
      targets: this.taskMarker,
      scaleX: 1.4,
      scaleY: 1.4,
      duration: 300,
      yoyo: true,
      onComplete: () => {
        this.game.events.emit("level-complete", {
          stage: 3,
          remaining: this.timer.remaining,
        });
      },
    });
  }

  update(_time, delta) {
    if (Phaser.Input.Keyboard.JustDown(this.keys.restart)) {
      this.scene.restart();
      return;
    }
    if (this.ended) return;

    this.timer.update(delta);
    this.player.update();

    const nearTask = this.physics.overlap(this.player.sprite, this.taskMarker);
    this.taskPrompt.setVisible(nearTask);
    if (nearTask && Phaser.Input.Keyboard.JustDown(this.keys.interact)) {
      this.completeLevel();
      return;
    }

    if (isTouchingGround(this.player.sprite)) {
      this.onGroundOut();
    }
  }
}

