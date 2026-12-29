import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getOffres } from "../../apis/offreStage";
import { getCandidatures } from "../../apis/candidature";

import "./TuteurDashboard.css";

function getList(response) {
  const result = response?.data ?? response;

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.candidatures)) return result.candidatures;

  return [];
}

function getId(value) {
  if (!value) return "";
  return typeof value === "object" ? value._id : value;
}

function TuteurDashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [offres, setOffres] = useState([]);
  const [candidatures, setCandidatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);

        const [offresResponse, candidaturesResponse] = await Promise.all([
          getOffres(),
          getCandidatures(),
        ]);

        const allOffres = getList(offresResponse);
        const allCandidatures = getList(candidaturesResponse);

        const myOffres = allOffres.filter(
          (offre) => getId(offre.tuteur) === user?.id,
        );

        const myOffreIds = myOffres.map((offre) => offre._id);

        const myCandidatures = allCandidatures.filter((candidature) =>
          myOffreIds.includes(getId(candidature.offreStage)),
        );

        setOffres(myOffres);
        setCandidatures(myCandidatures);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Erreur lors du chargement du tableau de bord.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [user?.id]);

  const totalOffres = offres.length;

  const offresPubliees = offres.filter(
    (offre) => offre.statut === "Publiee",
  ).length;

  const offresBrouillon = offres.filter(
    (offre) => offre.statut === "Brouillon",
  ).length;

  const totalCandidatures = candidatures.length;

  const candidaturesEnAttente = candidatures.filter(
    (candidature) => candidature.statut === "En attente",
  ).length;

  const candidaturesAcceptees = candidatures.filter(
    (candidature) => candidature.statut === "Acceptee",
  ).length;

  const recentCandidatures = [...candidatures]
    .sort((a, b) => new Date(b.dateCandidature) - new Date(a.dateCandidature))
    .slice(0, 5);

  if (loading) {
    return (
      <div className="text-center p-5">
        <div className="spinner-border text-primary"></div>
        <p className="mt-2">Chargement du tableau de bord...</p>
      </div>
    );
  }

  return (
    <div className="tuteur-dashboard">
      <div className="tuteur-dashboard-header">
        <div>
          <h2>
            Bonjour, {user?.prenom} {user?.nom}
          </h2>
          <p>Bienvenue dans votre espace de gestion des stages.</p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* STATISTICS */}

      <div className="row g-4 mb-4">
        <div className="col-md-6 col-xl-3">
          <div className="tuteur-stat-card">
            <div className="tuteur-stat-icon blue">
              <i className="bi bi-briefcase"></i>
            </div>
            <div>
              <p>Total des offres</p>
              <h3>{totalOffres}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-xl-3">
          <div className="tuteur-stat-card">
            <div className="tuteur-stat-icon green">
              <i className="bi bi-check-circle"></i>
            </div>
            <div>
              <p>Offres publiées</p>
              <h3>{offresPubliees}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-xl-3">
          <div className="tuteur-stat-card">
            <div className="tuteur-stat-icon orange">
              <i className="bi bi-clock-history"></i>
            </div>
            <div>
              <p>Candidatures en attente</p>
              <h3>{candidaturesEnAttente}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-xl-3">
          <div className="tuteur-stat-card">
            <div className="tuteur-stat-icon purple">
              <i className="bi bi-people"></i>
            </div>
            <div>
              <p>Total candidatures</p>
              <h3>{totalCandidatures}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* SECONDARY STATISTICS */}

      <div className="row g-4 mb-4">
        <div className="col-md-6">
          <div className="tuteur-info-card">
            <div className="d-flex justify-content-between">
              <h5>Offres en brouillon</h5>
              <i className="bi bi-file-earmark-text text-warning fs-4"></i>
            </div>
            <h2>{offresBrouillon}</h2>
            <p className="text-muted mb-0">Offres non encore publiées</p>
          </div>
        </div>

        <div className="col-md-6">
          <div className="tuteur-info-card">
            <div className="d-flex justify-content-between">
              <h5>Candidatures acceptées</h5>
              <i className="bi bi-check-circle text-success fs-4"></i>
            </div>
            <h2>{candidaturesAcceptees}</h2>
            <p className="text-muted mb-0">Candidatures acceptées</p>
          </div>
        </div>
      </div>

      {/* RECENT APPLICATIONS */}

      <div className="tuteur-table-card">
        <div className="tuteur-table-header">
          <div>
            <h5>Dernières candidatures</h5>
            <p>Les candidatures reçues récemment</p>
          </div>

          <Link
            to="/tuteur/candidatures"
            className="btn btn-outline-primary btn-sm"
          >
            Voir toutes
          </Link>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Étudiant</th>
                <th>Offre</th>
                <th>Date</th>
                <th>Statut</th>
              </tr>
            </thead>

            <tbody>
              {recentCandidatures.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-4">
                    Aucune candidature reçue.
                  </td>
                </tr>
              ) : (
                recentCandidatures.map((candidature) => (
                  <tr key={candidature._id}>
                    <td>
                      {candidature.etudiant
                        ? `${candidature.etudiant.prenom} ${candidature.etudiant.nom}`
                        : "-"}
                    </td>

                    <td>{candidature.offreStage?.titre || "-"}</td>

                    <td>
                      {candidature.dateCandidature
                        ? new Date(
                            candidature.dateCandidature,
                          ).toLocaleDateString("fr-FR")
                        : "-"}
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          candidature.statut === "Acceptee"
                            ? "bg-success"
                            : candidature.statut === "Refusee"
                              ? "bg-danger"
                              : "bg-warning text-dark"
                        }`}
                      >
                        {candidature.statut}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default TuteurDashboard;
