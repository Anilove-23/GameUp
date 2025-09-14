// MathMatch.jsx
import React, { useEffect, useRef } from "react";
import Phaser from "phaser";
import PouchDB from "pouchdb-browser";

const db = new PouchDB("edu_mvp_local");

const saveProgress = async (gameId, studentId, level, score) => {
  const id = `${gameId}_${studentId}_progress`;
  const existing = await db.get(id).catch(() => null);
  const doc = {
    _id: id,
    gameId,
    studentId,
    level,
    score,
    updated: Date.now(),
    ...(existing ? { _rev: existing._rev } : {}),
  };
  await db.put(doc);
};

export default function MathMatch({ onScore, onExit, studentId = "student_1" }) {
  const containerRef = useRef(null);
  const gameRef = useRef(null);

  const startPhaserGame = (startingLevel = 1) => {
    class MatchScene extends Phaser.Scene {
      constructor() {
        super("MatchScene");
        this.score = 0;
        this.round = startingLevel;
        this.selected = [];
        this.roundElements = [];
      }

      create() {
        this.createUI();
        this.startRound();
      }

      createUI() {
        // Exit button
        this.exitBtn = this.add
          .text(this.scale.width - 20, 20, "❌ Exit", {
            fontSize: "22px",
            fill: "#fff",
            backgroundColor: "#ff1744",
            padding: { x: 12, y: 6 },
          })
          .setOrigin(1, 0)
          .setInteractive({ useHandCursor: true })
          .on("pointerover", () => this.exitBtn.setStyle({ backgroundColor: "#ff5252" }))
          .on("pointerout", () => this.exitBtn.setStyle({ backgroundColor: "#ff1744" }))
          .on("pointerdown", () => onExit && onExit(this.score));

        // Score display
        this.scoreText = this.add
          .text(this.scale.width / 2, 40, `Score: ${this.score}`, {
            fontSize: "28px",
            fill: "#00bcd4",
            fontStyle: "bold",
          })
          .setOrigin(0.5);

        this.roundText = this.add
          .text(this.scale.width / 2, 80, `Round: ${this.round}`, {
            fontSize: "28px",
            fill: "#00e676",
            fontStyle: "bold",
          })
          .setOrigin(0.5);

        this.roundElements.push(this.scoreText, this.roundText);
      }

      startRound() {
        // destroy previous round elements
        this.roundElements.forEach(el => el.destroy());
        this.roundElements = [];

        this.roundText = this.add
          .text(this.scale.width / 2, 80, `Round: ${this.round}`, {
            fontSize: "28px",
            fill: "#00e676",
            fontStyle: "bold",
          })
          .setOrigin(0.5);

        const baseMax = 15;
        const increment = 5;
        this.currentTarget = Phaser.Math.Between(5, baseMax + (this.round - 1) * increment);

        this.targetText = this.add
          .text(this.scale.width / 2, 130, `Target Sum: ${this.currentTarget}`, {
            fontSize: "26px",
            fill: "#ffeb3b",
            fontStyle: "bold",
          })
          .setOrigin(0.5);

        this.roundElements.push(this.roundText, this.targetText, this.scoreText);

        // Generate numbers for buttons
        const numbers = [];
        const a1 = Phaser.Math.Between(1, this.currentTarget - 1);
        const b1 = this.currentTarget - a1;
        const a2 = Phaser.Math.Between(1, this.currentTarget - 1);
        const b2 = this.currentTarget - a2;
        numbers.push(a1, b1, a2, b2);

        const totalButtons = Math.min(8 + this.round * 2, 20);
        while (numbers.length < totalButtons) numbers.push(Phaser.Math.Between(1, this.currentTarget - 1));
        Phaser.Utils.Array.Shuffle(numbers);

        // layout buttons in grid
        const cols = 4;
        const spacingX = Math.min(this.scale.width / (cols + 1), 160);
        const spacingY = 120;
        const startX = this.scale.width / 2 - ((cols - 1) * spacingX) / 2;
        const startY = 200;

        numbers.forEach((num, idx) => {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const btn = this.add
            .text(startX + col * spacingX, startY + row * spacingY, num, {
              fontSize: "36px",
              backgroundColor: "#444",
              color: "#fff",
              padding: { x: 24, y: 16 },
              fontStyle: "bold",
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
            .on("pointerover", () => btn.setStyle({ backgroundColor: "#666" }))
            .on("pointerout", () => btn.setStyle({ backgroundColor: "#444" }))
            .on("pointerdown", () => this.selectNumber(num, btn));

          btn.numValue = num;
          this.roundElements.push(btn);
        });
      }

      async selectNumber(num, btn) {
        if (this.selected.some(s => s.btn === btn)) return;

        this.selected.push({ num, btn });
        btn.setStyle({ backgroundColor: "#00e676" });

        if (this.selected.length === 2) {
          const [a, b] = this.selected;

          if (a.num + b.num === this.currentTarget) {
            this.score += 10;

            this.tweens.add({
              targets: [a.btn, b.btn],
              scale: 1.5,
              alpha: 0,
              duration: 300,
              ease: "Power2",
              onComplete: async () => {
                if (a.btn && a.btn.destroy) a.btn.destroy();
                if (b.btn && b.btn.destroy) b.btn.destroy();
                this.round++;
                await saveProgress("mathmatch", studentId, this.round, this.score);
                if (onScore) onScore(this.score);
                this.startRound();
              },
            });

            this.tweens.add({
              targets: this.scoreText,
              scale: 1.5,
              duration: 200,
              yoyo: true,
            });
          } else {
            a.btn.setStyle({ backgroundColor: "#e53935" });
            b.btn.setStyle({ backgroundColor: "#e53935" });

            this.time.delayedCall(500, () => {
              if (a.btn && a.btn.setStyle) a.btn.setStyle({ backgroundColor: "#444" });
              if (b.btn && b.btn.setStyle) b.btn.setStyle({ backgroundColor: "#444" });
            });
          }

          this.selected = [];
        }
      }
    }

    const parent = containerRef.current;
    if (!parent) return;

    const { width, height } = parent.getBoundingClientRect();

    const config = {
      type: Phaser.AUTO,
      width,
      height,
      backgroundColor: "#1d1d1d",
      scene: MatchScene,
      parent,
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
    };

    if (gameRef.current) gameRef.current.destroy(true);
    gameRef.current = new Phaser.Game(config);
  };

  useEffect(() => {
    db.get(`mathmatch_${studentId}_progress`)
      .then(doc => startPhaserGame(doc.level || 1))
      .catch(() => startPhaserGame(1));

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [studentId]);

  return <div ref={containerRef} style={{ width: "100%", height: "100%" }} />;
}
