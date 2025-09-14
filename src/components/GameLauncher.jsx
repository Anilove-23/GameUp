import React from "react";

const games = [
  
  { id: "mathmatch", name: "Math Match", description: "Match numbers to reach the target sum.", thumbnail: "/mathmatch.png" },
  { id: "physicsdrop", name: "Physics Drop", description: "Drop balls to hit the target.", thumbnail: "/physics.png" }
  

,
  {
    id: "comingsoon",
    name: "🚧 Coming Soon",
    description: "Another fun STEM game will be here!",
    thumbnail: "/placeholder.png",
  },
];

export default function GameLauncher({ onSelectGame }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "20px",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "24px",
          width: "100%",
          maxWidth: "800px", // keeps cards in the center
        }}
      >
        {games.map((game) => (
          <div
            key={game.id}
            style={{
              border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: "16px",
              padding: "16px",
              textAlign: "center",
              cursor: game.id !== "comingsoon" ? "pointer" : "not-allowed",
              background: "rgba(255,255,255,0.05)",
              transition: "all 0.3s ease",
            }}
            onClick={() =>
              game.id !== "comingsoon" ? onSelectGame(game.id) : null
            }
            onMouseOver={(e) => {
              if (game.id !== "comingsoon")
                e.currentTarget.style.boxShadow =
                  "0 6px 18px rgba(0,0,0,0.4)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            {game.thumbnail && (
              <img
                src={game.thumbnail}
                alt={game.name}
                style={{
                  width: "100%",
                  height: "140px",
                  objectFit: "cover",
                  borderRadius: "12px",
                  marginBottom: "12px",
                }}
              />
            )}
            <h3 style={{ margin: "8px 0", color: "#00e676" }}>{game.name}</h3>
            <p style={{ fontSize: "14px", opacity: 0.7 }}>{game.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
