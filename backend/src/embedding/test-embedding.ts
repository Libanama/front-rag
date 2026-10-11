import "dotenv/config";
import { CohereClientV2 } from "cohere-ai";

const cohere = new CohereClientV2({
  token: process.env.COHERE_API_KEY,
});

const response = await cohere.embed({
  model: "embed-v5.0-pro",
  texts: ["PostgreSQL est une base de données relationnelle."],
  inputType: "search_document",
  embeddingTypes: ["float"],
  outputDimension: 1536,
});

const embeddings = response.embeddings;

if (!embeddings || !("float" in embeddings) || !embeddings.float?.[0]) {
  throw new Error("Aucun embedding float reçu de Cohere");
}

const vecteur = embeddings.float[0];

console.log("Nombre de dimensions :", vecteur.length);
console.log("Les 5 premières valeurs :", vecteur.slice(0, 5));
