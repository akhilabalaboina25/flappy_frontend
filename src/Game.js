import React, { useState, useEffect } from "react";
import axios from "axios";

function Game() {

  const [birdPosition, setBirdPosition] = useState(200);
  const [gravity] = useState(3);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  const [pipeLeft, setPipeLeft] = useState(300);
  const [pipeHeight, setPipeHeight] = useState(150);

  const gap = 120;

  const [question, setQuestion] = useState("");
  const [answers, setAnswers] = useState([]);
  const [correctAnswer, setCorrectAnswer] = useState(null);

  // ⭐ AI FEATURE: Difficulty
  const [difficulty, setDifficulty] = useState("easy");

  // ⭐ Update difficulty based on score
  useEffect(() => {
    if (score < 50) setDifficulty("easy");
    else if (score < 100) setDifficulty("medium");
    else setDifficulty("hard");
  }, [score]);


  // ⭐ Generate Question (AI-based)
  const generateQuestion = () => {

    let a, b;

    if (difficulty === "easy") {
      a = Math.floor(Math.random() * 10);
      b = Math.floor(Math.random() * 10);
    } 
    else if (difficulty === "medium") {
      a = Math.floor(Math.random() * 20);
      b = Math.floor(Math.random() * 20);
    } 
    else {
      a = Math.floor(Math.random() * 50);
      b = Math.floor(Math.random() * 50);
    }

    const correct = a + b;
    const wrong = correct + Math.floor(Math.random() * 5) + 1;

    const showCorrectOnTop = Math.random() < 0.5;

    let options = showCorrectOnTop
      ? [correct, wrong]
      : [wrong, correct];

    setQuestion(`${a} + ${b} = ?`);
    setAnswers(options);
    setCorrectAnswer(correct);
  };
const speak = (text) => {
  const msg = new SpeechSynthesisUtterance(text);
  msg.rate = 1;
  msg.pitch = 1.2;
  window.speechSynthesis.speak(msg);
};

  const saveScore = () => {

    const username = prompt("Enter your name");

    const data = {
      username: username,
      score: score,
      playedTime: new Date().toLocaleString()
    };

    axios.post("http://localhost:8080/api/saveScore", data)
      .then(() => alert("Score Saved!"))
      .catch(error => console.error("Error saving score:", error));
  };


  // GAME LOOP
  useEffect(() => {

    if (!gameStarted) return;

    const interval = setInterval(() => {

      if (!gameOver) {

        setBirdPosition((pos) => pos + gravity);

        setPipeLeft((left) => {

          if (left < -40) {

            generateQuestion();
            setPipeHeight(Math.floor(Math.random() * 200));

            return 300;
          }

          return left - 5;
        });

      }

    }, 100);

    return () => clearInterval(interval);

  }, [gameStarted, gameOver, gravity, difficulty]);


  // COLLISION CHECK
  useEffect(() => {

    if (birdPosition < 0 && !gameOver) {
      speak("Game Over");
      setGameOver(true);
      saveScore();
    }

    if (birdPosition > 370 && !gameOver) {
      speak("Game Over");
      setGameOver(true);
      saveScore();
    }

    if (pipeLeft < 180 && pipeLeft > 120 && !gameOver) {

      let selectedAnswer;

      if (birdPosition < pipeHeight) {
        selectedAnswer = answers[0];
      }
      else if (birdPosition > pipeHeight + gap) {
        selectedAnswer = answers[1];
      }
      else {
         speak("Wrong answer");
        setGameOver(true);
        saveScore();
        return;
      }

      if (selectedAnswer === correctAnswer) {
        speak("Correct!");
        setScore((s) => s + 10);
      }
      else {
        speak("Wrong answer");
        setGameOver(true);
        saveScore();
      }
    }

  }, [birdPosition, pipeLeft]);


  const jump = () => {
    if (!gameOver && gameStarted) {
      setBirdPosition((pos) => pos - 60);
    }
  };


  // Keyboard control
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        jump();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameOver, gameStarted]);


  return (

    <div style={{ textAlign: "center" }}>

      <h2>Educational Flappy Bird (AI Enabled)</h2>

      {/* ⭐ SHOW DIFFICULTY */}
      <h4>Difficulty: {difficulty}</h4>

      <h3>{question}</h3>

      <div
        style={{
          height: "400px",
          width: "300px",
          border: "2px solid black",
          margin: "auto",
          position: "relative",
          overflow: "hidden"
        }}
        onClick={jump}
      >

        {/* Bird */}
        <div
          style={{
            position: "absolute",
            top: birdPosition,
            left: "140px",
            fontSize: "30px"
          }}
        >
          🐦
        </div>

        {/* Top Pipe */}
        <div
          style={{
            position: "absolute",
            left: pipeLeft,
            top: 0,
            width: "40px",
            height: pipeHeight,
            background: "green",
            color: "white",
            textAlign: "center",
            fontWeight: "bold"
          }}
        >
          {answers[0]}
        </div>

        {/* Bottom Pipe */}
        <div
          style={{
            position: "absolute",
            left: pipeLeft,
            bottom: 0,
            width: "40px",
            height: 400 - pipeHeight - gap,
            background: "green",
            color: "white",
            textAlign: "center",
            fontWeight: "bold"
          }}
        >
          {answers[1]}
        </div>

      </div>

      <h3>Score: {score}</h3>

      {gameOver && <h2>Game Over</h2>}

      <button onClick={() => {
        setGameStarted(true);
        generateQuestion();
      }}>
        Start Game
      </button>

      <button onClick={() => window.location.reload()}>
        Restart
      </button>

    </div>
  );
}

export default Game;