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

console.log(response.embeddings.float);
