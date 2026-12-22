import Phaser from "phaser";
import StageScene from "./scenes/StageScene.js";

export function createGameConfig(parent) {
  return {
    type: Phaser.AUTO,
    parent,
    width: 960,
    height: 540,
    backgroundColor: "#17253a",
    physics: {
      default: "arcade",
      arcade: {
        gravity: { y: 1100 },
        debug: false,
      },
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [StageScene],
  };
}
