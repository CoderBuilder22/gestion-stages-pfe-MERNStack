import { useEffect, useState } from "react";
import CrudManagement from "../../components/CrudManagement";
import * as dossierStageApi from "../../apis/dossierStage";
import * as documentApi from "../../apis/document";

import { dossierStageConfig } from "./managementConfigs";

const DOCUMENT_STATUSES = [
  { value: "En attente", label: "En attente" },
  { value: "Valide", label: "Validé" },
  { value: "Refuse", label: "Refusé" },
];

function DossierDocuments({ dossierId }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [success, setSuccess] = useState("");

  const loadDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await documentApi.getDocumentsByDossier(dossierId);

      const result = response?.data ?? response;

      setDocuments(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Impossible de charger les documents de ce dossier.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, [dossierId]);

  const handleStatusChange = (documentId, newStatus) => {
    setDocuments((previous) =>
      previous.map((document) =>
        document._id === documentId
          ? { ...document, statut: newStatus }
          : document,
      ),
    );

    setSuccess("");
  };

  const saveDocumentStatus = async (document) => {
    try {
      setSavingId(document._id);
      setError("");
      setSuccess("");

      await documentApi.updateDocument(document._id, {
        statut: document.statut,
      });

      setSuccess("Statut du document modifié avec succès.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Erreur lors de la modification du statut.",
      );

      await loadDocuments();
    } finally {
      setSavingId(null);
    }
  };

  const getDocumentUrl = (filePath) => {
    if (!filePath) return "#";

    if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
      return filePath;
    }

    return `http://localhost:5000${filePath.startsWith("/") ? "" : "/"}${filePath}`;
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Valide":
        return "bg-success";

      case "Refuse":
        return "bg-danger";

      default:
        return "bg-warning text-dark";
    }
  };

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="spinner-border spinner-border-sm text-primary"></div>
        <span className="ms-2">Chargement des documents...</span>
      </div>
    );
  }

  return (
    <div className="p-2">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0">
          <i className="bi bi-file-earmark-text me-2"></i>
          Documents du dossier
        </h5>

        <span className="badge bg-primary">{documents.length} document(s)</span>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {success && <div className="alert alert-success">{success}</div>}

      {documents.length === 0 ? (
        <div className="alert alert-info mb-0">
          <i className="bi bi-info-circle me-2"></i>
          Aucun document déposé pour ce dossier.
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-hover align-middle bg-white mb-0">
            <thead className="table-light">
              <tr>
                <th>Nom du document</th>
                <th>Type</th>
                <th>Date de dépôt</th>
                <th>Statut actuel</th>
                <th>Modifier le statut</th>
                <th>Fichier</th>
              </tr>
            </thead>

            <tbody>
              {documents.map((document) => (
                <tr key={document._id}>
                  <td className="fw-semibold">{document.nom}</td>

                  <td>{document.type}</td>

                  <td>
                    {document.dateDepot
                      ? new Date(document.dateDepot).toLocaleDateString("fr-FR")
                      : "-"}
                  </td>

                  <td>
                    <span
                      className={`badge ${getStatusBadge(document.statut)}`}
                    >
                      {document.statut}
                    </span>
                  </td>

                  <td>
                    <div className="d-flex gap-2">
                      <select
                        className="form-select form-select-sm"
                        value={document.statut || "En attente"}
                        onChange={(e) =>
                          handleStatusChange(document._id, e.target.value)
                        }
                        disabled={savingId === document._id}
                      >
                        {DOCUMENT_STATUSES.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        title="Enregistrer le statut"
                        disabled={savingId === document._id}
                        onClick={() => saveDocumentStatus(document)}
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
                      title="Ouvrir le document"
                    >
                      <i className="bi bi-eye me-1"></i>
                      Ouvrir
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function DossierStageManagement() {
  const api = {
    getAll: dossierStageApi.getDossiers,
    getById: dossierStageApi.getDossierById,
    create: dossierStageApi.createDossier,
    update: dossierStageApi.updateDossier,
    remove: dossierStageApi.deleteDossier,
  };

  return (
    <CrudManagement
      {...dossierStageConfig}
      api={api}
      renderExpandedContent={(dossier) => (
        <DossierDocuments dossierId={dossier._id} />
      )}
    />
  );
}

export default DossierStageManagement;
