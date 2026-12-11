import express from "express";
import { traiterQuestion } from "../services/chat.service.js";
import { error } from "node:console";

const router = express.Router();

router.post("/chat", async (req, res) => {
  const { question, userId } = req.body;

  if (typeof question !== "string" || !question.trim()) {
    return res.status(400).json("La queston est obligatoire !");
  }
  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json("userId invalide !");
  }

  try {
    const resultat = await traiterQuestion(question, userId);

    res.status(200).json({ resultat });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Erreur lors du traitement de la question",
    });
  }
});

export default router;
