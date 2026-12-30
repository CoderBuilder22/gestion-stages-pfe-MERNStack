import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";

import Login from "./pages/Auth/Login";
import EvaluationJury from "./pages/Shared/EvaluationJury";

// ADMIN
import AdminDashboard from "./pages/Admin/AdminDashboard";
import UserManagement from "./pages/Admin/UserManagement";
import EntrepriseManagement from "./pages/Admin/EntrepriseManagement";
import FiliereManagement from "./pages/Admin/FiliereManagement";
import CampagneManagement from "./pages/Admin/CampagneManagement";
import OffreStageManagement from "./pages/Admin/OffreStageManagement";
import SujetPFEManagement from "./pages/Admin/SujetPFEManagement";
import CandidatureManagement from "./pages/Admin/CandidatureManagement";
import SoutenanceManagement from "./pages/Admin/SoutenanceManagement";
import DossierStageManagement from "./pages/Admin/DossierStageManagement";

// TUTEUR
import TuteurLayout from "./pages/Tuteur/TuteurLayout";
import TuteurDashboard from "./pages/Tuteur/TuteurDashboard";
import TuteurOffres from "./pages/Tuteur/TuteurOffres";
import TuteurCandidatures from "./pages/Tuteur/TuteurCandidatures";
import TuteurDocuments from "./pages/Tuteur/TuteurDocuments";

// ETUDIANT
import EtudiantLayout from "./pages/Etudiant/EtudiantLayout";
import EtudiantDashboard from "./pages/Etudiant/EtudiantDashboard";
import EtudiantOffres from "./pages/Etudiant/EtudiantOffres";
import EtudiantSujets from "./pages/Etudiant/EtudiantSujets";
import EtudiantCandidatures from "./pages/Etudiant/EtudiantCandidatures";
import EtudiantDossier from "./pages/Etudiant/EtudiantDossier";
import EtudiantEncadrement from "./pages/Etudiant/EtudiantEncadrement";

// ENSEIGNANT
import EnseignantLayout from "./pages/Enseignant/EnseignantLayout";
import EnseignantDashboard from "./pages/Enseignant/EnseignantDashboard";
import EnseignantListeEtudiants from "./pages/Enseignant/EnseignantListeEtudiants";
import EnseignantDemandesEncadrement from "./pages/Enseignant/EnseignantDemandesEncadrement";
import EnseignantSujetsPFE from "./pages/Enseignant/EnseignantSujetsPFE";
import EnseignantDocuments from "./pages/Enseignant/EnseignantDocuments";

// COMPONENTS
import AdminLayout from "./components/AdminLayout";
import ProtectedRoute from "./components/ProtectedRoute";

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    localStorage.removeItem("user");
    return null;
  }
}

function getRole(user) {
  if (!user) return null;

  return (
    user.type || (typeof user.role === "object" ? user.role?.nom : user.role)
  );
}

function HomeRedirect() {
  const user = getUser();
  const role = getRole(user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (role) {
    case "Administrateur":
      return <Navigate to="/admin/dashboard" replace />;

    case "Tuteur":
      return <Navigate to="/tuteur/dashboard" replace />;

    case "Etudiant":
      return <Navigate to="/etudiant/dashboard" replace />;

    case "Enseignant":
      return <Navigate to="/enseignant/dashboard" replace />;

    default:
      return <Navigate to="/login" replace />;
  }
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />

        <Route path="/login" element={<Login />} />

        {/* ADMIN */}

        <Route element={<ProtectedRoute allowedRole="Administrateur" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />

            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="utilisateurs" element={<UserManagement />} />
            <Route path="entreprises" element={<EntrepriseManagement />} />
            <Route path="filieres" element={<FiliereManagement />} />
            <Route path="campagnes" element={<CampagneManagement />} />
            <Route path="offres" element={<OffreStageManagement />} />
            <Route path="sujets" element={<SujetPFEManagement />} />
            <Route path="candidatures" element={<CandidatureManagement />} />
            <Route path="soutenances" element={<SoutenanceManagement />} />
            <Route path="dossiers" element={<DossierStageManagement />} />
          </Route>
        </Route>

        {/* TUTEUR */}

        <Route element={<ProtectedRoute allowedRole="Tuteur" />}>
          <Route path="/tuteur" element={<TuteurLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />

            <Route path="dashboard" element={<TuteurDashboard />} />
            <Route path="offres" element={<TuteurOffres />} />
            <Route path="candidatures" element={<TuteurCandidatures />} />
            <Route path="documents" element={<TuteurDocuments />} />
            <Route path="evaluations" element={<EvaluationJury />} />
          </Route>
        </Route>

        {/* ETUDIANT */}

        <Route element={<ProtectedRoute allowedRole="Etudiant" />}>
          <Route path="/etudiant" element={<EtudiantLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />

            <Route path="dashboard" element={<EtudiantDashboard />} />
            <Route path="offres" element={<EtudiantOffres />} />
            <Route path="sujets" element={<EtudiantSujets />} />
            <Route path="candidatures" element={<EtudiantCandidatures />} />
            <Route path="dossier" element={<EtudiantDossier />} />
            <Route path="encadrement" element={<EtudiantEncadrement />} />
          </Route>
        </Route>

        {/* ENSEIGNANT */}

        <Route element={<ProtectedRoute allowedRole="Enseignant" />}>
          <Route path="/enseignant" element={<EnseignantLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />

            <Route path="dashboard" element={<EnseignantDashboard />} />

            <Route path="etudiants" element={<EnseignantListeEtudiants />} />

            <Route
              path="demandes"
              element={<EnseignantDemandesEncadrement />}
            />

            <Route path="sujets" element={<EnseignantSujetsPFE />} />

            <Route path="documents" element={<EnseignantDocuments />} />

            <Route path="evaluations" element={<EvaluationJury />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
