import express from "express";
import { pool } from "../db.js";
import { genererEmbedding } from "../services/embedding.service.js";
import { enregistrerChunks } from "../services/chunks.service.js";

const router = express.Router();

router.post("/chunks", async (req, res) => {
  try {
    const { document_id, contenu, page } = req.body;
    console.log("Données reçues :", req.body);

    if (
      !document_id ||
      typeof contenu !== "string" ||
      !contenu.trim() ||
      Number.isInteger(page) ||
      page <= 0
    ) {
      return res.status(400).json({
        message: "document_id et contenu sont obligatoires",
      });
    }

    const chunk = await enregistrerChunks(document_id, contenu, page);

    console.log("Chunk retourné par le service :", chunk);
    res.status(201).json({
      Chunk: chunk,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json("Une erreur est survenue lors de l enregistrement");
  }
});

router.get("/chunks", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, document_id, contenu, page FROM chunks",
    );
    if (result.rows.length === 0) {
      return res.status(404).json("resultat introuvable !");
    }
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
    const result = await pool.query(
      "SELECT id, document_id, contenu, page FROM chunks WHERE id = $1",
      [req.params.id],
    );
    res.json({
      chunk: result.rows[0],
    });
  } catch (error) {
    console.error("Erreur : ", error);
    res.status(500).json("Erreur lors de la recupération du chunk !");
  }
});

export default router;
