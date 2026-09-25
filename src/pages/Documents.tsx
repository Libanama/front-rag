import "./Documents.css";

function Documents() {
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
        <div className="doc-item">
          <span className="doc-icon">📄</span>
          <div className="doc-info">
            <span className="doc-name">procedures-rh.pdf</span>
            <span className="doc-status">Traité · 12 extraits</span>
          </div>
          <span className="doc-check">✔</span>
        </div>

        <div className="doc-item">
          <span className="doc-icon">📄</span>
          <div className="doc-info">
            <span className="doc-name">faq-produit.pdf</span>
            <span className="doc-status">Traitement en cours…</span>
          </div>
          <span className="doc-loading">⏳</span>
        </div>

        <div className="doc-item">
        <span className="doc-icon">📄</span>
        <div className="doc-info">
          <span className="doc-name">reglement-interne.pdf</span>
          <span className="doc-status">Traité · 8 extraits</span>
        </div>
        <span className="doc-check">✔</span>
      </div>
      </div>
    </div>
  );
}

export default Documents;