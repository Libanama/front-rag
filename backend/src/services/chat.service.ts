import { pool } from "../db.js";
import { rechercherChunks } from "./recherche.service.js";
import { genereReponse } from "./generation.service.js";
import { recupererHistorique } from "./historique.service.js";
import type { MessageHistorique } from "./generation.service.js";

export async function traiterQuestion(
  question: string,
  userId: number,
  conversationId?: number,
) {
  let historique: MessageHistorique[] = [];
  // 1. Vérifier si la conversation existe et appartient à l'utilisateur
  if (conversationId !== undefined) {
    const verification = await pool.query(
      `SELECT id FROM conversations
       WHERE id = $1 AND user_id = $2`,
      [conversationId, userId],
    );

    if (verification.rows.length === 0) {
      throw new Error("CONVERSATION_INTRouvable");
    }
    historique = await recupererHistorique(conversationId, userId);
  }

  // 2. Rechercher les informations dans les documents
  const chunks = await rechercherChunks(question, userId);

  let reponse: string;

  if (chunks.length === 0) {
    reponse =
      "Je ne dispose pas des éléments nécessaires pour traiter votre demande.";
  } else {
    const contexte = chunks
      .map(
        (chunk) =>
          `Document : ${chunk.nom_document}\nPage : ${chunk.page}\nContenu : ${chunk.contenu}`,
      )
      .join("\n\n");

    // 3. Générer la réponse
    reponse = await genereReponse(question, contexte, historique);
  }

  // 4. Enregistrer les messages dans PostgreSQL
  const client = await pool.connect();

  let idConversation: number;

  try {
    await client.query("BEGIN");

    if (conversationId === undefined) {
      // Créer une nouvelle conversation
      const nouvelleConversation = await client.query(
        `INSERT INTO conversations (user_id, titre)
         VALUES ($1, $2)
         RETURNING id`,
        [userId, question.trim().slice(0, 80)],
      );

      idConversation = nouvelleConversation.rows[0].id;
    } else {
      // Revérifier la propriété dans la transaction
      const verification = await client.query(
        `SELECT id FROM conversations
         WHERE id = $1 AND user_id = $2
         FOR UPDATE`,
        [conversationId, userId],
      );

      if (verification.rows.length === 0) {
        throw new Error("CONVERSATION_INTRouvable");
      }

      idConversation = conversationId;
    }

    // Enregistrer la question
    await client.query(
      `INSERT INTO messages (conversation_id, role, contenu)
       VALUES ($1, $2, $3)`,
      [idConversation, "user", question],
    );

    // Enregistrer la réponse
    await client.query(
      `INSERT INTO messages (conversation_id, role, contenu)
       VALUES ($1, $2, $3)`,
      [idConversation, "assistant", reponse],
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  // 5. Retourner le résultat
  const sources = chunks.map((chunk) => ({
    document_id: chunk.document_id,
    nom_document: chunk.nom_document,
    page: chunk.page,
    contenu: chunk.contenu,
  }));

  return {
    conversationId: idConversation,
    reponse,
    sources,
  };
}
