import { Sound } from "../systems/Sound.js";

export function createHazardZone(scene, x, y, w, h, onHit) {
  const zone = scene.add.rectangle(x + w / 2, y + h / 2, w, h, 0xe05252, 0.9);
  scene.physics.add.existing(zone, true);

  // Warning stripes accent
  scene.add.rectangle(x + w / 2, y + 3, w, 4, 0xff9f43).setDepth(2);

  return { zone, onHit };
}

export function createSnoozeTrap(scene, x, y, penaltySeconds, onTrigger) {
  const box = scene.add.rectangle(x, y, 44, 34, 0x2a3b55).setDepth(3);
  box.setStrokeStyle(2, 0xff9f43);
  scene.physics.add.existing(box, true);

  const label = scene.add
    .text(x, y - 28, "SNOOZE", {
      fontFamily: "DM Mono, monospace",
      fontSize: "10px",
      color: "#ff9f43",
      fontStyle: "bold",
    })
    .setOrigin(0.5)
    .setDepth(4);

  let used = false;
  const trigger = () => {
    if (used) return;
    used = true;
    box.setFillStyle(0x1b2638);
    box.setStrokeStyle(2, 0x4f627d);
    label.setText(`-${penaltySeconds}s!`);
    label.setColor("#e05252");
    onTrigger(penaltySeconds);
  };

  return { box, trigger };
}

export function createCrumblePlatform(scene, x, y, w, h, playerSprite) {
  const plat = scene.add.rectangle(x + w / 2, y + h / 2, w, h, 0x465b78);
  scene.physics.add.existing(plat, true);
  const topBar = scene.add.rectangle(x + w / 2, y, w, 5, 0xff9f43).setDepth(1);

  let triggered = false;

  scene.physics.add.collider(playerSprite, plat, () => {
    if (triggered || !playerSprite.body.blocked.down) return;
    triggered = true;
    Sound.crumble();

    // Visual warning shake before dropping
    scene.tweens.add({
      targets: [plat, topBar],
      x: "+=3",
      duration: 60,
      yoyo: true,
      repeat: 5,
      onComplete: () => {
        plat.body.enable = false;
        plat.setAlpha(0.2);
        topBar.setAlpha(0.2);

        scene.time.delayedCall(2200, () => {
          plat.body.enable = true;
          plat.setAlpha(1);
          topBar.setAlpha(1);
          triggered = false;
        });
      },
    });
  });

  return plat;
}


export function createMovingPlatform(scene, x, y, w, h, dx, dy, durationMs, playerSprite) {
  const plat = scene.add.rectangle(x + w / 2, y + h / 2, w, h, 0x3a5273);
  scene.physics.add.existing(plat);
  plat.body.setAllowGravity(false);
  plat.body.setImmovable(true);

  const topBar = scene.add.rectangle(x + w / 2, y, w, 5, 0x54d6a0).setDepth(1);

  let prevX = plat.x;
  scene.tweens.add({
    targets: [plat, topBar],
    x: `+=${dx}`,
    y: `+=${dy}`,
    duration: durationMs,
    yoyo: true,
    repeat: -1,
    ease: "Sine.easeInOut",
    onUpdate: () => {
      const deltaX = plat.x - prevX;
      prevX = plat.x;
      if (playerSprite.body.touching.down && plat.body.touching.up) {
        playerSprite.x += deltaX;
      }
    },
  });

  scene.physics.add.collider(playerSprite, plat);
  return plat;
}

export function createTimedHazard(scene, x, y, w, h, activeMs, idleMs, onHit) {
  const zone = scene.add.rectangle(x + w / 2, y + h / 2, w, h, 0xe05252, 0.9).setDepth(2);
  scene.physics.add.existing(zone, true);
  let active = true;

  const toggle = () => {
    active = !active;
    zone.body.enable = active;
    zone.setAlpha(active ? 0.9 : 0.18);
    scene.time.delayedCall(active ? activeMs : idleMs, toggle);
  };
  scene.time.delayedCall(activeMs, toggle);

  scene.physics.add.overlap(scene.player.sprite, zone, () => {
    if (active) onHit();
  });

  return zone;
}
