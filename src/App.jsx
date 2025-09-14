import React, { useState } from "react";
import PouchDB from "pouchdb-browser";
import MathMatch from "./components/games/MathMatch";
import PhysicsDrop from "./components/games/PhysicsDrop";
import GameLauncher from "./components/GameLauncher";
import { saveScore } from "./lib/offlineSync";

window.PouchDB = PouchDB;

export default function App() {
  const [activeGame, setActiveGame] = useState(null);

  const handleScore = async (score) => {
    console.log("Score from game:", score);
    try {
      await saveScore({
        gameId: activeGame,
        studentId: "student_1",
        score,
        timestamp: Date.now(),
      });
    } catch (e) {
      console.error("Failed to save score", e);
    }
  };

  const renderGame = () => {
    if (activeGame === "mathmatch") {
      return (
        <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <button
            onClick={() => setActiveGame(null)}
            style={{
              position: "absolute",
              top: "20px",
              left: "20px",
              padding: "10px 16px",
              borderRadius: "8px",
              border: "none",
              background: "#ff5252",
              color: "#fff",
              cursor: "pointer",
              fontWeight: "600",
              boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
              transition: "0.3s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = "#ff1744")}
            onMouseOut={(e) => (e.currentTarget.style.background = "#ff5252")}
          >
            ⬅ Back
          </button>
          <div style={{ width: "90%", height: "85%", borderRadius: "16px", overflow: "hidden", boxShadow: "0 8px 25px rgba(0,0,0,0.4)" }}>
            <MathMatch onScore={handleScore} />
          </div>
        </div>
      );
    }

    if (activeGame === "physicsdrop") {
      return (
        <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <button
            onClick={() => setActiveGame(null)}
            style={{
              position: "absolute",
              top: "20px",
              left: "20px",
              padding: "10px 16px",
              borderRadius: "8px",
              border: "none",
              background: "#ff5252",
              color: "#fff",
              cursor: "pointer",
              fontWeight: "600",
              boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
              transition: "0.3s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = "#ff1744")}
            onMouseOut={(e) => (e.currentTarget.style.background = "#ff5252")}
          >
            ⬅ Back
          </button>
          <div style={{ width: "90%", height: "85%", borderRadius: "16px", overflow: "hidden", boxShadow: "0 8px 25px rgba(0,0,0,0.4)" }}>
            <PhysicsDrop onScore={handleScore} />
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div style={{
      width: "100vw",
      height: "100vh",
      background: "linear-gradient(135deg, #1e1e2f, #2d2d44)",
      color: "#f8f8f8",
      fontFamily: "'Poppins', sans-serif",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
      padding: "20px",
    }}>
      {!activeGame && (
        <h1 style={{
          fontSize: "2.5rem",
          marginBottom: "20px",
          color: "#00e676",
          textShadow: "0 0 15px rgba(0, 230, 118, 0.7)",
          textAlign: "center",
        }}>
          🎮 Game Launcher
        </h1>
      )}

      {activeGame ? renderGame() : <GameLauncher onSelectGame={setActiveGame} />}

      {!activeGame && (
        <footer style={{ marginTop: "40px", fontSize: "0.85rem", opacity: 0.6 }}>
          🚀 Built for STEM Learning
        </footer>
      )}
    </div>
  );
}
