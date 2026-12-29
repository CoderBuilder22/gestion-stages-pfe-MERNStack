import { useEffect, useState } from "react";
import {
  getDemandesEnseignant,
  updateDemandeStatut,
} from "../../apis/demandeEncadrement";
import "./EnseignantDemandesEncadrement.css";

function EnseignantDemandesEncadrement() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const enseignantId = user?._id || user?.id;

  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);
  const [filter, setFilter] = useState("Toutes");

  useEffect(() => {
    fetchDemandes();
  }, []);

  const fetchDemandes = async () => {
    if (!enseignantId) {
      setError("Impossible de retrouver votre compte enseignant.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getDemandesEnseignant(enseignantId);
      setDemandes(response);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Erreur lors du chargement des demandes.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatut = async (demandeId, statut) => {
    const confirmation = window.confirm(
      statut === "Acceptée"
        ? "Voulez-vous accepter cette demande d'encadrement ?"
        : "Voulez-vous refuser cette demande d'encadrement ?",
    );

    if (!confirmation) return;

    try {
      setActionLoading(demandeId);

      const response = await updateDemandeStatut(
        demandeId,
        enseignantId,
        statut,
      );

      setDemandes((previous) =>
        previous.map((demande) =>
          demande._id === demandeId ? response.demande : demande,
        ),
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Erreur lors de la modification du statut.",
      );
    } finally {
      setActionLoading(null);
    }
  };

  const demandesEnAttente = demandes.filter(
    (demande) => demande.statut === "En attente",
  ).length;

  const demandesAcceptees = demandes.filter(
    (demande) => demande.statut === "Acceptée",
  ).length;

  const demandesRefusees = demandes.filter(
    (demande) => demande.statut === "Refusée",
  ).length;

  const filteredDemandes = demandes.filter(
    (demande) => filter === "Toutes" || demande.statut === filter,
  );

  const getStatusClass = (statut) => {
    if (statut === "Acceptée") return "demande-status-accepted";
    if (statut === "Refusée") return "demande-status-refused";
    return "demande-status-pending";
  };

  return (
    <div className="enseignant-demandes-page">
      <div className="enseignant-page-header">
        <div>
          <h2>Demandes d'encadrement</h2>
          <p>Consultez et gérez les demandes envoyées par les étudiants.</p>
        </div>

        <button
          className="enseignant-demandes-refresh"
          onClick={fetchDemandes}
          disabled={loading}
        >
          <i className="bi bi-arrow-clockwise me-1"></i>
          Actualiser
        </button>
      </div>

      <div className="enseignant-demandes-stats">
        <div className="enseignant-demande-stat">
          <div className="demande-stat-icon pending">
            <i className="bi bi-clock-history"></i>
          </div>
          <div>
            <h3>{demandesEnAttente}</h3>
            <p>En attente</p>
          </div>
        </div>

        <div className="enseignant-demande-stat">
          <div className="demande-stat-icon accepted">
            <i className="bi bi-check-circle"></i>
          </div>
          <div>
            <h3>{demandesAcceptees}</h3>
            <p>Acceptées</p>
          </div>
        </div>

        <div className="enseignant-demande-stat">
          <div className="demande-stat-icon refused">
            <i className="bi bi-x-circle"></i>
          </div>
          <div>
            <h3>{demandesRefusees}</h3>
            <p>Refusées</p>
          </div>
        </div>
      </div>

      <div className="enseignant-demandes-card">
        <div className="enseignant-demandes-card-header">
          <div>
            <h4>Liste des demandes</h4>
            <p>Demandes reçues de la part des étudiants.</p>
          </div>

          <select
            className="form-select demande-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="Toutes">Toutes les demandes</option>
            <option value="En attente">En attente</option>
            <option value="Acceptée">Acceptées</option>
            <option value="Refusée">Refusées</option>
          </select>
        </div>

        {loading ? (
          <div className="enseignant-loading">
            <div className="spinner-border text-primary"></div>
            <p>Chargement des demandes...</p>
          </div>
        ) : error ? (
          <div className="alert alert-danger">
            {error}
            <button
              className="btn btn-sm btn-outline-danger ms-3"
              onClick={fetchDemandes}
            >
              Réessayer
            </button>
          </div>
        ) : filteredDemandes.length === 0 ? (
          <div className="enseignant-demandes-empty">
            <i className="bi bi-inbox"></i>
            <h5>Aucune demande</h5>
            <p>Aucune demande ne correspond à ce filtre.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table enseignant-demandes-table">
              <thead>
                <tr>
                  <th>Étudiant</th>
                  <th>Email</th>
                  <th>Description du projet</th>
                  <th>Date</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredDemandes.map((demande) => (
                  <tr key={demande._id}>
                    <td>
                      <div className="enseignant-student-name">
                        <div className="enseignant-student-avatar">
                          {demande.etudiant?.prenom?.charAt(0)}
                          {demande.etudiant?.nom?.charAt(0)}
                        </div>

                        <strong>
                          {demande.etudiant
                            ? `${demande.etudiant.prenom} ${demande.etudiant.nom}`
                            : "Étudiant supprimé"}
                        </strong>
                      </div>
                    </td>

                    <td>{demande.etudiant?.email || "-"}</td>

                    <td className="demande-message">{demande.message}</td>

                    <td>
                      {demande.createdAt
                        ? new Date(demande.createdAt).toLocaleDateString(
                            "fr-FR",
                          )
                        : "-"}
                    </td>

                    <td>
                      <span
                        className={`enseignant-demande-status ${getStatusClass(
                          demande.statut,
                        )}`}
                      >
                        {demande.statut}
                      </span>
                    </td>

                    <td>
                      {demande.statut === "En attente" ? (
                        <div className="demande-actions">
                          <button
                            className="demande-accept-button"
                            title="Accepter"
                            disabled={actionLoading === demande._id}
                            onClick={() =>
                              handleUpdateStatut(demande._id, "Acceptée")
                            }
                          >
                            {actionLoading === demande._id ? (
                              <span className="spinner-border spinner-border-sm"></span>
                            ) : (
                              <i className="bi bi-check-lg"></i>
                            )}
                          </button>

                          <button
                            className="demande-refuse-button"
                            title="Refuser"
                            disabled={actionLoading === demande._id}
                            onClick={() =>
                              handleUpdateStatut(demande._id, "Refusée")
                            }
                          >
                            <i className="bi bi-x-lg"></i>
                          </button>
                        </div>
                      ) : (
                        <span className="text-muted">Traitée</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default EnseignantDemandesEncadrement;
