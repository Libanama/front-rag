import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { getDocuments, uploadDocument } from "../services/api";
import "./Documents.css";

type Doc = {
  id: number;
  nom: string;
  statut: string;
  extraits: number;
};
function Documents() {
  const [documents, setDocuments] = useState<Doc[]>([]);

  useEffect(() => {
    getDocuments()
      .then((reponse) => setDocuments(reponse.data))
      .catch(() => console.log("Impossible de charger les documents"));
}, []);

const handleUpload = async(e: React.ChangeEvent<HTMLInputElement>) => {
  const fichier = e.target.files?.[0];
  if (!fichier) return;
   try {
    await uploadDocument(fichier);
    const reponse = await getDocuments();
    setDocuments(reponse.data);
  } catch {
    console.log("Erreur lors de l'upload");
  }
};
  return (
    <div className="documents-page">
      <header className="documents-header">
        <h1>Mes documents</h1>
        <div className="header-actions">
          <Link to="/chat" className="nav-link">Chat →</Link>
          <Link to="/" className="nav-link">Déconnexion</Link>
          <div className="avatar">L</div>
        </div>
      </header>

      <label className="dropzone">
        <input type="file" hidden onChange={handleUpload} />
        <div className="dropzone-icon">↑</div>
        <p>Glisse un fichier ici ou clique pour importer</p>
      </label>
  

    <div className="doc-list">
      {documents.map((doc) => (
        <div className="doc-item" key={doc.id}>
          <span className="doc-icon">📄</span>
          <div className="doc-info">
            <span className="doc-name">{doc.nom}</span>
            <span className="doc-status">
              {doc.statut === "traite"
                ? `Traité · ${doc.extraits} extraits`
                : "Traitement en cours…"}
            </span>
          </div>
          {doc.statut === "traite" ? (
            <span className="doc-check">✓</span>
          ) : (
            <span className="doc-loading">⏳</span>
          )}
    </div>
  ))}
</div>
     

        

      </div>
    
  );
}

export default Documents;