import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getDemandesEnseignant } from "../../apis/demandeEncadrement";
import { getUsers } from "../../apis/utilisateur";
import "./EnseignantDashboard.css";

function EnseignantDashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const enseignantId = user?._id || user?.id;

  const [demandes, setDemandes] = useState([]);
  const [totalEtudiants, setTotalEtudiants] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [demandesResponse, etudiantsResponse] = await Promise.all([
        getDemandesEnseignant(enseignantId),
        getUsers("Etudiant"),
      ]);

      setDemandes(demandesResponse || []);
      setTotalEtudiants(etudiantsResponse.users?.length || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Erreur lors du chargement du tableau de bord.",
      );
    } finally {
      setLoading(false);
    }
  };

  const enAttente = demandes.filter(
    (demande) => demande.statut === "En attente",
  ).length;

  const acceptees = demandes.filter(
    (demande) => demande.statut === "Acceptée",
  ).length;

  const refusees = demandes.filter(
    (demande) => demande.statut === "Refusée",
  ).length;

  const demandesRecentes = demandes.slice(0, 5);

  return (
    <div className="enseignant-dashboard">
      <div className="enseignant-page-header">
        <div>
          <h2>Tableau de bord</h2>
          <p>
            Bienvenue {user?.prenom} {user?.nom}, voici un aperçu de votre
            espace enseignant.
          </p>
        </div>

        <button
          className="enseignant-dashboard-refresh"
          onClick={fetchDashboard}
          disabled={loading}
        >
          <i className="bi bi-arrow-clockwise me-1"></i>
          Actualiser
        </button>
      </div>

      {loading ? (
        <div className="enseignant-dashboard-loading">
          <div className="spinner-border text-primary"></div>
          <p>Chargement du tableau de bord...</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger">
          {error}
          <button
            className="btn btn-sm btn-outline-danger ms-3"
            onClick={fetchDashboard}
          >
            Réessayer
          </button>
        </div>
      ) : (
        <>
          <div className="enseignant-dashboard-stats">
            <div className="enseignant-dashboard-stat">
              <div className="dashboard-stat-icon blue">
                <i className="bi bi-people-fill"></i>
              </div>
              <div>
                <h3>{totalEtudiants}</h3>
                <p>Total des étudiants</p>
              </div>
            </div>

            <div className="enseignant-dashboard-stat">
              <div className="dashboard-stat-icon orange">
                <i className="bi bi-clock-history"></i>
              </div>
              <div>
                <h3>{enAttente}</h3>
                <p>Demandes en attente</p>
              </div>
            </div>

            <div className="enseignant-dashboard-stat">
              <div className="dashboard-stat-icon green">
                <i className="bi bi-check-circle"></i>
              </div>
              <div>
                <h3>{acceptees}</h3>
                <p>Demandes acceptées</p>
              </div>
            </div>

            <div className="enseignant-dashboard-stat">
              <div className="dashboard-stat-icon red">
                <i className="bi bi-x-circle"></i>
              </div>
              <div>
                <h3>{refusees}</h3>
                <p>Demandes refusées</p>
              </div>
            </div>
          </div>

          <div className="enseignant-dashboard-actions">
            <Link
              to="/enseignant/demandes"
              className="enseignant-dashboard-action-card"
            >
              <div className="dashboard-action-icon">
                <i className="bi bi-envelope-paper"></i>
              </div>
              <div>
                <h5>Gérer les demandes</h5>
                <p>
                  Consultez, acceptez ou refusez les demandes d'encadrement.
                </p>
              </div>
              <i className="bi bi-arrow-right dashboard-action-arrow"></i>
            </Link>

            <Link
              to="/enseignant/etudiants"
              className="enseignant-dashboard-action-card"
            >
              <div className="dashboard-action-icon">
                <i className="bi bi-people"></i>
              </div>
              <div>
                <h5>Consulter les étudiants</h5>
                <p>Consultez les informations des étudiants inscrits.</p>
              </div>
              <i className="bi bi-arrow-right dashboard-action-arrow"></i>
            </Link>
          </div>

          <div className="enseignant-dashboard-recent">
            <div className="enseignant-dashboard-recent-header">
              <div>
                <h4>Demandes récentes</h4>
                <p>Les dernières demandes reçues.</p>
              </div>

              <Link to="/enseignant/demandes">
                Voir toutes les demandes
                <i className="bi bi-arrow-right ms-2"></i>
              </Link>
            </div>

            {demandesRecentes.length === 0 ? (
              <div className="enseignant-dashboard-empty">
                <i className="bi bi-inbox"></i>
                <p>Aucune demande d'encadrement reçue.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table enseignant-dashboard-table">
                  <thead>
                    <tr>
                      <th>Étudiant</th>
                      <th>Email</th>
                      <th>Date</th>
                      <th>Statut</th>
                    </tr>
                  </thead>

                  <tbody>
                    {demandesRecentes.map((demande) => (
                      <tr key={demande._id}>
                        <td>
                          {demande.etudiant
                            ? `${demande.etudiant.prenom} ${demande.etudiant.nom}`
                            : "Étudiant supprimé"}
                        </td>

                        <td>{demande.etudiant?.email || "-"}</td>

                        <td>
                          {demande.createdAt
                            ? new Date(demande.createdAt).toLocaleDateString(
                                "fr-FR",
                              )
                            : "-"}
                        </td>

                        <td>
                          <span
                            className={`dashboard-status ${
                              demande.statut === "Acceptée"
                                ? "accepted"
                                : demande.statut === "Refusée"
                                  ? "refused"
                                  : "pending"
                            }`}
                          >
                            {demande.statut}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default EnseignantDashboard;
