import express from "express";
import { pool } from "../db.js";
import { genererEmbedding } from "../services/embedding.service.js";

const router = express.Router();

router.post("/chunks", async (req, res) => {
  try {
    const { document_id, contenu, page } = req.body;

    if (!document_id || typeof contenu !== "string" || !contenu.trim()) {
      return res.status(400).json({
        message: "document_id et contenu sont obligatoires",
      });
    }

    const vecteur = await genererEmbedding(contenu);
    const vecteurSql = JSON.stringify(vecteur);
    const result = await pool.query(
      "INSERT INTO chunks (document_id, contenu, page, embedding) VALUES ($1, $2, $3, $4::vector) RETURNING *",
      [document_id, contenu, page, vecteurSql],
    );
    res.status(201).json({
      embedding: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json("Une erreur est survenue lors de l enregistrement");
  }
});

router.get("/chunks", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM chunks");
    res.json({
      chunk: result.rows,
    });
  } catch (error) {
    res.status(500).json("Une erreur est survenue !");
    console.error("Erreur : ", error);
  }
});

router.get("/chunks/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM chunks WHERE id = $1", [
      req.params.id,
    ]);
    res.json({
      chunk: result.rows[0],
    });
  } catch (error) {
    console.error("Erreur : ", error);
    res.status(500).json("Erreur lors de la recupération du chunk !");
  }
});

export default router;
