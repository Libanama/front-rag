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

export default router;
