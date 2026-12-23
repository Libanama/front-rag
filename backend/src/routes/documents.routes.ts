import { pool } from "../db.js";
import express from "express";
import { upload } from "../middleware/upload.middleware.js";
import { extraireTextePDF } from "../services/pdf.service.js";
import { decouperPages } from "../services/decoupage.service.js";
import {
  enregistrerChunksPrepares,
  preparerChunks,
} from "../services/chunks.service.js";
import { calculerEmpreinte } from "../services/empreinte.js";
import {
  verificationDocumentByEmpreinte,
  verifierDocumentExistant,
} from "../services/verification-documents.service.js";
import { authentifier } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/documents", authentifier, async (req, res) => {
  try {

    const userId = res.locals.userId;
    const result = await pool.query("SELECT * FROM documents WHERE user_id = $1",
      [userId]
    );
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

router.get("/documents/:id", authentifier, async (req, res) => {
  try {
    const userId = res.locals.userId;
    const documentId = Number(req.params.id);

    if(!Number.isInteger(documentId || documentId <= 0)){
      return res.status(400).json ({
        message: "L'identifiant envoyé est invalide",
      });
    }

    const result = await pool.query("SELECT * FROM documents WHERE id = $1 AND user_id = $2", [
      documentId, userId,
    ]);
    if(result.rows.length === 0){
      return res.status(404).json({
        message: "Document introuvable.",
      });
    }

    res.json({
      documents: result.rows[0],
    });
  } catch (error) {

    res.status(500).json({
      message: "Erreur lors du chargement des documents !",
    });
  }
});

router.post("/documents", authentifier, async (req, res) => {
  try {
    const userId = res.locals.userId;
    const { nom, statut } = req.body;

    const result = await pool.query(
      "INSERT INTO documents (user_id, nom, statut) VALUES ($1, $2, $3) RETURNING *",
      [userId, nom, statut],
    );

    res.status(201).json({
      document: result.rows[0],
    });
  } catch (error) {

    res.status(500).json("Erreur lors de l'insertion en base de données");
  }
});



router.post("/documents/upload", authentifier, upload.single("fichier"), async (req, res) => {
  try {
    // 1. Vérifier la présence du fichier
    if (!req.file) {
      return res.status(400).json({
        message: "Aucun fichier envoyé !",
      });
    }

    const userId = res.locals.userId;
    const { statut, decision, document_id } = req.body;
    const { originalname, mimetype, size, buffer } = req.file;



    // 2. Calculer l'empreinte et rechercher les doublons
    const empreinte = calculerEmpreinte(buffer);

    const documentsExistants = await verifierDocumentExistant(
      userId,
      originalname,
    );

    const empreinteExistante = await verificationDocumentByEmpreinte(
      userId,
      empreinte,
    );

    let documentARemplacer: number | null = null;

    // 3. Gérer un document portant déjà le même nom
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
          message: "Un document existant porte le même nom.",
          choixPossible: ["annuler", "conserver", "remplacer"],
          nouveauFichier: {
            nom: originalname,
            empreinte,
          },
          documentsExistants,
        });
      }

      if (!["annuler", "conserver", "remplacer"].includes(decision)) {
        return res.status(400).json({
          message: "Décision invalide !",
        });
      }

      if (decision === "annuler") {
        return res.status(200).json({
          message: "Insertion annulée !",
        });
      }

      if (decision === "remplacer") {
        const id = Number(document_id);

        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({
            message: "Identifiant du document invalide !",
          });
        }

        const documentCible = documentsExistants.find(
          (document) => document.id === id,
        );

        if (!documentCible) {
          return res.status(404).json({
            message: "Document à remplacer introuvable.",
          });
        }

        documentARemplacer = id;
      }
    }

    // 4. Gérer un contenu identique sous un autre nom
    if (documentsExistants.length === 0 && empreinteExistante.length > 0) {
      if (!decision) {
        return res.status(409).json({
          message: "Ce document existe déjà sous un autre nom !",
          choixPossible: ["annuler", "conserver"],
          documentExistant: empreinteExistante,
        });
      }

      if (!["annuler", "conserver"].includes(decision)) {
        return res.status(400).json({
          message: "Décision invalide !",
        });
      }

      if (decision === "annuler") {
        return res.status(200).json({
          message: "Insertion annulée !",
        });
      }
    }

    // 5. Extraire le texte et préparer les chunks
    const pagesExtraites = await extraireTextePDF(buffer);

    console.log("Nombre de pages extraites :", pagesExtraites.length);

    const chunks = decouperPages(pagesExtraites);

    console.log("Contenu des pages :", pagesExtraites);

    console.log(
      "Nombre de caractères extraits :",
      pagesExtraites.reduce((total, page) => total + page.contenu.length, 0),
    );

    if (chunks.length === 0) {
      return res.status(422).json({
        message: "Aucun texte exploitable n'a été extrait du PDF.",
      });
    }

    const chunksPrepares = await preparerChunks(chunks);

    // 6. Ouvrir une connexion dédiée à la transaction
    const client = await pool.connect();

    let documentEnregistre;

    try {
      await client.query("BEGIN");

      if (documentARemplacer !== null) {

        // Mettre à jour le document existant
        const result = await client.query(
          `UPDATE documents
           SET nom = $1,
               statut = $2,
               empreinte_sha256 = $3
           WHERE id = $4 AND user_id = $5
           RETURNING *`,
          [originalname, statut, empreinte, documentARemplacer, userId],
        );

        if (result.rows.length === 0) {
          throw new Error("Document à remplacer introuvable.");
        }

        documentEnregistre = result.rows[0];

        // Supprimer les anciens chunks
        await client.query("DELETE FROM chunks WHERE document_id = $1", [
          documentARemplacer,
        ]);

      } else {
        // Créer un nouveau document
        const result = await client.query(
          `INSERT INTO documents
           (user_id, nom, statut, empreinte_sha256)
           VALUES ($1, $2, $3, $4)
           RETURNING *`,
          [userId, originalname, statut, empreinte],
        );

        documentEnregistre = result.rows[0];
      }

      // Enregistrer les nouveaux chunks
      await enregistrerChunksPrepares(
        documentEnregistre.id,
        chunksPrepares,
        client,
      );

      // Valider toutes les opérations
      await client.query("COMMIT");
    } catch (error) {
      // Annuler toutes les opérations en cas d'erreur
      await client.query("ROLLBACK");
      throw error;
    } finally {
      // Toujours libérer la connexion
      client.release();
    }

    // 7. Répondre au client
    return res.status(documentARemplacer !== null ? 200 : 201).json({
      message:
        documentARemplacer !== null
          ? "Document remplacé avec succès !"
          : "Document créé avec succès !",

      document: documentEnregistre,

      fichier: {
        nom: originalname,
        type: mimetype,
        taille: size,
        nombreDeChunks: chunks.length,
      },
    });
  } catch (error) {
    console.error("Erreur lors de l'importation :", error);

    return res.status(500).json({
      error: "Une erreur s'est produite !",
      details: error instanceof Error ? error.message : error,
    });
  }
});

export default router;