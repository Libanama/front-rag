import { Result } from "pg";
import { pool } from "../db.js";
import express from "express";
import { upload } from "../middleware/upload.middleware.js";
import { extraireTextePDF } from "../services/pdf.service.js";
import { decouperPages } from "../services/decoupage.service.js";
import { enregistrerTousLesChunks } from "../services/chunks.service.js";
import { calculerEmpreinte } from "../services/empreinte.js";
import {
  verificationDocumentByEmpreinte,
  verifierDocumentExistant,
} from "../services/verification-documents.service.js";
import { json } from "node:stream/consumers";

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

router.post("/documents/upload", upload.single("fichier"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Aucun fichier envoyé !",
      });
    }
    const { user_id, statut } = req.body;
    const { decision, document_id } = req.body;
    const { originalname, mimetype, size, buffer } = req.file;

    const empreinte = calculerEmpreinte(buffer);
    const documentsExistants = await verifierDocumentExistant(
      Number(user_id),
      originalname,
    );
    const empreinteExistante = await verificationDocumentByEmpreinte(
      Number(user_id),
      empreinte,
    );

    let documentARemplacer: Number | null = null;

    if (documentsExistants.length > 0) {
      const documentIdentique = documentsExistants.find(
        (document) => document.empreinte_sha256 === empreinte,
      );
      if (documentIdentique) {
        return res.status(409).json({
          message: "Ce document existe déjà !",
          document: documentIdentique,
        });
      }
      if (!decision) {
        return res.status(409).json({
          message: "Un document existant porte le même nom",
          choixPossible: ["annuler, conserver, remplacer"],
          nouveauFichier: {
            nom: originalname,
            empreinte,
          },
          documentsExistants,
        });
      }
      if (decision === "annuler") {
        return res.status(200).json({
          message: "Incersion annulée !",
        });
      }
      if (decision === "remplacer") {
        const id = Number(document_id);

        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({
            message: "identifiant invalide !",
          });
        }
        const documentCible = documentsExistants.find(
          (document) => document.id === id,
        );
        if (!documentCible) {
          return res.status(404).json({
            message: "Document introuvable.",
          });
        }
        documentARemplacer = id;
      }
      if (decision === "conserver") {
      }
      if (!["annuler, conserver, remplacer"].includes(decision)) {
        return res.status(400).json({
          message: "Décision invalide !",
        });
      }
    }
    if (empreinteExistante.length > 0) {
      return res.status(409).json({
        message: "Ce document existe déjà sous un autre nom!",
        documentExistant: empreinteExistante,
      });
    }
    const pagesExtraites = await extraireTextePDF(buffer);
    console.log("nombre de pages reçues par la route :", pagesExtraites.length);

    const result = await pool.query(
      "INSERT INTO documents (user_id, nom, statut, empreinte_sha256) VALUES ($1, $2, $3, $4) RETURNING *",
      [user_id, originalname, statut, empreinte],
    );

    const documentId = result.rows[0].id;
    const chunks = decouperPages(pagesExtraites);

    await enregistrerTousLesChunks(documentId, chunks);

    return res.status(201).json({
      message: "Document créé avec succès !",
      document: result.rows[0],
      fichier: {
        nom: originalname,
        type: mimetype,
        taille: size,
        nombreDeChunks: chunks.length,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Une erreure s'est produite ! ",
    });
  }
});
