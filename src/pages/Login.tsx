import { login } from "../services/api";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import logo from "../assets/logo.png";
import "./Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setErreur("");
  try {
    const reponse = await login(email, motDePasse);
    localStorage.setItem("token", reponse.data.token);
    navigate("/documents");
  } catch {
    setErreur("Email ou mot de passe incorrect, ou serveur indisponible.");
  }
};
  const navigate = useNavigate();
  const [voirMdp, setVoirMdp] = useState(false);
  const [infoMdp, setInfoMdp] = useState("");
  const [erreur, setErreur] = useState("");
  const handleForgot = () => {
  if (email.trim() === "") {
    setInfoMdp("Entre d'abord ton adresse email ci-dessus.");
  } else {
    setInfoMdp(`Un lien de réinitialisation a été envoyé à ${email}.`);
  }
};

  return (
    <div className="login-layout">
      <div className="login-left">
        <div className="brand">
          <img src={logo} alt="Logo" className="brand-logo" />
          <span className="brand-name">Assistant IA</span>
        </div>
        <div className="brand-text">
          <h2>Vos documents,<br />enfin utiles.</h2>
          <p>Posez une question, obtenez une réponse sourcée en quelques secondes.</p>
          <ul>
            <li>Réponses fiables et citées</li>
            <li>Vos données restent privées</li>
          </ul>
        </div>
      </div>

      <div className="login-right">
        <div className="login-form">
          <h1>Bon retour</h1>
          <p className="subtitle">Connecte-toi pour accéder à tes documents</p>

          <form onSubmit={handleSubmit}>
            {erreur && <p className="erreur">{erreur}</p>}
            <label>Email</label>
            <input
            type="email"
            placeholder="nom@entreprise.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />

            <div className="password-field">
              <input
                type={voirMdp ? "text" : "password"}
                placeholder="••••••••"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="toggle-mdp"
                onClick={() => setVoirMdp(!voirMdp)}
              >
                {voirMdp ? "🙈" : "👁"}
              </button>
            </div>

            <div className="login-options">
              <label className="remember">
                <input type="checkbox" /> Se souvenir de moi
              </label>
              <span className="forgot" onClick={handleForgot}>
                Mot de passe oublié ?
              </span>
            </div>

            <button type="submit">Se connecter</button>
            {infoMdp && <p className="info-mdp">{infoMdp}</p>}
         
          </form>

          <p className="signup">Pas encore de compte ? Créer un compte</p>
        </div>
      </div>
    </div>
  );
}

export default Login;