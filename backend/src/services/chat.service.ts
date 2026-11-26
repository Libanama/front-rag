import { rechercherChunks } from "./recherche.service.js";
import { genereReponse } from "./generation.service.js";

export async function traiterQuestion(question: string, userId: number) {
  const chunks = await rechercherChunks(question, userId);

  if (chunks.length === 0) {
    return "je ne dispose pas des éléments nécessaires pour traiter votre demande !";
  }

  const contexte = chunks.map((chunk) => chunk.contenu).join("\n\n");

  const reponse = await genereReponse(question, contexte);

  return reponse;
}
