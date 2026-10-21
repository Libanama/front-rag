import { Result } from "pg";
import { pool } from "../db.js";
import express from "express";

const router = express.Router();

router.get("/documents", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM documents");
    res.json({
      documents: result.rows,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Erreur lors de la récupération des documents !",
    });
  }
});

router.get("/documents/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM documents WHERE id = $1", [
      req.params.id,
    ]);
    res.json({
      documents: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Erreur lors du chargement des documents !",
    });
  }
});

router.post("/documents", async (req, res) => {
  try {
    const { user_id, nom, statut } = req.body;
    const result = await pool.query(
      "INSERT INTO documents (user_id, nom, statut) VALUES ($1, $2, $3) RETURNING *",
      [user_id, nom, statut],
    );

    res.status(201).json({
      document: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json("Erreur lors de l'insertion en base de données");
  }
});

export default router;
