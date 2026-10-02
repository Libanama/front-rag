import express from "express";
import { pool } from "./db.js";

const app = express();

app.get("/api/health", (req, res) => {
  res.json({
    message: "Le backend fonctionne",
  });
});

app.listen(3000, () => {
  console.log("Backend lancé sur localhost:3000");
});

app.get("/api/health/db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.json({
      message: "Connexion à PostGreSQL !",
      date: result.rows[0].now,
    });
  } catch (error) {
    (console.error(error),
      res.status(500).json({
        message: "Erreur de connexion à la base de données !",
      }));
  }
});
