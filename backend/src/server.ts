import express from "express";
import { pool } from "./db.js";
import documentsRouter from "./routes/documents.routes.js";
import usersRouter from "./routes/users.routes.js";
import embeddingRouter from "./routes/chunks.route.js";
import cors from "cors";
import searchRouteur from "./routes/recherche.route.js";
import chatRouter from "./routes/chat.route.js";
import authRoutes from "./routes/auth.routes.js";
import conversationsRoutes from "./routes/conversations.routes.js";

const app = express();

app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);
app.use("/api", documentsRouter);
app.use("/api", usersRouter);
app.use("/api", embeddingRouter);
app.use("/api", searchRouteur);
app.use("/api", chatRouter);
app.use("/api/auth", authRoutes);
app.use("/api/conversations", conversationsRoutes);

app.get("/api/health/db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.json({
      message: "Connexion à PostGreSQL !",
      date: result.rows[0].now,
    });
  } catch (error) {
    (console.error(error),
      res.status(500).json({
        message: "Erreur de connexion à la base de données !",
      }));
  }
});

app.get("/api/health", (req, res) => {
  res.json({
    message: "Le backend fonctionne",
  });
});

app.listen(3000, () => {
  console.log("Backend lancé sur localhost:3000");
});
