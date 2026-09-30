import "./Documents.css";

function Documents() {
  const documents = [
  { id: 1, nom: "procedures-rh.pdf", statut: "traite", extraits: 12 },
  { id: 2, nom: "faq-produit.pdf", statut: "en_cours", extraits: 0 },
  { id: 3, nom: "reglement-interne.pdf", statut: "traite", extraits: 8 },
];
  return (
    <div className="documents-page">
      <header className="documents-header">
        <h1>Mes documents</h1>
        <div className="avatar">L</div>
      </header>

      <div className="dropzone">
        <div className="dropzone-icon">↑</div>
        <p>Glisse un fichier ici ou clique pour importer</p>
      </div>
  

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