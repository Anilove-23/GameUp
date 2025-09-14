import React, { useEffect, useRef } from "react";
import Phaser from "phaser";
import saveScore from "../../lib/offlineSync";

const MathMatch = ({ onScore }) => {
  const gameRef = useRef(null);

  useEffect(() => {
    class MatchScene extends Phaser.Scene {
      constructor() {
        super("MatchScene");
        this.score = 0;
        this.round = 1;
        this.target = Phaser.Math.Between(5, 15); // random target for first round
        this.selected = [];
      }

      create() {
        this.startRound();
      }

      startRound() {
        this.selected = [];
        this.add.text(20, 20, `Round ${this.round} - Make pairs = ${this.target}`, {
          fontSize: "20px",
          fill: "#fff",
        });

        // Generate numbers (ensure at least one correct pair exists)
        const numbers = [];
        for (let i = 0; i < 8; i++) {
          numbers.push(Phaser.Math.Between(1, Math.max(2, this.target - 1)));
        }

        // Add UI buttons
        numbers.forEach((num, i) => {
          const x = 150 + (i % 4) * 150;
          const y = 150 + Math.floor(i / 4) * 150;

          const btn = this.add
            .text(x, y, num, {
              fontSize: "32px",
              backgroundColor: "#222",
              padding: { x: 10, y: 5 },
            })
            .setInteractive()
            .on("pointerdown", () => this.selectNumber(num, btn));

          btn.numValue = num;
        });
      }

      selectNumber(num, btn) {
        this.selected.push({ num, btn });
        btn.setBackgroundColor("#555");

        if (this.selected.length === 2) {
          const [a, b] = this.selected;

          if (a.num + b.num === this.target) {
            this.score += 10;
            a.btn.destroy();
            b.btn.destroy();
          } else {
            a.btn.setBackgroundColor("#222");
            b.btn.setBackgroundColor("#222");
          }

          this.selected = [];

          // Check remaining
          const remaining = this.children.list.filter(
            (c) => c.numValue !== undefined
          ).length;

          if (remaining === 0) {
            this.nextRound();
          }
        }
      }

      nextRound() {
        this.round += 1;
        this.target = Phaser.Math.Between(5, 15); // new random target each round

        this.add.text(
          window.innerWidth / 2 - 100,
          window.innerHeight / 2,
          `Next Round! Target = ${this.target}`,
          { fontSize: "24px", fill: "#ff0" }
        );

        setTimeout(() => {
          this.scene.restart({
            score: this.score,
            round: this.round,
            target: this.target,
          });
        }, 1500);
      }

      init(data) {
        if (data.score !== undefined) this.score = data.score;
        if (data.round !== undefined) this.round = data.round;
        if (data.target !== undefined) this.target = data.target;
      }

      endGame() {
        this.add.text(
          window.innerWidth / 2 - 60,
          window.innerHeight / 2,
          `Final Score: ${this.score}`,
          { fontSize: "28px", fill: "#0f0" }
        );

        saveScore(this.score);
        if (onScore) onScore(this.score);

        setTimeout(() => {
          if (gameRef.current) {
            gameRef.current.destroy(true);
            gameRef.current = null;
          }
        }, 2000);
      }
    }

    gameRef.current = new Phaser.Game({
      type: Phaser.AUTO,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1d1d1d",
      scene: MatchScene,
      parent: "phaser-mathmatch-container",
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
    });

    const handleResize = () => {
      if (gameRef.current) {
        gameRef.current.scale.resize(window.innerWidth, window.innerHeight);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [onScore]);

  return (
    <div
      id="phaser-mathmatch-container"
      style={{ width: "100%", height: "100%" }}
    />
  );
};

export default MathMatch;
