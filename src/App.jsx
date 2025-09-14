import React from "react";
import PouchDB from "pouchdb-browser";
import MathMatch from "./components/games/MathMatch";
window.PouchDB = PouchDB;
import { saveScore } from "./lib/offlineSync";

export default function App() {
  const target = 15; // 🔥 change this to any number you want

  const handleScore = async (score) => {
    console.log("Math Match Score:", score);
    await saveScore(score);
  };

  const containerStyle = {
    width: "100vw",
    height: "100vh",
    margin: 0,
    padding: 0,
    background: "linear-gradient(135deg, #1e1e2f, #2d2d44)",
    color: "#f8f8f8",
    fontFamily: "'Poppins', sans-serif",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  };

  return (
    <div style={containerStyle}>
      <h1
        style={{
          fontSize: "3rem",
          marginBottom: "16px",
          color: "#00e676",
          textShadow: "0 0 12px rgba(0, 230, 118, 0.7)",
        }}
      >
        🎮 Math Match
      </h1>

      <p
        style={{
          fontSize: "1.4rem",
          marginBottom: "24px",
          opacity: 0.9,
        }}
      >
        Click two numbers that add up to <strong>{target}</strong>!
      </p>

      <div style={{ width: "100%", height: "100%" }}>
        <MathMatch target={target} onScore={handleScore} />
      </div>
    </div>
  );
}
