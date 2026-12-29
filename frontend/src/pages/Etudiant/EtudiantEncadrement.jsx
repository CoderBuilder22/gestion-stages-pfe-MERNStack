import { useEffect, useState } from "react";

import {
  getEnseignants,
  createDemandeEncadrement,
  getDemandesEtudiant,
} from "../../apis/demandeEncadrement";

import "./EtudiantEncadrement.css";

function EtudiantEncadrement() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const etudiantId = user?._id || user?.id;

  const [enseignants, setEnseignants] = useState([]);
  const [demandes, setDemandes] = useState([]);
  const [selectedEnseignants, setSelectedEnseignants] = useState([]);
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (etudiantId) {
      chargerDonnees();
    } else {
      setError("Impossible de retrouver votre compte étudiant.");
      setLoading(false);
    }
  }, [etudiantId]);

  const chargerDonnees = async () => {
    try {
      setLoading(true);
      setError("");

      const [enseignantsData, demandesData] = await Promise.all([
        getEnseignants(),
        getDemandesEtudiant(etudiantId),
      ]);

      setEnseignants(enseignantsData);
      setDemandes(demandesData);
    } catch (err) {
      setError(
        err.response?.data?.message || "Erreur lors du chargement des données.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSelectEnseignant = (enseignantId) => {
    setSelectedEnseignants((previous) =>
      previous.includes(enseignantId)
        ? previous.filter((id) => id !== enseignantId)
        : [...previous, enseignantId],
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (selectedEnseignants.length === 0) {
      setError("Veuillez sélectionner au moins un enseignant.");
      return;
    }

    if (!message.trim()) {
      setError("Veuillez décrire votre projet PFE.");
      return;
    }

    try {
      setSending(true);

      const response = await createDemandeEncadrement({
        etudiantId,
        enseignantsIds: selectedEnseignants,
        message,
      });

      setSuccess(response.message);
      setSelectedEnseignants([]);
      setMessage("");

      const updatedDemandes = await getDemandesEtudiant(etudiantId);
      setDemandes(updatedDemandes);
    } catch (err) {
      setError(
        err.response?.data?.message || "Erreur lors de l'envoi des demandes.",
      );
    } finally {
      setSending(false);
    }
  };

  const getStatusClass = (statut) => {
    switch (statut) {
      case "Acceptée":
        return "status-accepted";
      case "Refusée":
        return "status-refused";
      default:
        return "status-pending";
    }
  };

  if (loading) {
    return (
      <div className="encadrement-loading">
        <div className="spinner-border text-primary"></div>
        <p>Chargement des données...</p>
      </div>
    );
  }

  return (
    <div className="encadrement-page">
      <div className="encadrement-header">
        <div>
          <h2>Demande d'encadrement</h2>
          <p>
            Contactez les enseignants pour demander l'encadrement de votre
            projet PFE.
          </p>
        </div>
        <div className="encadrement-header-icon">
          <i className="bi bi-person-workspace"></i>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          <i className="bi bi-exclamation-circle me-2"></i>
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <i className="bi bi-check-circle me-2"></i>
          {success}
        </div>
      )}

      {/* Request form */}
      <div className="encadrement-card">
        <div className="encadrement-card-title">
          <div>
            <h4>Nouvelle demande</h4>
            <p>Sélectionnez les enseignants que vous souhaitez contacter.</p>
          </div>
          <span className="selection-count">
            {selectedEnseignants.length} sélectionné(s)
          </span>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="enseignants-grid">
            {enseignants.length === 0 ? (
              <p className="text-muted">Aucun enseignant disponible.</p>
            ) : (
              enseignants.map((enseignant) => (
                <label
                  key={enseignant._id}
                  className={`enseignant-option ${
                    selectedEnseignants.includes(enseignant._id)
                      ? "selected"
                      : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedEnseignants.includes(enseignant._id)}
                    onChange={() => handleSelectEnseignant(enseignant._id)}
                  />

                  <div className="enseignant-avatar">
                    <i className="bi bi-person-fill"></i>
                  </div>

                  <div className="enseignant-info">
                    <h5>
                      {enseignant.prenom} {enseignant.nom}
                    </h5>
                    <p>{enseignant.grade || "Enseignant"}</p>
                    <small>{enseignant.email}</small>
                  </div>

                  <i className="bi bi-check-circle-fill selected-icon"></i>
                </label>
              ))
            )}
          </div>

          <div className="encadrement-message">
            <label htmlFor="message">Description de votre projet PFE</label>

            <textarea
              id="message"
              rows="5"
              placeholder="Présentez votre idée de projet, ses objectifs et les technologies envisagées..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>

          <div className="encadrement-form-footer">
            <button
              type="submit"
              className="btn-send-demande"
              disabled={sending || enseignants.length === 0}
            >
              {sending ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Envoi en cours...
                </>
              ) : (
                <>
                  <i className="bi bi-send me-2"></i>
                  Envoyer les demandes
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Requests history */}
      <div className="encadrement-card demandes-history">
        <div className="encadrement-card-title">
          <div>
            <h4>Mes demandes envoyées</h4>
            <p>Suivez l'état de vos demandes d'encadrement.</p>
          </div>
          <span className="demandes-count">{demandes.length} demande(s)</span>
        </div>

        {demandes.length === 0 ? (
          <div className="empty-demandes">
            <i className="bi bi-inbox"></i>
            <h5>Aucune demande envoyée</h5>
            <p>Vos demandes d'encadrement apparaîtront ici.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table encadrement-table">
              <thead>
                <tr>
                  <th>Enseignant</th>
                  <th>Email</th>
                  <th>Message</th>
                  <th>Date d'envoi</th>
                  <th>Statut</th>
                </tr>
              </thead>

              <tbody>
                {demandes.map((demande) => (
                  <tr key={demande._id}>
                    <td>
                      <strong>
                        {demande.enseignant
                          ? `${demande.enseignant.prenom} ${demande.enseignant.nom}`
                          : "Enseignant supprimé"}
                      </strong>
                    </td>

                    <td>{demande.enseignant?.email || "-"}</td>

                    <td className="message-cell">{demande.message}</td>

                    <td>
                      {new Date(demande.createdAt).toLocaleDateString("fr-FR")}
                    </td>

                    <td>
                      <span
                        className={`demande-status ${getStatusClass(
                          demande.statut,
                        )}`}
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
    </div>
  );
}

export default EtudiantEncadrement;
