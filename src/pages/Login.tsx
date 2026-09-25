import logo from "../assets/logo.png";
import "./Login.css";

function Login() {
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

          <form>
            <label>Email</label>
            <input type="email" placeholder="nom@entreprise.com" />

            <label>Mot de passe</label>
            <input type="password" placeholder="••••••••" />

            <div className="login-options">
              <label className="remember">
                <input type="checkbox" /> Se souvenir de moi
              </label>
              <span className="forgot">Mot de passe oublié ?</span>
            </div>

            <button type="submit">Se connecter</button>
          </form>

          <p className="signup">Pas encore de compte ? Créer un compte</p>
        </div>
      </div>
    </div>
  );
}

export default Login;