import { pool } from "../db.js";
import express from "express";
import { upload } from "../middleware/upload.middleware.js";
import { extraireTextePDF } from "../services/pdf.service.js";
import { decouperPages } from "../services/decoupage.service.js";
import { enregistrerTousLesChunks } from "../services/chunks.service.js";
import { calculerEmpreinte } from "../services/empreinte.js";
import { verifierDocumentExistant } from "../services/verification-documents.service.js";

const router = express.Router();

router.post("/documents/upload", upload.single("fichier"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Aucun fichier envoyé",
      });
    }
    const { user_id, statut } = req.body;
    const { originalname, mimetype, size, buffer } = req.file;
    const empreinte = calculerEmpreinte(buffer);
    const documentExistants = await verifierDocumentExistant(
      Number(user_id),
      originalname,
    );
    const pagesExtraites = await extraireTextePDF(buffer);

    console.log(
      "Nombre de pages recues par la route : ",
      pagesExtraites.length,
    );
    if (documentExistants.length === 0) {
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
    } else {
      const documentIdentique = documentExistants.find(
        (document) => document.empreinte_sha256 === empreinte,
      );
      if (documentIdentique) {
        return res.status(409).json({
          message: "Ce document existe déjà !",
          document: documentIdentique,
        });
      }
      return res.status(409).json({
        message: "Un document portant le même nom existe déjà !",
        nom: originalname,
        empreinte,
      });
    }
    documentExistants;
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      Error: "Une erreur s'est produite !",
    });
  }
});
