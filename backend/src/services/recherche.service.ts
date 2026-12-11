import { pool } from "../db.js";
import { genererEmbedding } from "./embedding.service.js";

export async function rechercherChunks(question: string, userId: number) {
  if (typeof question !== "string" || !question.trim()) {
    throw new Error("La question ne peut pas être vide !");
  }

  if (!Number.isInteger(userId) || userId <= 0) {
    throw new Error("userId est invalid!");
  }

  const vecteur = await genererEmbedding(question, "search_query");
  const vecteurSql = JSON.stringify(vecteur);
  const distanceMax = 0.6;

  const result = await pool.query(
    "SELECT chunks.id, chunks.document_id, chunks.contenu, chunks.page, documents.nom as nom_document, chunks.embedding <=> $1::vector AS distance FROM chunks JOIN documents ON chunks.document_id = documents.id WHERE chunks.embedding IS NOT NULL AND documents.user_id = $2 AND chunks.embedding <=> $1::vector < $3 ORDER BY distance ASC LIMIT 3",
    [vecteurSql, userId, distanceMax],
  );

  return result.rows;
}
