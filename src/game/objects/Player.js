import Phaser from "phaser";
import { Sound } from "../systems/Sound.js";

export default class Player {
  constructor(scene, x, y) {
    this.scene = scene;
    this.moveSpeed = 260;
    this.jumpSpeed = 570;
    this.spawnX = x;
    this.spawnY = y;
    this.wasGrounded = false;
    this.scaleX = 1;
    this.scaleY = 1;

    // Multi-segment physics scarf
    this.scarf = Array.from({ length: 4 }, () => ({ x, y: y - 4 }));
    // Kinetic afterimage trail
    this.trail = [];

    this.sprite = scene.add.rectangle(x, y, 26, 48, 0xffffff, 0);
    scene.physics.add.existing(this.sprite);
    this.sprite.body.setCollideWorldBounds(true);
    this.sprite.body.setMaxVelocity(420, 900);

    this.art = scene.add.graphics().setDepth(5);

    this.cursors = scene.input.keyboard.createCursorKeys();
    this.keys = scene.input.keyboard.addKeys({
      leftA: Phaser.Input.Keyboard.KeyCodes.A,
      rightD: Phaser.Input.Keyboard.KeyCodes.D,
      upW: Phaser.Input.Keyboard.KeyCodes.W,
      downS: Phaser.Input.Keyboard.KeyCodes.S,
    });
  }

  setCheckpoint(x, y) {
    this.spawnX = x;
    this.spawnY = y;
  }

  respawn() {
    this.sprite.setPosition(this.spawnX, this.spawnY);
    this.sprite.body.setVelocity(0, 0);
    this.scarf.forEach((n) => {
      n.x = this.spawnX;
      n.y = this.spawnY - 4;
    });
    this.trail = [];
  }

  freeze() {
    this.sprite.body.setVelocity(0, 0);
  }

  update() {
    const b = this.sprite.body;
    const left = this.cursors.left.isDown || this.keys.leftA.isDown;
    const right = this.cursors.right.isDown || this.keys.rightD.isDown;

    if (left) {
      b.setVelocityX(-this.moveSpeed);
      if (b.blocked.down) Sound.step();
    } else if (right) {
      b.setVelocityX(this.moveSpeed);
      if (b.blocked.down) Sound.step();
    } else {
      b.setVelocityX(0);
    }

    if (b.blocked.down && !this.wasGrounded && b.velocity.y >= 0) {
      Sound.land();
      this.scaleX = 1.28;
      this.scaleY = 0.76;
    }
    this.wasGrounded = b.blocked.down;

    const jumpPressed =
      Phaser.Input.Keyboard.JustDown(this.cursors.space) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.keys.upW);

    if (jumpPressed && b.blocked.down) {
      b.setVelocityY(-this.jumpSpeed);
      this.scaleX = 0.78;
      this.scaleY = 1.26;
      Sound.jump();
    }

    if ((this.cursors.down.isDown || this.keys.downS.isDown) && !b.blocked.down) {
      b.setVelocityY(Math.max(b.velocity.y, 480));
    }

    // Smoothly recover squash & stretch
    this.scaleX += (1 - this.scaleX) * 0.2;
    this.scaleY += (1 - this.scaleY) * 0.2;

    this.updateScarf(b.velocity.x);
    this.updateTrail(b.velocity.x, b.velocity.y);
    this.drawStickman(b.velocity.x, b.blocked.down);
  }

  updateScarf(vx) {
    const neckX = this.sprite.x;
    const neckY = this.sprite.y - 4;
    this.scarf[0].x = neckX;
    this.scarf[0].y = neckY;
    const wind = vx > 10 ? -6 : vx < -10 ? 6 : 0;
    for (let i = 1; i < this.scarf.length; i++) {
      const prev = this.scarf[i - 1];
      const curr = this.scarf[i];
      curr.x += (prev.x + wind - curr.x) * 0.35;
      curr.y += (prev.y + 3 - curr.y) * 0.35;
    }
  }

  updateTrail(vx, vy) {
    if (Math.abs(vx) > 160 || Math.abs(vy) > 260) {
      this.trail.push({ x: this.sprite.x, y: this.sprite.y, alpha: 0.38 });
      if (this.trail.length > 6) this.trail.shift();
    } else if (this.trail.length > 0) {
      this.trail.shift();
    }
    this.trail.forEach((t) => {
      t.alpha *= 0.78;
    });
  }

  drawStickman(vx, grounded) {
    const x = this.sprite.x;
    const y = this.sprite.y;
    const g = this.art;
    const moving = Math.abs(vx) > 10;
    const dir = vx < -10 ? -1 : vx > 10 ? 1 : 0;
    const stride = moving && grounded ? Math.sin(this.scene.time.now * 0.016) * 7 : 0;
    const lean = dir * 2.5;
    const sy = this.scaleY;
    const sx = this.scaleX;

    g.clear();

    // Kinetic cyan afterimage silhouettes
    for (const t of this.trail) {
      g.lineStyle(5, 0x38e8ff, t.alpha);
      g.strokeCircle(t.x, t.y - 15 * sy, 8);
      g.lineBetween(t.x, t.y - 5 * sy, t.x, t.y + 17 * sy);
    }

    // Physics scarf
    g.lineStyle(4, 0x38e8ff, 0.9);
    for (let i = 0; i < this.scarf.length - 1; i++) {
      g.lineBetween(
        this.scarf[i].x,
        this.scarf[i].y,
        this.scarf[i + 1].x,
        this.scarf[i + 1].y
      );
    }

    // Outer neon cyan rim-glow
    g.lineStyle(8, 0x38e8ff, 0.32);
    g.strokeCircle(x + lean, y - 15 * sy, 9 * sx);
    g.lineBetween(x + lean * 0.5, y - 5 * sy, x, y + 17 * sy);

    // Glossy Electric Azure body
    g.lineStyle(5, 0x1a8cff, 1);
    g.strokeCircle(x + lean, y - 15 * sy, 9 * sx);
    g.lineBetween(x + lean * 0.5, y - 5 * sy, x, y + 17 * sy);
    g.lineBetween(
      x + lean * 0.3,
      y + 2 * sy,
      x - (12 + stride * 0.6) * sx,
      y + (grounded ? 12 : 4) * sy
    );
    g.lineBetween(
      x + lean * 0.3,
      y + 2 * sy,
      x + (12 + stride * 0.6) * sx,
      y + (grounded ? 12 : 4) * sy
    );
    g.lineBetween(x, y + 17 * sy, x - (10 - stride) * sx, y + (grounded ? 31 : 27) * sy);
    g.lineBetween(x, y + 17 * sy, x + (10 - stride) * sx, y + (grounded ? 31 : 27) * sy);

    // Specular highlight + expressive visor eyes
    g.fillStyle(0xffffff, 0.9);
    g.fillCircle(x + lean - 2, y - 18 * sy, 2.5);
    g.fillStyle(0x38e8ff, 1);
    g.fillCircle(x + lean + (dir < 0 ? -3 : 3), y - 14 * sy, 2.2);
  }
}
