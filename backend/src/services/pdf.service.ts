import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

export async function extraireTextePDF(buffer: Buffer) {
  const donnees = new Uint8Array(buffer);

  const pdf = await getDocument({
    data: donnees,
    useSystemFonts: true,
    disableFontFace: true,
  }).promise;

  console.log("Nombre de page", pdf.numPages);
  const pageExtraites: { page: number; contenu: string }[] = [];
  for (let numeroPage = 1; numeroPage <= pdf.numPages; numeroPage++) {
    const page = await pdf.getPage(numeroPage);
    const contenu = await page.getTextContent();

    const elementsTextuel = contenu.items.filter(
      (item): item is typeof item & { str: string } => "str" in item,
    );

    const texte = elementsTextuel.map((item) => item.str).join(" ");
    console.log(`page ${numeroPage} : ${texte}`);

    const nouvellePage = {
      page: numeroPage,
      contenu: texte,
    };
    pageExtraites.push(nouvellePage);
  }

  console.log("page extraites : ", pageExtraites.length);
  return pageExtraites;
}
