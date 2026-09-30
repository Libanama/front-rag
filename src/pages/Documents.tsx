import { Link } from "react-router-dom";
import { useState } from "react";
import "./Documents.css";

function Documents() {
  const [documents, setDocuments] = useState([
  { id: 1, nom: "procedures-rh.pdf", statut: "traite", extraits: 12 },
  { id: 2, nom: "faq-produit.pdf", statut: "en_cours", extraits: 0 },
  { id: 3, nom: "reglement-interne.pdf", statut: "traite", extraits: 8 },
]);

const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  const fichier = e.target.files?.[0];
  if (!fichier) return;

  const id = Date.now();
  const nouveauDoc = { id, nom: fichier.name, statut: "en_cours", extraits: 0 };
  setDocuments((prev) => [nouveauDoc, ...prev]);

  setTimeout(() => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === id ? { ...doc, statut: "traite", extraits: 10 } : doc
      )
    );
  }, 2000);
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