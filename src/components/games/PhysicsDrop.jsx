import React, { useEffect, useRef } from "react";
import Phaser from "phaser";
import PouchDB from "pouchdb-browser";

const db = new PouchDB("edu_mvp_local");

const saveProgress = async (gameId, studentId, level, score, lives) => {
  const id = `${gameId}_${studentId}_progress`;
  const existing = await db.get(id).catch(() => null);

  const doc = {
    _id: id,
    gameId,
    studentId,
    level,
    score,
    lives,
    updated: Date.now(),
    ...(existing ? { _rev: existing._rev } : {}),
  };
  await db.put(doc);
};

export default function PhysicsDrop({ onScore, onExit, studentId = "student_1" }) {
  const containerRef = useRef(null);
  const gameRef = useRef(null);

  const startPhaserGame = (startingLevel = 1, startingScore = 0, startingLives = 3) => {
    class DropScene extends Phaser.Scene {
      constructor() {
        super("DropScene");
        this.level = startingLevel;
        this.score = startingScore;
        this.lives = startingLives;
        this.multiplier = 1;
      }

      create() {
        this.physics.world.setBounds(0, 0, this.scale.width, this.scale.height);

        // UI: HUD
        this.scoreText = this.add.text(20, 20, `Score: ${this.score}`, { fontSize: "22px", fill: "#fff" });
        this.levelText = this.add.text(20, 50, `Level: ${this.level}`, { fontSize: "20px", fill: "#00e676" });
        this.livesText = this.add.text(20, 80, `Lives: ❤️ ${this.lives}`, { fontSize: "20px", fill: "#ff5252" });

        // Exit button
        this.exitBtn = this.add.text(this.scale.width - 20, 20, "❌ Exit", {
          fontSize: "22px",
          fill: "#fff",
          backgroundColor: "#ff1744",
          padding: { x: 12, y: 6 },
        })
          .setOrigin(1, 0)
          .setInteractive()
          .on("pointerdown", () => onExit && onExit(this.score));

        // Target Zone
        const targetWidth = Math.max(100 - this.level * 5, 40);
        this.target = this.add.rectangle(this.scale.width / 2, this.scale.height - 40, targetWidth, 20, 0xffeb3b);
        this.physics.add.existing(this.target, true);

        // Moving target at higher levels
        if (this.level > 3) {
          this.tweens.add({
            targets: this.target,
            x: { from: 100, to: this.scale.width - 100 },
            duration: Math.max(2000 - this.level * 100, 800),
            yoyo: true,
            repeat: -1,
            ease: "Sine.inOut",
          });
        }

        // Instructions
        this.infoText = this.add.text(this.scale.width / 2, 120, "Click to drop a ball!", {
          fontSize: "24px",
          color: "#00bcd4",
        }).setOrigin(0.5);

        this.input.on("pointerdown", () => this.dropBall());
      }

      dropBall() {
        const ball = this.add.circle(Phaser.Math.Between(50, this.scale.width - 50), 0, 15, 0x00bcd4);
        this.physics.add.existing(ball);
        ball.body.setBounce(0.6);
        ball.body.setCollideWorldBounds(true);

        // Collision with target
        this.physics.add.collider(ball, this.target, () => {
          this.add.text(ball.x, ball.y - 20, `+${10 * this.multiplier}`, {
            fontSize: "18px",
            fill: "#76ff03",
          }).setOrigin(0.5).setAlpha(1).setDepth(10)
            .setScrollFactor(0)
            .setInteractive()
            .setTint(0x76ff03);

          this.score += 10 * this.multiplier;
          this.multiplier++;
          this.level++;
          saveProgress("physicsdrop", studentId, this.level, this.score, this.lives);

          if (onScore) onScore(this.score, { level: this.level, lives: this.lives });
          this.scene.restart({ level: this.level, score: this.score, lives: this.lives });
        });

        // Miss: ball hits ground
        ball.body.onWorldBounds = true;
        ball.body.world.on("worldbounds", (body) => {
          if (body.gameObject === ball && ball.y >= this.scale.height - 5) {
            this.lives--;
            this.multiplier = 1;

            if (this.lives <= 0) {
              this.scene.start("GameOverScene", { score: this.score });
            } else {
              saveProgress("physicsdrop", studentId, this.level, this.score, this.lives);
              this.scene.restart({ level: this.level, score: this.score, lives: this.lives });
            }
          }
        });
      }
    }

    // Game Over Scene
    class GameOverScene extends Phaser.Scene {
      init(data) {
        this.finalScore = data.score;
      }

      create() {
        this.add.text(this.scale.width / 2, this.scale.height / 2 - 50, "GAME OVER", {
          fontSize: "48px",
          fill: "#ff1744",
        }).setOrigin(0.5);

        this.add.text(this.scale.width / 2, this.scale.height / 2, `Final Score: ${this.finalScore}`, {
          fontSize: "28px",
          fill: "#fff",
        }).setOrigin(0.5);

        const restartBtn = this.add.text(this.scale.width / 2, this.scale.height / 2 + 80, "🔄 Restart", {
          fontSize: "26px",
          fill: "#00e676",
          backgroundColor: "#1d1d1d",
          padding: { x: 16, y: 8 },
        }).setOrigin(0.5).setInteractive();

        restartBtn.on("pointerdown", () => {
          this.scene.start("DropScene", { level: 1, score: 0, lives: 3 });
        });
      }
    }

    const config = {
      type: Phaser.AUTO,
      width: containerRef.current.clientWidth,
      height: containerRef.current.clientHeight,
      backgroundColor: "#1d1d1d",
      physics: { default: "arcade", arcade: { gravity: { y: 400 }, debug: false } },
      scene: [DropScene, GameOverScene],
      parent: containerRef.current,
    };

    if (gameRef.current) gameRef.current.destroy(true);
    gameRef.current = new Phaser.Game(config);
  };

  useEffect(() => {
    db.get("physicsdrop_student_1_progress")
      .then(doc => startPhaserGame(doc.level || 1, doc.score || 0, doc.lives ?? 3))
      .catch(() => startPhaserGame(1, 0, 3));

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []);

  return <div ref={containerRef} style={{ width: "100%", height: "100%" }} />;
}
