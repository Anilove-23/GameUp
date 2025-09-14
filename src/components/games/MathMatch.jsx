import React, { useEffect, useRef } from "react";
import Phaser from "phaser";

const MathMatch = ({ target = 10, onScore }) => {
  const gameRef = useRef(null);

  useEffect(() => {
    class MatchScene extends Phaser.Scene {
      constructor() {
        super("MatchScene");
        this.score = 0;
        this.round = 1;
      }

      create() {
        this.startRound();
      }

      startRound() {
        this.selected = [];

        // Clear old texts/buttons
        this.children.removeAll();

        this.add
          .text(this.scale.width / 2, 30, `Round ${this.round}`, {
            fontSize: "28px",
            fill: "#00e676",
            fontStyle: "bold",
          })
          .setOrigin(0.5);

        this.add
          .text(this.scale.width / 2, 70, `Target Sum = ${target}`, {
            fontSize: "24px",
            fill: "#fff",
          })
          .setOrigin(0.5);

        this.add
          .text(this.scale.width - 120, 30, `Score: ${this.score}`, {
            fontSize: "22px",
            fill: "#ffeb3b",
          })
          .setOrigin(0.5);

        // Generate random numbers
        const numbers = [];
        for (let i = 0; i < 8; i++) {
          numbers.push(Phaser.Math.Between(1, target - 1));
        }

        numbers.forEach((num, i) => {
          const btn = this.add
            .text(
              150 + (i % 4) * 150,
              150 + Math.floor(i / 4) * 120,
              num,
              {
                fontSize: "40px",
                backgroundColor: "#333",
                padding: { x: 16, y: 8 },
                color: "#fff",
              }
            )
            .setInteractive({ useHandCursor: true })
            .on("pointerdown", () => this.selectNumber(num, btn));

          btn.numValue = num;
        });
      }

      selectNumber(num, btn) {
        if (this.selected.some((s) => s.btn === btn)) return;

        this.selected.push({ num, btn });
        btn.setBackgroundColor("#555");

        if (this.selected.length === 2) {
          const [a, b] = this.selected;

          if (a.num + b.num === target) {
            this.score += 10;
            a.btn.destroy();
            b.btn.destroy();
          } else {
            a.btn.setBackgroundColor("#333");
            b.btn.setBackgroundColor("#333");
          }

          this.selected = [];

          const remaining = this.children.list.filter(
            (c) => c.numValue !== undefined
          ).length;

          if (remaining === 0) {
            this.nextRound();
          }
        }
      }

      nextRound() {
        this.round++;

        this.add
          .text(this.scale.width / 2, this.scale.height / 2, "✅ Round Complete!", {
            fontSize: "32px",
            fill: "#0f0",
          })
          .setOrigin(0.5);

        if (onScore) onScore(this.score);

        this.time.delayedCall(1500, () => {
          this.startRound();
        });
      }
    }

    const config = {
      type: Phaser.AUTO,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1d1d1d",
      scene: MatchScene,
      parent: "phaser-mathmatch-container",
    };

    gameRef.current = new Phaser.Game(config);

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [target, onScore]);

  return <div id="phaser-mathmatch-container" style={{ width: "100%", height: "100%" }} />;
};

export default MathMatch;
