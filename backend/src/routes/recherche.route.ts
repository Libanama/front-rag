import { rechercherChunks } from "../services/recherche.service.js";
import express from "express";
import { authentifier } from "../middleware/auth.middleware.js";


const router = express.Router();

router.post("/search", authentifier, async (req, res) => {
  try {
    const { question } = req.body;
    const userId = res.locals.userId;

    if (typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        message: "La question est obligatoire",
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
