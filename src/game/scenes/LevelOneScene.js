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
} from "../objects/Hazards.js";

export default class LevelOneScene extends Phaser.Scene {
  constructor() {
    super("LevelOneScene");
    this.levelWidth = 2400;
  }

  create() {
    this.physics.world.setBounds(0, 0, this.levelWidth, 540);
    this.cameras.main.setBounds(0, 0, this.levelWidth, 540);

    this.drawBackground();
    drawHazardGround(this, this.levelWidth);
    this.platforms = this.physics.add.staticGroup();

    // Stage 1: The Starting Trap — introductory platforms, snooze detour, crumble platform, final stretch
    this.addPlatform(0, 460, 420, 36);
    drawLantern(this, 180, 460);
    this.addPlatform(490, 410, 180, 28);
    this.addPlatform(740, 360, 200, 28);
    // Tempting upper snooze ledge
    this.addPlatform(770, 240, 140, 22);
    this.addPlatform(1020, 410, 220, 28);
    // Checkpoint platform
    this.addPlatform(1310, 370, 220, 28);
    // Final stretch
    this.addPlatform(1850, 360, 190, 28);
    this.addPlatform(2110, 460, 290, 36);
    drawLantern(this, 2200, 460);

    this.player = new Player(this, 90, 390);
    this.physics.add.collider(this.player.sprite, this.platforms);

    // Surprise crumbling platform before the final stretch
    createCrumblePlatform(this, 1600, 380, 170, 26, this.player.sprite);

    // Snooze trap on the upper ledge (-8s penalty)
    const snooze = createSnoozeTrap(this, 840, 225, 8, (penalty) => {
      this.timer.deduct(penalty);
      this.showToast(`Snoozed! -${penalty}s`, "#e05252");
    });
    this.physics.add.overlap(this.player.sprite, snooze.box, snooze.trigger);

    // Hazard zone below the gap
    const hazard = createHazardZone(this, 1040, 418, 70, 12);
    this.physics.add.overlap(this.player.sprite, hazard.zone, () => {
      this.handleHazardHit();
    });

    // Checkpoint flag
    this.checkpointReached = false;
    this.checkpoint = this.add.rectangle(1370, 350, 14, 56, 0x54d6a0).setDepth(3);
    this.physics.add.existing(this.checkpoint, true);
    this.physics.add.overlap(this.player.sprite, this.checkpoint, () => {
      if (this.checkpointReached) return;
      this.checkpointReached = true;
      this.checkpoint.setFillStyle(0xf6b84a);
      this.player.setCheckpoint(1370, 320);
      this.showToast("Checkpoint reached!", "#54d6a0");
    });

    // Task Marker at the end (requires pressing E)
    this.taskMarker = this.add.rectangle(2280, 405, 36, 55, 0xf6b84a).setDepth(3);
    this.physics.add.existing(this.taskMarker, true);
    this.taskPrompt = this.add
      .text(2280, 355, "[E] Submit Task", {
        fontFamily: "DM Mono, monospace",
        fontSize: "12px",
        color: "#f6b84a",
        backgroundColor: "#0b1220",
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(10)
      .setVisible(false);

    // Controls
    this.keys = this.input.keyboard.addKeys({
      interact: Phaser.Input.Keyboard.KeyCodes.E,
      restart: Phaser.Input.Keyboard.KeyCodes.R,
    });

    // Camera
    this.cameras.main.startFollow(this.player.sprite, true, 0.08, 0.08);
    this.cameras.main.setDeadzone(260, 150);

    // HUD
    this.add
      .text(22, 18, "STAGE 1 · THE STARTING TRAP", {
        fontFamily: "Arial",
        fontSize: "15px",
        color: "#dce6f5",
        fontStyle: "bold",
      })
      .setScrollFactor(0)
      .setDepth(10);
    this.add
      .text(22, 42, "Reach the gold task marker & press [E]", {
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

    // Timer & State
    this.ended = false;
    this.timer = new Timer(this, 60);
    this.timer.start();

    this.game.events.off("timer-expired", this.onTimerExpired, this);
    this.game.events.on("timer-expired", this.onTimerExpired, this);
    this.game.events.emit("level-start", { stage: 1, name: "The Starting Trap" });
  }

  drawBackground() {
    const bg = this.add.graphics();
    bg.fillStyle(0x1d3049, 1).fillRect(0, 0, this.levelWidth, 540);
    bg.fillStyle(0x263c58, 0.7);
    for (let x = 40; x < this.levelWidth; x += 180) {
      bg.fillCircle(x, 105 + (x % 3) * 13, 2);
      bg.fillCircle(x + 65, 185, 1.5);
    }
    bg.fillStyle(0x20334d, 1).fillRect(0, 480, this.levelWidth, 60);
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
    this.cameras.main.shake(150, 0.008);
    this.player.respawn();
    this.showToast("Watch your step!", "#ff9f43");
  }

  onTimerExpired() {
    if (this.ended) return;
    this.ended = true;
    this.player.freeze();
    this.game.events.emit("level-failed", { reason: "Time's up! You missed the deadline." });
  }

  completeLevel() {
    if (this.ended) return;
    this.ended = true;
    this.timer.pause();
    this.player.freeze();
    this.game.events.emit("level-complete", {
      remaining: this.timer.remaining,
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

