import { pool } from "../db.js";
import { genererEmbedding } from "./embedding.service.js";
import { decouperPages, type Chunk } from "./decoupage.service.js";

export async function enregistrerChunks(
  documentId: number,
  contenu: string,
  page: number,
) {
  if (
    !Number.isInteger(documentId) ||
    documentId <= 0 ||
    typeof contenu !== "string" ||
    !contenu.trim()
  ) {
    throw new Error("Document ou contenu invalide");
  }

  const vecteur = await genererEmbedding(contenu, "search_document");
  const vecteurSql = JSON.stringify(vecteur);

  const result = await pool.query(
    "INSERT INTO chunks (document_id, contenu, page, embedding) VALUES ($1, $2, $3, $4::vector) RETURNING id, document_id, contenu, page",
    [documentId, contenu, page, vecteurSql],
  );

  return result.rows[0];
}

export async function enregistrerTousLesChunks(
  documentId: number,
  chunks: Chunk[],
) {
  for (const chunk of chunks) {
    await enregistrerChunks(documentId, chunk.contenu, chunk.page);
  }
}
