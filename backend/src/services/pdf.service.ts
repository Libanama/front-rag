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

  const elementsTextuel = contenu.items.filter(
    (item): item is typeof item & { str: string } => "str" in item,
  );

  const texte = elementsTextuel.map((item) => item.str).join(" ");

  console.log("Texte extrait :", texte);
}
