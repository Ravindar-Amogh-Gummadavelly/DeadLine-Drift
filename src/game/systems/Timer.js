export default class Timer {
  constructor(scene, durationSeconds = 60) {
    this.scene = scene;
    this.duration = durationSeconds;
    this.remaining = durationSeconds;
    this.running = false;
    this.expired = false;
    this.lastEmit = -1;
  }

  start() {
    this.running = true;
    this.expired = false;
    this.emitUpdate(true);
  }

  pause() {
    this.running = false;
  }

  reset(durationSeconds = this.duration) {
    this.duration = durationSeconds;
    this.remaining = durationSeconds;
    this.running = false;
    this.expired = false;
    this.lastEmit = -1;
    this.emitUpdate(true);
  }

  deduct(seconds) {
    if (!this.running || this.expired) return;
    this.remaining = Math.max(0, this.remaining - seconds);
    this.emitUpdate(true);
    if (this.remaining <= 0) {
      this.triggerExpire();
    }
  }

  update(deltaMs) {
    if (!this.running || this.expired) return;
    this.remaining = Math.max(0, this.remaining - deltaMs / 1000);
    this.emitUpdate(false);
    if (this.remaining <= 0) {
      this.triggerExpire();
    }
  }

  emitUpdate(force) {
    const tenths = Math.ceil(this.remaining * 10);
    if (force || tenths !== this.lastEmit) {
      this.lastEmit = tenths;
      this.scene.game.events.emit("timer-update", this.remaining);
    }
  }

  triggerExpire() {
    this.running = false;
    this.expired = true;
    this.scene.game.events.emit("timer-expired");
  }
}

