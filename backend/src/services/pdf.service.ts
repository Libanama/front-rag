import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

export async function extraireTextePDF(buffer: Buffer) {
  const donnees = new Uint8Array(buffer);

  const pdf = await getDocument({
    data: donnees,
    useSystemFonts: true,
    disableFontFace: true,
  }).promise;

  console.log("Nombre de page", pdf.numPages);

  const page = await pdf.getPage(1);

  const contenu = await page.getTextContent();

  console.log(contenu.items);
}
