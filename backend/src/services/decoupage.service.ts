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

  for (
    let position = 0;
    position < texte.length;
    position += tailleChunk - chevauchement
  ) {
    const finTheorique = position + tailleChunk;
    const fin = texte.lastIndexOf(" ", finTheorique);

    const finChunk = fin === -1 ? finTheorique : fin;
    const morceau = texte.slice(position, finChunk);

    chunks.push(morceau);
  }

  return chunks;
}

type PagePDF = {
  page: number;
  contenu: string;
};

type Chunk = {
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
