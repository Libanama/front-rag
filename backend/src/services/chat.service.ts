import { rechercherChunks } from "./recherche.service.js";
import { genereReponse } from "./generation.service.js";

export async function traiterQuestion(question: string, userId: number) {
  const chunks = await rechercherChunks(question, userId);

  if (chunks.length === 0) {
    return "je ne dispose pas des éléments nécessaires pour traiter votre demande !";
  }

  const contexte = chunks
    .map(
      (chunk) =>
        `Document: ${chunk.nom_document}\nPAge: ${chunk.page}\nContenu ${chunk.contenu},`,
    )
    .join("\n\n");

  const reponse = await genereReponse(question, contexte);

  const sources = chunks.map((chunk) => ({
    document_id: chunk.document_id,
    nom_document: chunk.nom_document,
    page: chunk.page,
    contenu: chunk.contenu,
  }));

  return { reponse, sources };
}
