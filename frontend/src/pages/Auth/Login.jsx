import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../../apis/auth";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const data = await login(email, motDePasse);

      localStorage.setItem("user", JSON.stringify(data.user));

      switch (data.user.role) {
        case "Administrateur":
          navigate("/admin/dashboard", { replace: true });
          break;

        case "Etudiant":
          navigate("/etudiant/dashboard", { replace: true });
          break;

        case "Enseignant":
          navigate("/enseignant/dashboard", { replace: true });
          break;

        case "Tuteur":
          navigate("/tuteur/dashboard", { replace: true });
          break;

        case "Jury":
          navigate("/jury/dashboard", { replace: true });
          break;

        default:
          localStorage.removeItem("user");
          setError("Rôle utilisateur non reconnu.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la connexion.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">
            <i className="bi bi-mortarboard-fill"></i>
          </div>

          <h2>Gestion des stages PFE</h2>
          <p>Connectez-vous à votre espace</p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Adresse email</label>

            <div className="login-input">
              <i className="bi bi-envelope"></i>

              <input
                type="email"
                placeholder="Votre adresse email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label">Mot de passe</label>

            <div className="login-input">
              <i className="bi bi-lock"></i>

              <input
                type="password"
                placeholder="Votre mot de passe"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
