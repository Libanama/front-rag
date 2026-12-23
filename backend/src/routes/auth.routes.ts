import { Router } from "express";
import bcrypt from "bcrypt";
import { pool } from "../db.js";
import jwt from "jsonwebtoken";

const router = Router();

router.post("/register", async (req, res) => {
  try {
    const { email, password, pseudo } = req.body;

    if (!email || !password || !pseudo) {
      return res.status(400).json({
        message: "Tous les champs sont obligatoires",
      });
    }

    const emailNormalise = String(email).trim().toLowerCase();

    const pseudoNormalise = String(pseudo).trim();

    if (password.length < 8) {
      return res.status(400).json({
        message: "Le mot de passe doit contenir 8 caractères minimum !",
      });
    }

    const utilisateurExistant = await pool.query(
      "SELECT id FROM users WHERE email =$1",
      [emailNormalise],
    );

    if (utilisateurExistant.rows.length > 0) {
      return res.status(409).json({
        message: "Cette adresse est déjà utilisé !",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const resultat = await pool.query(
      "INSERT INTO users (email, password, pseudo) VALUES ($1, $2, $3) RETURNING email, password, pseudo",
      [emailNormalise, passwordHash, pseudoNormalise],
    );

    return res.status(201).json({
      message: "Utilisateur créé avec succès !",
      utilisateur: resultat.rows[0],
    });
  } catch (error) {
    console.error("Erreur d'inscription", error);

    return res.status(500).json({
      message: "une erreur est survenue !",
    });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Adresse e-mail et mot de passe obligatoires !",
      });
    }

    const emailNormalise = email.trim().toLowerCase();

    const resultat = await pool.query(
      "SELECT id, email, password, pseudo FROM users WHERE email=$1",
      [emailNormalise],
    );
    if (resultat.rows.length === 0) {
      return res.status(401).json({
        message: "identifiant incorrect !",
      });
    }

    const utilisateur = resultat.rows[0];

    const motDePasseValide = await bcrypt.compare(
      password,
      utilisateur.password,
    );

    if (!motDePasseValide) {
      return res.status(401).json({
        message: "identifiant incorrect !",
      });
    }

    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new Error("Jwt nom configuré !");
    }

    const token = jwt.sign({ userId: utilisateur.id }, jwtSecret, {
      expiresIn: "1h",
    });

    return res.status(200).json({
      message: "connexion réussie",
      token,
      id: utilisateur.id,
      email: utilisateur.email,
      pseudo: utilisateur.pseudo,
    });
  } catch (error) {
    console.error("Erreur de connexion :", error);

    return res.status(500).json({
      message: "Une erreur est survenue lors de la connexion",
    });
  }
});

export default router;
