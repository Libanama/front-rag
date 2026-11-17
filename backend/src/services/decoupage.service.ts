export type Chunk = {
  page: number;
  contenu: string;
};

export function decouperTexte(
  texte: string,
  tailleChunk: number,
  chevauchement: number,
): string[] {
  if (chevauchement < 0 || chevauchement >= tailleChunk) {
    throw new Error("chevauchement invalide");
  }

  if (tailleChunk <= 0) {
    throw new Error("Chunk invalide");
  }

  const chunks: string[] = [];
  let position = 0;

  while (position < texte.length) {
    const finTheorique = position + tailleChunk;
    const finLimitee = Math.min(finTheorique, texte.length);

    const espaceFin = texte.lastIndexOf(" ", finLimitee);
    const finChunk =
      finLimitee === texte.length
        ? texte.length
        : espaceFin > position
          ? espaceFin
          : finLimitee;

    const morceau = texte.slice(position, finChunk).trim();

    if (morceau.length > 0) {
      chunks.push(morceau);
    }

    if (finChunk >= texte.length) {
      break;
    }

    const prochainePosition = Math.max(position + 1, finChunk - chevauchement);

    const espaceDebut = texte.lastIndexOf(" ", prochainePosition);

    if (espaceDebut > position) {
      position = espaceDebut + 1;
    } else {
      position = prochainePosition;
    }
  }

  return chunks;
}

type PagePDF = {
  page: number;
  contenu: string;
};

export function decouperPages(pages: PagePDF[]): Chunk[] {
  const chunks: Chunk[] = [];

  for (const pagePDF of pages) {
    const texte = pagePDF.contenu;
    const morceaux = decouperTexte(texte, 1000, 200);

    for (const morceau of morceaux) {
      const chunk = {
        page: pagePDF.page,
        contenu: morceau,
      };
      chunks.push(chunk);
    }
  }

  return chunks;
}

const texte = "Le serveur vérifie le mot de passe avant de créer une session.";

console.log(decouperTexte(texte, 20, 5));
