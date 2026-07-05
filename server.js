const express = require("express");
const fs = require("fs");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const FILE = "./leaderboard.json";

// --------------------
// READ DATA FROM FILE
// --------------------
function loadData() {
  if (!fs.existsSync(FILE)) return [];
  const data = fs.readFileSync(FILE, "utf8");
  return JSON.parse(data || "[]");
}

// --------------------
// SAVE DATA TO FILE
// --------------------
function saveData(data) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

// --------------------
// ROOT ROUTE (FIX "Cannot GET /")
// --------------------
app.get("/", (req, res) => {
  res.send("Snake Leaderboard Server is Running 🚀");
});

// --------------------
// AUTH (Arduino only)
// --------------------
function auth(req, res, next) {
  const key = req.headers["x-api-key"];
  if (key !== process.env.API_KEY) {
    return res.status(403).send("Forbidden");
  }
  next();
}

// --------------------
// RECEIVE SCORE
// --------------------
app.post("/score", auth, (req, res) => {
  const { name, score } = req.body;

  if (!name || typeof score !== "number") {
    return res.status(400).send("Invalid data");
  }

  let data = loadData();

  let player = data.find(p => p.name === name);

  if (!player) {
    data.push({ name, bestScore: score });
  } else {
    if (score > player.bestScore) {
      player.bestScore = score;
    }
  }

  saveData(data);
  res.send("OK");
});

// --------------------
// GET TOP 10
// --------------------
app.get("/leaderboard", (req, res) => {
  let data = loadData();

  data.sort((a, b) => b.bestScore - a.bestScore);

  res.json(data.slice(0, 10));
});

// --------------------
// START SERVER (RENDER FIX)
// --------------------
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("SERVER RUNNING ON PORT " + PORT);
});