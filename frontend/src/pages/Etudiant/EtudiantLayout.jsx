import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { logout } from "../../apis/auth";
import "./EtudiantLayout.css";

function EtudiantLayout() {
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
      path: "/etudiant/dashboard",
      icon: "bi-grid",
    },
    {
      title: "Offres de stage",
      path: "/etudiant/offres",
      icon: "bi-briefcase",
    },
    {
      title: "Sujets PFE",
      path: "/etudiant/sujets",
      icon: "bi-journal-text",
    },
    {
      title: "Mes candidatures",
      path: "/etudiant/candidatures",
      icon: "bi-file-earmark-text",
    },
    {
      title: "Mon dossier",
      path: "/etudiant/dossier",
      icon: "bi-folder2-open",
    },
    {
      title: "Demande d'encadrement",
      path: "/etudiant/encadrement",
      icon: "bi-person-workspace",
    },
  ];

  return (
    <div className="etudiant-layout">
      <aside className="etudiant-sidebar">
        <div className="etudiant-brand">
          <i className="bi bi-mortarboard-fill"></i>
          <span>Gestion PFE</span>
        </div>

        <div className="etudiant-section">MENU PRINCIPAL</div>

        <nav className="etudiant-menu">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                isActive ? "etudiant-link active" : "etudiant-link"
              }
            >
              <i className={`bi ${item.icon}`}></i>
              <span>{item.title}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="etudiant-main">
        <header className="etudiant-navbar">
          <h5>Espace étudiant</h5>

          <div className="etudiant-user">
            <div className="etudiant-user-info">
              <strong>
                {user?.prenom} {user?.nom}
              </strong>
              <small>Étudiant</small>
            </div>

            <button className="etudiant-logout" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right"></i>
              Déconnexion
            </button>
          </div>
        </header>

        <main className="etudiant-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default EtudiantLayout;
