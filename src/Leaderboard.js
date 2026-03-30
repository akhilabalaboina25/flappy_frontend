import React, { useEffect, useState } from "react";
import axios from "axios";

function Leaderboard() {

  const [scores, setScores] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:8080/api/leaderboard")
      .then(response => {
        setScores(response.data);
      })
      .catch(error => {
        console.error("Error fetching leaderboard:", error);
      });
  }, []);

  return (
    <div style={{ textAlign: "center" }}>

      <h2>Leaderboard</h2>

      <table border="1" style={{ margin: "auto" }}>
        <thead>
          <tr>
            <th>Rank</th>
            <th>Username</th>
            <th>Score</th>
            <th>Played Time</th>
          </tr>
        </thead>

        <tbody>
          {scores.map((s, index) => (
            <tr key={s.id}>
              <td>{index + 1}</td>
              <td>{s.username}</td>
              <td>{s.score}</td>
              <td>{s.playedTime}</td>
            </tr>
          ))}
        </tbody>

      </table>

    </div>
  );
}

export default Leaderboard;