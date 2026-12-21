import { pool } from "../db.js";
import { PoolClient } from "pg";
import { genererEmbedding } from "./embedding.service.js";
import { Chunk } from "./decoupage.service.js";

export async function enregistrerChunks(
  documentId: number,
  contenu: string,
  page: number,
  client?: PoolClient,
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

  const sql =
    "INSERT INTO chunks (document_id, contenu, page, embedding) VALUES ($1, $2, $3, $4::vector) RETURNING id, document_id, contenu, page";
  const valeurs = [documentId, contenu, page, vecteurSql];

  const result = client
    ? await client.query(sql, valeurs)
    : await pool.query(sql, valeurs);

  return result.rows[0];
}

export async function enregistrerTousLesChunks(
  documentId: number,
  chunks: Chunk[],
  client?: PoolClient,
) {
  for (const chunk of chunks) {
    await enregistrerChunks(documentId, chunk.contenu, chunk.page, client);
  }
}

export async function preparerChunks(chunks: Chunk[]) {
  const chunksPrepares = [];

  for (const chunk of chunks) {
    const embedding = await genererEmbedding(chunk.contenu, "search_document");
    chunksPrepares.push({
      ...chunk,
      embedding: JSON.stringify(embedding),
    });
  }
  return chunksPrepares;
}

export async function enregistrerChunksPrepares(
  documentId: number,
  chunksPrepares: {
    page: number;
    contenu: string;
    embedding: string;
  }[],
  client: PoolClient,
) {
  for (const chunk of chunksPrepares) {
    await client.query(
      `INSERT INTO chunks (document_id, contenu, page, embedding) VALUES ($1, $2, $3, $4::vector)`,
      [documentId, chunk.contenu, chunk.page, chunk.embedding],
    );
  }
}
