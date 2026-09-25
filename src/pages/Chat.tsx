import "./Chat.css";

function Chat() {
  return (
    <div className="chat-page">
      <header className="chat-header">
        <h1>Poser une question</h1>
      </header>

      <div className="chat-messages">
        <div className="message user">
          Quelle est la procédure pour poser un congé ?
        </div>

      <div className="message assistant">
        <p className="answer">
          La demande se fait 15 jours à l'avance via le portail RH, puis
          validation par le manager.
        </p>
      </div>

      <div className="sources">
        <span className="sources-label">SOURCES</span>
        <span className="source-item">📄 procedures-rh.pdf · p.4</span>
      </div>
            </div>

      <div className="chat-input">
        <input type="text" placeholder="Ta question…" />
        <button className="send-btn">↑</button>
      </div>
    </div>
  );
}

export default Chat;