import { useEffect, useState } from "react";
import {
  getDocumentsEnseignant,
  updateDocumentStatutEnseignant,
} from "../../apis/document";

import "./EnseignantDocuments.css";

const DOCUMENT_STATUSES = [
  { value: "En attente", label: "En attente" },
  { value: "Valide", label: "Validé" },
  { value: "Refuse", label: "Refusé" },
];

function EnseignantDocuments() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const enseignantId = user?._id || user?.id;

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchDocuments();
  }, [enseignantId]);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      if (!enseignantId) {
        throw new Error("Identifiant enseignant introuvable.");
      }

      const response = await getDocumentsEnseignant(enseignantId);

      setDocuments(response.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Erreur lors du chargement des documents.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (documentId, statut) => {
    setDocuments((previous) =>
      previous.map((document) =>
        document._id === documentId ? { ...document, statut } : document,
      ),
    );

    setSuccess("");
  };

  const saveStatus = async (document) => {
    try {
      setSavingId(document._id);
      setError("");
      setSuccess("");

      const response = await updateDocumentStatutEnseignant(
        enseignantId,
        document._id,
        document.statut,
      );

      setDocuments((previous) =>
        previous.map((item) =>
          item._id === document._id ? response.data : item,
        ),
      );

      setSuccess("Statut du document modifié avec succès.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Erreur lors de la modification du statut.",
      );

      await fetchDocuments();
    } finally {
      setSavingId(null);
    }
  };

  const getStudent = (document) => {
    return document.dossierStage?.etudiant;
  };

  const getDocumentUrl = (filePath) => {
    if (!filePath) return "#";

    if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
      return filePath;
    }

    return `http://localhost:5000${
      filePath.startsWith("/") ? "" : "/"
    }${filePath}`;
  };

  const getStatusClass = (statut) => {
    switch (statut) {
      case "Valide":
        return "document-validated";
      case "Refuse":
        return "document-refused";
      default:
        return "document-pending";
    }
  };

  const filteredDocuments = documents.filter((document) => {
    const student = getStudent(document);

    const studentName = student
      ? `${student.prenom || ""} ${student.nom || ""}`
      : "";

    return (
      document.nom?.toLowerCase().includes(search.toLowerCase()) ||
      document.type?.toLowerCase().includes(search.toLowerCase()) ||
      studentName.toLowerCase().includes(search.toLowerCase())
    );
  });

  const totalPending = documents.filter(
    (document) => document.statut === "En attente",
  ).length;

  const totalValidated = documents.filter(
    (document) => document.statut === "Valide",
  ).length;

  const totalRefused = documents.filter(
    (document) => document.statut === "Refuse",
  ).length;

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary"></div>
        <p className="mt-2">Chargement des documents...</p>
      </div>
    );
  }

  return (
    <div className="enseignant-documents-page">
      <div className="enseignant-documents-header">
        <div>
          <h2>Documents des étudiants</h2>
          <p>Consultez et validez les documents de vos étudiants encadrés.</p>
        </div>

        <button className="btn btn-primary" onClick={fetchDocuments}>
          <i className="bi bi-arrow-clockwise me-2"></i>
          Actualiser
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {success && <div className="alert alert-success">{success}</div>}

      <div className="enseignant-documents-stats">
        <div className="document-stat">
          <i className="bi bi-files"></i>
          <div>
            <h3>{documents.length}</h3>
            <span>Total documents</span>
          </div>
        </div>

        <div className="document-stat">
          <i className="bi bi-clock-history text-warning"></i>
          <div>
            <h3>{totalPending}</h3>
            <span>En attente</span>
          </div>
        </div>

        <div className="document-stat">
          <i className="bi bi-check-circle text-success"></i>
          <div>
            <h3>{totalValidated}</h3>
            <span>Validés</span>
          </div>
        </div>

        <div className="document-stat">
          <i className="bi bi-x-circle text-danger"></i>
          <div>
            <h3>{totalRefused}</h3>
            <span>Refusés</span>
          </div>
        </div>
      </div>

      <div className="enseignant-documents-card">
        <div className="documents-card-header">
          <h5>
            <i className="bi bi-folder2-open me-2"></i>
            Liste des documents
          </h5>

          <input
            type="text"
            className="form-control"
            placeholder="Rechercher un étudiant ou document..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {filteredDocuments.length === 0 ? (
          <div className="documents-empty">
            <i className="bi bi-file-earmark-x"></i>
            <h5>Aucun document trouvé</h5>
            <p>Aucun document ne correspond à votre recherche.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Étudiant</th>
                  <th>Document</th>
                  <th>Type</th>
                  <th>Date de dépôt</th>
                  <th>Statut</th>
                  <th>Modifier</th>
                  <th>Fichier</th>
                </tr>
              </thead>

              <tbody>
                {filteredDocuments.map((document) => {
                  const student = getStudent(document);

                  return (
                    <tr key={document._id}>
                      <td>
                        <strong>
                          {student
                            ? `${student.prenom} ${student.nom}`
                            : "Étudiant inconnu"}
                        </strong>

                        <small className="d-block text-muted">
                          {student?.numeroInscription || student?.email || "-"}
                        </small>
                      </td>

                      <td>{document.nom}</td>

                      <td>{document.type}</td>

                      <td>
                        {document.dateDepot
                          ? new Date(document.dateDepot).toLocaleDateString(
                              "fr-FR",
                            )
                          : "-"}
                      </td>

                      <td>
                        <span
                          className={`document-status ${getStatusClass(
                            document.statut,
                          )}`}
                        >
                          {document.statut}
                        </span>
                      </td>

                      <td>
                        <div className="document-status-control">
                          <select
                            className="form-select form-select-sm"
                            value={document.statut || "En attente"}
                            disabled={savingId === document._id}
                            onChange={(e) =>
                              handleStatusChange(document._id, e.target.value)
                            }
                          >
                            {DOCUMENT_STATUSES.map((status) => (
                              <option key={status.value} value={status.value}>
                                {status.label}
                              </option>
                            ))}
                          </select>

                          <button
                            className="btn btn-sm btn-primary"
                            disabled={savingId === document._id}
                            onClick={() => saveStatus(document)}
                            title="Enregistrer"
                          >
                            {savingId === document._id ? (
                              <span className="spinner-border spinner-border-sm"></span>
                            ) : (
                              <i className="bi bi-check-lg"></i>
                            )}
                          </button>
                        </div>
                      </td>

                      <td>
                        <a
                          href={getDocumentUrl(document.cheminFichier)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-outline-primary"
                        >
                          <i className="bi bi-eye me-1"></i>
                          Ouvrir
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default EnseignantDocuments;
