import { genererEmbedding } from "./services/embedding.service.js";
import { pool } from "../src/db.js";
import { text } from "node:stream/consumers";

async function enregistrerChunks() {
  try {
    const documentId = 1;

    const contenu = "PostgreSQL permet de stocker des données.";

    const page = 1;

    if (!documentId || typeof contenu !== "string" || !contenu.trim()) {
      throw new Error("document_id et contenu sont obligatoires");
    }
    const vecteur = await genererEmbedding(contenu, "search_document");
    const vecteurSql = JSON.stringify(vecteur);

    const result = await pool.query(
      "INSERT INTO chunks (document_id, contenu, page, embedding) VALUES ($1, $2, $3, $4::vector) RETURNING  id, document_id, contenu, page",
      [documentId, contenu, page, vecteurSql],
    );

    console.log("enregistrement effectué avec succès !");
    console.log("Resultat : ", result.rows[0]);

    return result.rows[0];
  } catch (error) {
    console.error("Erreur:", error);
  } finally {
    await pool.end();
  }
}

enregistrerChunks();
