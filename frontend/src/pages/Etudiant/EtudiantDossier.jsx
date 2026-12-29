import { useEffect, useState } from "react";
import { getDossierEtudiant } from "../../apis/etudiant";

import { getDocumentsByDossier, uploadDocument } from "../../apis/document";

const API_URL = "http://localhost:5000";

function EtudiantDossier() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const etudiantId = user?._id || user?.id;

  const [dossier, setDossier] = useState(null);
  const [documents, setDocuments] = useState([]);

  const [nom, setNom] = useState("");
  const [type, setType] = useState("");
  const [fichier, setFichier] = useState(null);

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadDossier();
  }, []);

  const loadDossier = async () => {
    try {
      const result = await getDossierEtudiant(etudiantId);

      setDossier(result);

      if (result) {
        const response = await getDocumentsByDossier(result._id);

        setDocuments(response.data || []);
      }
    } catch (err) {
      setError("Erreur lors du chargement du dossier.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!fichier || !nom || !type) {
      setError("Veuillez remplir tous les champs.");
      return;
    }

    const formData = new FormData();

    formData.append("nom", nom);
    formData.append("type", type);
    formData.append("fichier", fichier);
    formData.append("dossierStage", dossier._id);
    formData.append("etudiantId", etudiantId);

    setUploading(true);

    try {
      await uploadDocument(formData);

      setMessage("Document déposé avec succès.");

      setNom("");
      setType("");
      setFichier(null);

      await loadDossier();
    } catch (err) {
      setError(
        err.response?.data?.message || "Erreur lors du dépôt du document.",
      );
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <p>Chargement...</p>;

  if (!dossier) {
    return (
      <div>
        <h2>Mon dossier de stage</h2>
        <div className="alert alert-info mt-3">
          Votre dossier de stage n'a pas encore été créé.
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2>Mon dossier de stage</h2>

      <p className="text-muted">
        Consultez votre dossier et déposez les documents demandés.
      </p>

      {message && <div className="alert alert-success">{message}</div>}

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card border-0 shadow-sm p-4 mb-4">
        <h5>Informations du dossier</h5>

        <p>
          <strong>Identifiant : </strong>
          {dossier._id}
        </p>

        <p>
          <strong>Date de création : </strong>
          {new Date(dossier.dateCreation).toLocaleDateString("fr-FR")}
        </p>

        <p>
          <strong>Statut : </strong>
          <span className="badge bg-primary">{dossier.statut}</span>
        </p>
      </div>

      <div className="card border-0 shadow-sm p-4 mb-4">
        <h5 className="mb-3">Déposer un document</h5>

        <form onSubmit={handleUpload}>
          <div className="mb-3">
            <label className="form-label">Nom du document</label>

            <input
              type="text"
              className="form-control"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Exemple : Convention de stage"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Type de document</label>

            <select
              className="form-select"
              value={type}
              onChange={(e) => setType(e.target.value)}
              required
            >
              <option value="">Choisir un type</option>
              <option value="Convention de stage">Convention de stage</option>
              <option value="Assurance">Assurance</option>
              <option value="Attestation">Attestation</option>
              <option value="Rapport de stage">Rapport de stage</option>
              <option value="Autre">Autre</option>
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">
              Fichier (PDF, Word ou image – 5 Mo maximum)
            </label>

            <input
              type="file"
              className="form-control"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              onChange={(e) => setFichier(e.target.files[0])}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={uploading}
          >
            <i className="bi bi-upload me-2"></i>
            {uploading ? "Dépôt..." : "Déposer le document"}
          </button>
        </form>
      </div>

      <div className="card border-0 shadow-sm p-4">
        <h5 className="mb-3">Mes documents déposés</h5>

        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Type</th>
                <th>Date de dépôt</th>
                <th>Statut</th>
                <th>Fichier</th>
              </tr>
            </thead>

            <tbody>
              {documents.map((doc) => (
                <tr key={doc._id}>
                  <td>{doc.nom}</td>
                  <td>{doc.type}</td>

                  <td>{new Date(doc.dateDepot).toLocaleDateString("fr-FR")}</td>

                  <td>
                    <span
                      className={
                        doc.statut === "Valide"
                          ? "badge bg-success"
                          : doc.statut === "Refuse"
                            ? "badge bg-danger"
                            : "badge bg-warning text-dark"
                      }
                    >
                      {doc.statut}
                    </span>
                  </td>

                  <td>
                    <a
                      href={`${API_URL}${doc.cheminFichier}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm btn-outline-primary"
                    >
                      <i className="bi bi-eye"></i>
                      Consulter
                    </a>
                  </td>
                </tr>
              ))}

              {documents.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center">
                    Aucun document déposé.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default EtudiantDossier;
