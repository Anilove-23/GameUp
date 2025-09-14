import React, { useState, useEffect } from "react";

export default function MathEquationGame({ onExit }) {
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [equation, setEquation] = useState("");
  const [options, setOptions] = useState([]);
  const [answer, setAnswer] = useState(null);

  // Generate equation
  const generateEquation = (lvl) => {
    let a, b, correct, question;
    if (lvl <= 5) {
      // Addition/Subtraction
      a = rand(1, 10 + lvl);
      b = rand(1, 10 + lvl);
      if (Math.random() > 0.5) {
        question = `${a} + ${b}`;
        correct = a + b;
      } else {
        question = `${a} - ${b}`;
        correct = a - b;
      }
    } else if (lvl <= 10) {
      // Multiplication/Division
      a = rand(2, 10);
      b = rand(2, 10);
      if (Math.random() > 0.5) {
        question = `${a} × ${b}`;
        correct = a * b;
      } else {
        question = `${a * b} ÷ ${a}`;
        correct = b;
      }
    } else {
      // Algebra (ax + b = c)
      let x = rand(1, 10);
      a = rand(1, 5);
      b = rand(1, 10);
      let c = a * x + b;
      question = `${a}x + ${b} = ${c}`;
      correct = x;
    }

    const opts = shuffle([correct, correct + rand(1, 5), correct - rand(1, 5)]);
    return { question, correct, opts };
  };

  // Next question
  const nextQuestion = (lvl = level) => {
    const q = generateEquation(lvl);
    setEquation(q.question);
    setAnswer(q.correct);
    setOptions(q.opts);
  };

  // Handle answer click
  const checkAnswer = (opt) => {
    if (opt === answer) {
      setScore(score + 10);
      setLevel(level + 1);
      nextQuestion(level + 1);
    } else {
      const newLives = lives - 1;
      setLives(newLives);
      if (newLives <= 0) {
        alert(`Game Over! Final Score: ${score}`);
        resetGame();
      }
    }
  };

  // Reset game
  const resetGame = () => {
    setLevel(1);
    setScore(0);
    setLives(3);
    nextQuestion(1);
  };

  useEffect(() => {
    nextQuestion(level);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white">
      {/* HUD */}
      <div className="flex justify-between w-full max-w-2xl px-6 mb-8">
        <div>⭐ Score: {score}</div>
        <div>📈 Level: {level}</div>
        <div>❤️ Lives: {lives}</div>
        <button
          onClick={() => onExit && onExit(score)}
          className="bg-red-600 hover:bg-red-700 px-4 py-1 rounded-lg"
        >
          Exit
        </button>
      </div>

      {/* Equation */}
      <h1 className="text-4xl font-bold mb-10">{equation}</h1>

      {/* Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {options.map((opt, i) => (
          <button
            key={i}
            onClick={() => checkAnswer(opt)}
            className="bg-blue-600 hover:bg-blue-700 text-xl px-8 py-4 rounded-2xl shadow-lg transition"
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

// Helpers
function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function shuffle(arr) {
  return arr.sort(() => Math.random() - 0.5);
}
