import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { logout } from "../../apis/auth";
import "./TuteurLayout.css";

function TuteurLayout() {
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
      path: "/tuteur/dashboard",
      icon: "bi-grid",
    },
    {
      title: "Mes offres de stage",
      path: "/tuteur/offres",
      icon: "bi-briefcase",
    },
    {
      title: "Candidatures reçues",
      path: "/tuteur/candidatures",
      icon: "bi-file-earmark-text",
    },
    {
      title: "Documents des étudiants",
      path: "/tuteur/documents",
      icon: "bi-folder2-open",
    },
    {
      title: "Évaluations",
      path: "/tuteur/evaluations",
      icon: "bi-clipboard-check",
    },
  ];

  return (
    <div className="tuteur-layout">
      <aside className="tuteur-sidebar">
        <div className="tuteur-sidebar-brand">
          <i className="bi bi-mortarboard-fill"></i>
          <span>Gestion PFE</span>
        </div>

        <div className="tuteur-sidebar-section">
          <small>ESPACE TUTEUR</small>
        </div>

        <nav className="tuteur-sidebar-menu">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                isActive ? "tuteur-sidebar-link active" : "tuteur-sidebar-link"
              }
            >
              <i className={`bi ${item.icon}`}></i>
              <span>{item.title}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="tuteur-main">
        <header className="tuteur-navbar">
          <div>
            <h5>Espace tuteur</h5>
          </div>

          <div className="tuteur-navbar-user">
            <div className="tuteur-user-avatar">
              <i className="bi bi-person-fill"></i>
            </div>

            <div className="tuteur-user-info">
              <strong>
                {user?.prenom} {user?.nom}
              </strong>
              <small>Tuteur professionnel</small>
            </div>

            <button className="tuteur-logout-button" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right"></i>
              Déconnexion
            </button>
          </div>
        </header>

        <main className="tuteur-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default TuteurLayout;
