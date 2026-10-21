import { pool } from "../db.js";
import { genererEmbedding } from "./embedding.service.js";

export async function rechercherChunks(question: string) {
  if (typeof question !== "string" || !question.trim()) {
    throw new Error("La question ne peut pas être vide !");
  }

  const vecteur = await genererEmbedding(question, "search_query");
  const vecteurSql = JSON.stringify(vecteur);

  const result = await pool.query(
    "SELECT id, document_id, contenu, page, embedding <=> $1::vector AS distance FROM chunks WHERE embedding IS NOT NULL ORDER BY distance ASC LIMIT 3",
    [vecteurSql],
  );

  return result.rows;
}
