import { useEffect, useMemo, useState } from "react";
import { getDocumentsTuteur } from "../../apis/document";

const API_URL = "http://localhost:5000";

function TuteurDocuments() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const tuteurId = user?._id || user?.id;

  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDocuments = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getDocumentsTuteur(tuteurId);

        setDocuments(response.data || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Erreur lors du chargement des documents.",
        );
      } finally {
        setLoading(false);
      }
    };

    if (tuteurId) {
      loadDocuments();
    } else {
      setError("Identifiant du tuteur introuvable.");
      setLoading(false);
    }
  }, [tuteurId]);

  const filteredDocuments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return documents.filter((doc) => {
      const etudiant = doc.dossierStage?.etudiant;
      const offre = doc.dossierStage?.candidature?.offreStage;

      const content = [
        etudiant?.nom,
        etudiant?.prenom,
        etudiant?.email,
        doc.nom,
        doc.type,
        offre?.titre,
      ]
        .join(" ")
        .toLowerCase();

      return content.includes(query);
    });
  }, [documents, search]);

  if (loading) {
    return (
      <div className="text-center p-5">
        <div className="spinner-border text-primary"></div>
        <p className="mt-2">Chargement des documents...</p>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      <div className="mb-4">
        <h2 className="fw-bold">Documents des étudiants</h2>
        <p className="text-muted">
          Consultez les documents des étudiants acceptés dans vos offres de
          stage.
        </p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="row align-items-center mb-4 g-3">
            <div className="col-md-8">
              <input
                type="search"
                className="form-control"
                placeholder="Rechercher un étudiant ou un document..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="col-md-4 text-md-end">
              <span className="text-muted">
                {filteredDocuments.length} document(s)
              </span>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>Étudiant</th>
                  <th>Email</th>
                  <th>Offre de stage</th>
                  <th>Document</th>
                  <th>Type</th>
                  <th>Date de dépôt</th>
                  <th>Statut</th>
                  <th>Fichier</th>
                </tr>
              </thead>

              <tbody>
                {filteredDocuments.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-4">
                      Aucun document trouvé.
                    </td>
                  </tr>
                ) : (
                  filteredDocuments.map((doc) => {
                    const dossier = doc.dossierStage;
                    const etudiant = dossier?.etudiant;
                    const offre = dossier?.candidature?.offreStage;

                    return (
                      <tr key={doc._id}>
                        <td className="fw-semibold">
                          {etudiant
                            ? `${etudiant.prenom} ${etudiant.nom}`
                            : "-"}
                        </td>

                        <td>{etudiant?.email || "-"}</td>

                        <td>{offre?.titre || "-"}</td>

                        <td>{doc.nom}</td>

                        <td>{doc.type}</td>

                        <td>
                          {doc.dateDepot
                            ? new Date(doc.dateDepot).toLocaleDateString(
                                "fr-FR",
                              )
                            : "-"}
                        </td>

                        <td>
                          <span
                            className={`badge ${
                              doc.statut === "Valide"
                                ? "bg-success"
                                : doc.statut === "Refuse"
                                  ? "bg-danger"
                                  : "bg-warning text-dark"
                            }`}
                          >
                            {doc.statut}
                          </span>
                        </td>

                        <td>
                          {doc.cheminFichier ? (
                            <a
                              href={`${API_URL}${doc.cheminFichier}`}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-sm btn-outline-primary"
                            >
                              <i className="bi bi-eye me-1"></i>
                              Consulter
                            </a>
                          ) : (
                            "-"
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TuteurDocuments;
