import { cohere } from "./cohere.client.js";

export async function genererEmbedding(
  texte: string,
  type: "search_document" | "search_query",
) {
  const response = await cohere.embed({
    model: "embed-v5.0-pro",
    texts: [texte],
    inputType: type,
    embeddingTypes: ["float"],
    outputDimension: 1536,
  });

  const embeddings = response.embeddings;

  if (!embeddings || !("float" in embeddings) || !embeddings.float?.[0]) {
    throw new Error("Aucun embedding float reçu de Cohere");
  }
  const vecteur = embeddings.float[0];
  return vecteur;
}
