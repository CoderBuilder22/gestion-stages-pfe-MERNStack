import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { logout } from "../apis/auth";
import "./AdminLayout.css";

function AdminLayout() {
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
      path: "/admin/dashboard",
      icon: "bi-grid",
    },
    {
      title: "Gestion des utilisateurs",
      path: "/admin/utilisateurs",
      icon: "bi-people",
    },
    {
      title: "Entreprises",
      path: "/admin/entreprises",
      icon: "bi-building",
    },
    {
      title: "Filières",
      path: "/admin/filieres",
      icon: "bi-diagram-3",
    },
    {
      title: "Campagnes",
      path: "/admin/campagnes",
      icon: "bi-calendar-event",
    },
    {
      title: "Offres de stage",
      path: "/admin/offres",
      icon: "bi-briefcase",
    },
    {
      title: "Sujets PFE",
      path: "/admin/sujets",
      icon: "bi-journal-text",
    },
    {
      title: "Candidatures",
      path: "/admin/candidatures",
      icon: "bi-file-earmark-text",
    },
    {
      title: "Dossiers de stage",
      path: "/admin/dossiers",
      icon: "bi-folder2-open",
    },
    {
      title: "Soutenances",
      path: "/admin/soutenances",
      icon: "bi-mortarboard",
    },
  ];

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <i className="bi bi-mortarboard-fill"></i>
          <span>Gestion PFE</span>
        </div>

        <div className="sidebar-section">
          <small>MENU PRINCIPAL</small>
        </div>

        <nav className="sidebar-menu">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                isActive ? "sidebar-link active" : "sidebar-link"
              }
            >
              <i className={`bi ${item.icon}`}></i>
              <span>{item.title}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="admin-main">
        <header className="admin-navbar">
          <div>
            <h5>Espace administrateur</h5>
          </div>

          <div className="navbar-user">
            <div className="user-info">
              <strong>
                {user?.prenom} {user?.nom}
              </strong>
              <small>Administrateur</small>
            </div>

            <button className="logout-button" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right"></i>
              Déconnexion
            </button>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
