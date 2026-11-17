import { Result } from "pg";
import { pool } from "../db.js";
import express from "express";
import { upload } from "../middleware/upload.middleware.js";
import { extraireTextePDF } from "../services/pdf.service.js";
import { decouperPages } from "../services/decoupage.service.js";
import { enregistrerTousLesChunks } from "../services/chunks.service.js";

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

router.post("/documents/upload", upload.single("fichier"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Aucun fichier envoyé",
      });
    }
    const { user_id, statut } = req.body;
    const { originalname, mimetype, size, buffer } = req.file;
    const pagesExtraites = await extraireTextePDF(buffer);
    console.log(
      "Nombre de pages recues par la route : ",
      pagesExtraites.length,
    );

    const result = await pool.query(
      "INSERT INTO documents (user_id, nom, statut) VALUES ($1, $2, $3) RETURNING *",
      [user_id, originalname, statut],
    );
    const documentId = result.rows[0].id;
    const chunks = decouperPages(pagesExtraites);

    await enregistrerTousLesChunks(documentId, chunks);
    return res.status(201).json({
      message: "Document créé avec succès !",
      document: result.rows[0],
      fichier: {
        nom: originalname,
        Type: mimetype,
        Taille: size,
        nombreChunks: chunks.length,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      Error: "Une erreur s'est produite !",
    });
  }
});

export default router;
