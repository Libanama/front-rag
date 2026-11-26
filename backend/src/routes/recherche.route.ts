import { rechercherChunks } from "../services/recherche.service.js";
import express from "express";

const router = express.Router();

router.post("/search", async (req, res) => {
  try {
    const { question, userId } = req.body;

    if (typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        message: "La question est obligatoire",
      });
    }

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        message: "userId invalid",
      });
    }

    const search = await rechercherChunks(question, userId);
    return res.status(200).json({
      Resultat: search,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      Erreur: "Erreur lors de la recherche !",
    });
  }
});

export default router;
