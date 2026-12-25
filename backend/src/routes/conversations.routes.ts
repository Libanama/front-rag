import express from "express";
import { pool } from "../db.js";
import { authentifier } from "../middleware/auth.middleware.js";

const router = express.Router();

// GET : récupérer les conversations de l'utilisateur connecté
router.get("/", authentifier, async (req, res) => {
  try {
    const userId = res.locals.userId;

    const result = await pool.query(
      `SELECT id, titre, created_at
       FROM conversations
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId],
    );

    return res.status(200).json({
      conversations: result.rows,
    });
  } catch (error) {
    console.error("Erreur récupération conversations :", error);
    return res.status(500).json({
      message: "Erreur lors de la récupération des conversations.",
    });
  }
});

router.get("/:id", authentifier, async (req, res) => {
  try {
    const conversationsId = Number(req.params.id);
    const userId = res.locals.userId;

    if (!Number.isInteger(conversationsId) || conversationsId <= 0) {
      return res.status(500).json({
        message: "Identifiant de la conversation invalide !",
      });
    }
    const conversation = await pool.query(
      `SELECT id, titre, created_at FROM conversations WHERE id = $1 AND user_id = $2`,
      [conversationsId, userId],
    );

    if (conversation.rows.length === 0) {
      return res.status(404).json({
        message: "Conversation introuvable",
      });
    }
    const message = await pool.query(
      `SELECT id, role, contenu, created_at FROM messages WHERE conversation_id = $1 ORDER BY created_at DESC`,
      [conversationsId],
    );

    if (message.rows.length === 0) {
      return res.status(404).json({
        message: "Aucun message retrouvé",
      });
    }
    return res.status(200).json({
      conversation: conversation.rows[0],
      message: message.rows,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Erreur lors de la récupération de la conversation.",
    });
  }
});

router.delete("/:id", authentifier, async (req, res) => {
  try {
    const conversationId = Number(req.params.id);
    const userId = res.locals.userId;

    if (!Number.isInteger(conversationId) || conversationId <= 0) {
      return res.status(400).json({
        message: "Identifiant de conversation invalide.",
      });
    }

    const result = await pool.query(
      `DELETE FROM conversations
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [conversationId, userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Conversation introuvable.",
      });
    }

    return res.status(200).json({
      message: "Conversation supprimée avec succès.",
      conversationId: result.rows[0].id,
    });
  } catch (error) {
    console.error("Erreur suppression conversation :", error);

    return res.status(500).json({
      message: "Erreur lors de la suppression de la conversation.",
    });
  }
});

export default router;
