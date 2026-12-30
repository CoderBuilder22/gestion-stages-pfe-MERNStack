import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { logout } from "../../apis/auth";
import "./EnseignantLayout.css";

function EnseignantLayout() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Erreur de déconnexion", error);
    } finally {
      localStorage.removeItem("user");
      navigate("/login", { replace: true });
    }
  };

  const menuItems = [
    {
      title: "Tableau de bord",
      path: "/enseignant/dashboard",
      icon: "bi-grid",
    },
    {
      title: "Liste des étudiants",
      path: "/enseignant/etudiants",
      icon: "bi-people",
    },
    {
      title: "Demandes d'encadrement",
      path: "/enseignant/demandes",
      icon: "bi-envelope-paper",
    },
    {
      title: "Mes sujets PFE",
      path: "/enseignant/sujets",
      icon: "bi-journal-text",
    },
    {
      title: "Documents des étudiants",
      path: "/enseignant/documents",
      icon: "bi-file-earmark-check",
    },
    {
      title: "Évaluations",
      path: "/enseignant/evaluations",
      icon: "bi-clipboard-check",
    },
  ];

  return (
    <div className="enseignant-layout">
      <aside className="enseignant-sidebar">
        <div className="enseignant-sidebar-brand">
          <i className="bi bi-mortarboard-fill"></i>
          <span>Gestion PFE</span>
        </div>

        <div className="enseignant-sidebar-section">
          <small>ESPACE ENSEIGNANT</small>
        </div>

        <nav className="enseignant-sidebar-menu">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end
              className={({ isActive }) =>
                isActive
                  ? "enseignant-sidebar-link active"
                  : "enseignant-sidebar-link"
              }
            >
              <i className={`bi ${item.icon}`}></i>
              <span>{item.title}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="enseignant-main">
        <header className="enseignant-navbar">
          <div>
            <h5>Espace enseignant</h5>
          </div>

          <div className="enseignant-navbar-user">
            <div className="enseignant-user-info">
              <strong>
                {user?.prenom} {user?.nom}
              </strong>
              <small>Enseignant</small>
            </div>

            <button className="enseignant-logout-button" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right"></i>
              Déconnexion
            </button>
          </div>
        </header>

        <main className="enseignant-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default EnseignantLayout;
