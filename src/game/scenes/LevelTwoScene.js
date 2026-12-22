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

export default class LevelTwoScene extends Phaser.Scene {
  constructor() {
    super("LevelTwoScene");
    this.levelWidth = 2600;
  }

  create() {
    this.physics.world.setBounds(0, 0, this.levelWidth, 540);
    this.cameras.main.setBounds(0, 0, this.levelWidth, 540);

    this.drawBackground();
    drawHazardGround(this, this.levelWidth);
    this.platforms = this.physics.add.staticGroup();

    // Start platform
    this.addPlatform(0, 460, 340, 36);
    drawLantern(this, 160, 460);
    // Split route: tempting upper "SHORTCUT?" vs main lower route
    this.addPlatform(410, 430, 170, 26);
    // Fake upper shortcut (leads to a -6s notification trap & dead end)
    this.addPlatform(460, 290, 180, 22);
    this.add
      .text(550, 255, "SHORTCUT?", {
        fontFamily: "DM Mono, monospace",
        fontSize: "10px",
        color: "#ff9f43",
      })
      .setOrigin(0.5);

    // Main route platforms
    this.addPlatform(670, 440, 190, 26);
    this.addPlatform(1180, 390, 200, 26); // Checkpoint platform
    this.addPlatform(1720, 420, 200, 26);
    this.addPlatform(2280, 460, 320, 36); // Finish platform
    drawLantern(this, 2360, 460);

    this.player = new Player(this, 80, 390);
    this.physics.add.collider(this.player.sprite, this.platforms);

    // Moving platforms bridging wide gaps
    createMovingPlatform(this, 900, 410, 130, 22, 160, 0, 1800, this.player.sprite);
    createMovingPlatform(this, 1960, 410, 130, 22, 180, -40, 1600, this.player.sprite);

    // Crumbling platform after checkpoint
    createCrumblePlatform(this, 1460, 390, 170, 24, this.player.sprite);

    // Notification / Distraction trap on the fake shortcut (-6s)
    const fakeTrap = createSnoozeTrap(this, 550, 268, 6, (penalty) => {
      this.timer.deduct(penalty);
      Sound.trap();
      this.showToast(`Distracted! -${penalty}s`, "#e05252");
    });
    this.physics.add.overlap(this.player.sprite, fakeTrap.box, fakeTrap.trigger);

    // Timed pulsing hazard on the main route
    createTimedHazard(this, 730, 428, 70, 12, 1400, 1200, () => {
      this.handleHazardHit();
    });

    // Static hazard near the end
    const endHazard = createHazardZone(this, 1780, 408, 75, 12);
    this.physics.add.overlap(this.player.sprite, endHazard.zone, () => {
      this.handleHazardHit();
    });

    // Strategic checkpoint midway
    this.checkpointReached = false;
    this.checkpoint = this.add.rectangle(1260, 360, 14, 56, 0x54d6a0).setDepth(3);
    this.physics.add.existing(this.checkpoint, true);
    this.physics.add.overlap(this.player.sprite, this.checkpoint, () => {
      if (this.checkpointReached) return;
      this.checkpointReached = true;
      this.checkpoint.setFillStyle(0xf6b84a);
      this.player.setCheckpoint(1260, 330);
      Sound.checkpoint();
      this.showToast("Checkpoint reached!", "#54d6a0");
    });

    // Task Marker
    this.taskMarker = this.add.rectangle(2460, 405, 36, 55, 0xf6b84a).setDepth(3);
    this.physics.add.existing(this.taskMarker, true);
    this.taskPrompt = this.add
      .text(2460, 355, "[E] Submit Task", {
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
      .text(22, 18, "STAGE 2 · DISTRACTION ZONE", {
        fontFamily: "Arial",
        fontSize: "15px",
        color: "#dce6f5",
        fontStyle: "bold",
      })
      .setScrollFactor(0)
      .setDepth(10);
    this.add
      .text(22, 42, "Ignore fake shortcuts · Watch timed hazards", {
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
    this.game.events.emit("level-start", { stage: 2, name: "Distraction Zone" });
  }

  drawBackground() {
    const bg = this.add.graphics();
    bg.fillStyle(0x1a263e, 1).fillRect(0, 0, this.levelWidth, 540);
    bg.fillStyle(0x2a3d5f, 0.65);
    for (let x = 60; x < this.levelWidth; x += 200) {
      bg.fillRoundedRect(x, 90 + (x % 3) * 20, 38, 18, 6);
    }
    bg.fillStyle(0x20304a, 1).fillRect(0, 480, this.levelWidth, 60);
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
    this.showToast("Distraction hit!", "#ff9f43");
  }

  onTimerExpired() {
    if (this.ended) return;
    this.ended = true;
    Sound.trap();
    this.player.freeze();
    this.game.events.emit("level-failed", { reason: "Time's up! Distractions cost you the deadline." });
  }

  completeLevel() {
    if (this.ended) return;
    this.ended = true;
    this.timer.pause();
    this.player.freeze();
    Sound.complete();
    this.cameras.main.flash(250, 246, 184, 74);
    this.tweens.add({
      targets: this.taskMarker,
      scaleX: 1.35,
      scaleY: 1.35,
      duration: 280,
      yoyo: true,
      onComplete: () => {
        this.game.events.emit("level-complete", {
          stage: 2,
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

