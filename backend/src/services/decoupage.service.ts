export function decouperTexte(texte: string) {
  const tailleChunk = 1000;
  const chevauchement = 200;

  const chunks: string[] = [];

  for (
    let position = 0;
    position < texte.length;
    position += tailleChunk - chevauchement
  ) {
    const morceau = texte.slice(position, position + tailleChunk);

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
    const morceaux = decouperTexte(texte);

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
