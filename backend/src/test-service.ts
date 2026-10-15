import { genererEmbedding } from "./services/embedding.service.js";

async function testerService() {
  try {
    const vecteur = await genererEmbedding(
      "Postgre est une base de données relationnelle",
    );

    console.log("dimension:", vecteur.length);
    console.log("premiere valeur:", vecteur.slice(0, 5));
  } catch (errror) {
    console.error("erreur pendant le test");
  }
}

testerService();
