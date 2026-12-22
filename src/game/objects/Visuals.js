export function drawSciFiBackground(scene, levelWidth) {
  // Far Layer: Deep Sci-Fi Slate vertical gradient + chamber bulkheads
  const far = scene.add.graphics().setDepth(-3).setScrollFactor(0.25);
  far.fillGradientStyle(0x0b111c, 0x0b111c, 0x141d2b, 0x141d2b, 1);
  far.fillRect(0, 0, levelWidth, 540);

  far.lineStyle(2, 0x1e2c42, 0.6);
  for (let x = 0; x < levelWidth; x += 240) {
    far.strokeRect(x, 20, 220, 500);
    far.fillStyle(0x38e8ff, 0.14);
    far.fillRoundedRect(x + 40, 32, 140, 4, 2);
  }

  // Mid Layer: Holographic architectural grid + volumetric god-rays
  const mid = scene.add.graphics().setDepth(-2).setScrollFactor(0.55);
  mid.lineStyle(1, 0x1a8cff, 0.1);
  for (let x = 0; x < levelWidth; x += 100) {
    mid.lineBetween(x, 0, x, 540);
  }
  for (let y = 0; y < 540; y += 90) {
    mid.lineBetween(0, y, levelWidth, y);
  }
  for (let x = 140; x < levelWidth; x += 380) {
    mid.fillStyle(0x38e8ff, 0.045);
    mid.fillTriangle(x, 0, x + 70, 0, x + 190, 540);
  }

  // Atmospheric Layer: Drifting zero-g dust motes & anti-gravity arrow holograms
  for (let i = 0; i < 24; i++) {
    const mx = (i * 137) % levelWidth;
    const my = 60 + ((i * 73) % 400);
    const mote = scene.add.circle(mx, my, 1.8, 0x38e8ff, 0.35).setDepth(-1);
    scene.tweens.add({
      targets: mote,
      y: my - 26,
      alpha: 0.08,
      duration: 2400 + (i % 5) * 400,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }
}

export function drawHazardGround(scene, levelWidth) {
  const g = scene.add.graphics().setDepth(4);
  g.fillStyle(0xe62e2d, 0.92);
  g.fillRoundedRect(0, 512, levelWidth, 32, { tl: 10, tr: 10, bl: 0, br: 0 });
  g.fillStyle(0xff6b00, 0.95);
  g.fillRoundedRect(0, 512, levelWidth, 5, 2);
  g.fillStyle(0xfff3d1, 0.45);
  g.fillRoundedRect(0, 513, levelWidth, 2, 1);

  scene.tweens.add({
    targets: g,
    alpha: 0.82,
    duration: 600,
    yoyo: true,
    repeat: -1,
    ease: "Sine.easeInOut",
  });
}

export function isTouchingGround(playerSprite) {
  return playerSprite.y + 24 >= 512;
}

export function addStyledPlatform(scene, platforms, x, y, w, h) {
  const p = scene.add.rectangle(x + w / 2, y + h / 2, w, h, 0x141d2b, 0);
  scene.physics.add.existing(p, true);
  platforms.add(p);

  const g = scene.add.graphics().setDepth(1);
  // Dark brushed-metal rounded body
  g.fillStyle(0x1b263b, 1);
  g.fillRoundedRect(x, y, w, h, 8);
  // Electric Azure bevel
  g.lineStyle(2, 0x1a8cff, 0.9);
  g.strokeRoundedRect(x, y, w, h, 8);
  // Luminous Neon Cyan top light-bar
  g.fillStyle(0x38e8ff, 0.95);
  g.fillRoundedRect(x + 4, y + 2, Math.max(8, w - 8), 4, 2);
  g.fillStyle(0xffffff, 0.45);
  g.fillRoundedRect(x + 8, y + 3, Math.max(4, w - 16), 2, 1);
  // Subtle anti-gravity thrusters underneath
  g.fillStyle(0x1a8cff, 0.35);
  g.fillRoundedRect(x + 12, y + h, Math.min(24, w * 0.2), 4, 2);
  if (w > 100) {
    g.fillRoundedRect(x + w - 36, y + h, 24, 4, 2);
  }

  return p;
}

export function drawLantern(scene, x, y) {
  const g = scene.add.graphics().setDepth(1);
  g.fillStyle(0x1a8cff, 0.8);
  g.fillRoundedRect(x - 2, y - 28, 4, 28, 2);
  const glow = scene.add.circle(x, y - 32, 18, 0x38e8ff, 0.25).setDepth(1);
  scene.add.circle(x, y - 32, 6, 0x38e8ff, 0.95).setDepth(2);
  scene.add.circle(x - 2, y - 34, 2, 0xffffff, 0.9).setDepth(3);
  scene.tweens.add({
    targets: glow,
    scaleX: 1.4,
    scaleY: 1.4,
    alpha: 0.08,
    duration: 1100,
    yoyo: true,
    repeat: -1,
  });
}
