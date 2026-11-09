import { decouperTexte } from "./services/decoupage.service.js";

const texte = "Le serveur vérifie le mot de passe avant de créer une session.";

const resultat = decouperTexte(texte, 20, 5);

console.log(resultat);
