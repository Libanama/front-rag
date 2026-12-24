import { pool } from "../db.js";

export async function recupererHistorique(
  conversationId: number,
  userId: number,
) {
  const verification = await pool.query(
    `SELECT id, user_id FROM conversations WHERE id = $1 AND user_id = $2`,
    [conversationId, userId],
  );
  if (verification.rows.length === 0) {
    throw new Error("CONVERSATION_INTRouvable");
  }

  const result = await pool.query(
    `SELECT role, contenu FROM messages WHERE conversation_id = $1 ORDER BY created_at DESC, id LIMIT 10 `,
    [conversationId],
  );
  return result.rows.reverse();
}
