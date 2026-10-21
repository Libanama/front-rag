import { Result } from "pg";
import express from "express";
import { pool } from "../db.js";

const router = express.Router();

router.get("/users", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM users");
    res.json({
      Users: result.rows,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json("Erreur lors de la recupération en base !");
  }
});

router.get("/users/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM users WHERE id=$1", [
      req.params.id,
    ]);
    res.json({
      user: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json("Erreur lors de la récupération en base !");
  }
});

router.post("/users", async (req, res) => {
  try {
    const { email, password, pseudo } = req.body;
    const result = await pool.query(
      "INSERT INTO users (email, password, pseudo) VALUES ($1, $2, $3) RETURNING *",
      [email, password, pseudo],
    );
    res.status(201).json({
      user: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json("Erreur lors de l'insertion en base !");
  }
});

export default router;
