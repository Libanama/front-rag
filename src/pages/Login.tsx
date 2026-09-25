import "./Login.css";
function Login() {
  return (
    <div className="login-page">
      <h1>Bon retour</h1>
      <p>Connecte-toi pour accéder à tes documents</p>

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

      <p>Pas encore de compte ? Créer un compte</p>
    </div>
  );
}

export default Login;