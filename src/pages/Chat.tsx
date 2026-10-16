import { Link } from "react-router-dom";
import { useState, Fragment } from "react";
import { poserQuestion } from "../services/api";
import "./Chat.css";

function Chat() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: "user",
      text: "Quelle est la procédure pour poser un congé ?",
      sources: [],
    },
    {
      id: 2,
      role: "assistant",
      text: "La demande se fait 15 jours à l'avance via le portail RH, puis validation par le gestionnaire.",
      sources: [{ fichier: "procedures-rh.pdf", page: 4 }],
    },
  ]);
  const [question, setQuestion] = useState("");

  const handleSend = async () => {
  if (question.trim() === "") return;

  const messageUser = { id: Date.now(), role: "user", text: question, sources: [] };
  setMessages((prev) => [...prev, messageUser]);
  setQuestion("");

  try {
    const reponse = await poserQuestion(question);
    const messageAssistant = {
      id: Date.now() + 1,
      role: "assistant",
      text: reponse.data.reponse,
      sources: reponse.data.sources,
    };
    setMessages((prev) => [...prev, messageAssistant]);
  } catch {
    console.log("Erreur lors de l'envoi de la question");
  }
};

  return (
    <div className="chat-page">
      <header className="chat-header">
        <Link to="/documents" className="nav-link">← Documents</Link>
        <h1>Poser une question</h1>
        <Link to="/" className="nav-link" style={{ marginLeft: "auto" }}>
           Déconnexion
        </Link>
      </header>

      <div className="chat-messages">
        {messages.map((msg) =>
          msg.role === "user" ? (
            <div className="message user" key={msg.id}>
              {msg.text}
            </div>
          ) : (
            <Fragment key={msg.id}>
              <div className="message assistant">
                <p className="answer">{msg.text}</p>
              </div>
              {msg.sources.length > 0 && (
                <div className="sources">
                  <span className="sources-label">SOURCES</span>
                  {msg.sources.map((s, i) => (
                    <span className="source-item" key={i}>
                      📄 {s.fichier} · p.{s.page}
                    </span>
                  ))}
                </div>
              )}
            </Fragment>
          )
        )}
      </div>

      <div className="chat-input">
      <input
        type="text"
        placeholder="Ta question…"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
      />
      <button className="send-btn" onClick={handleSend}>↑</button>
    </div>
    </div>
  );
}

export default Chat;