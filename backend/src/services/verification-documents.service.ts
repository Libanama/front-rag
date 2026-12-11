import { promises } from "node:dns";
import { pool } from "../db.js";
export type DocumentExistant = {
  id: number;
  nom: string;
  statut: string;
  empreinte_sha256: string | null;
  created_at: Date;
};

export async function verifierDocumentExistant(
  userId: number,
  nom: string,
): Promise<DocumentExistant[]> {
  const result = await pool.query(
    `SELECT id, nom, statut, empreinte_sha256, created_at 
    FROM documents 
    WHERE user_id = $1 
    AND nom = $2 
    ORDER BY created_at DESC`,
    [userId, nom],
  );
  return result.rows;
}

export async function verificationDocumentByEmpreinte(
  userId: number,
  empreinte: string,
): Promise<DocumentExistant[]> {
  const result = await pool.query(
    `SELECT id, nom,statut, empreinte_sha256, created_at FROM documents WHERE user_id = $1 AND empreinte_sha256 = $2 ORDER BY created_at DESC`,
    [userId, empreinte],
  );
  return result.rows;
}
