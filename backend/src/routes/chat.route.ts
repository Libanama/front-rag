
import express from "express";
import { traiterQuestion } from "../services/chat.service.js";
import { authentifier } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/chat", authentifier, async (req, res) => {
  try {
    const { question, conversationId } = req.body;
    const userId = res.locals.userId;

    if (typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        message: "La question est obligatoire !",
      });
    }

    if (
      conversationId !== undefined &&
      (!Number.isInteger(conversationId) || conversationId <= 0)
    ) {
      return res.status(400).json({
        message: "Identifiant de conversation invalide.",
      });
    }

    const resultat = await traiterQuestion(
      question,
      userId,
      conversationId,
    );

    return res.status(200).json({ resultat });
  } catch (error) {
    console.error(error);

    if (
      error instanceof Error &&
      error.message === "CONVERSATION_INTRouvable"
    ) {
      return res.status(404).json({
        message: "Conversation introuvable.",
      });
    }

    return res.status(500).json({
      message: "Erreur lors du traitement de la question.",
    });
  }
});

export default router;
