import { cohere } from "./cohere.client.js";

export async function genereReponse(question: string, contexte: string) {
  const response = await cohere.chat({
    model: "command-a-03-2025",
    messages: [
      {
        role: "system",
        content:
          "Tu es un assistant documentaire. Réponds uniquement à partir du contexte fourni. N'invente aucune information. Lorsque tu utilises une information, indique le nom du document et le numéro de page correspondants. Si le contexte ne contient pas la réponse, indique que les informations sont insuffisantes.",
      },
      {
        role: "user",
        content: `Question : ${question}\n\nContexte documentaire : ${contexte}`,
      },
    ],
  });

  const texte = response.message.content?.find(
    (bloc) => bloc.type === "text",
  )?.text;

  if (!texte) {
    throw new Error("aucun texte recu de cohere !");
  }

  return texte;
}
